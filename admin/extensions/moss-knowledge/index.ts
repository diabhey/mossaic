/**
 * OpenClaw Moss Knowledge Plugin
 *
 * Provides knowledge indexing and semantic search via the @moss-dev/moss SDK.
 * Registers tools: moss_query, moss_index, moss_status, moss_delete, moss_get_index, moss_get_docs, moss_job_status
 * Auto-indexes web_fetch and PDF results via the after_tool_call hook.
 *
 * SDK reference: https://docs.moss.dev/docs/reference/js/api
 */

import type { DocumentInfo, MossClient as MossClientType, SearchResult as SearchResult_2 } from "@moss-dev/moss";
import { Type } from "@sinclair/typebox";
import type { OpenClawPluginApi } from "openclaw/plugin-sdk";
import { performance } from "node:perf_hooks";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { Buffer } from "node:buffer";
import { parseOffice } from "officeparser";
import { chunkText, contentHash } from "./chunker.js";
import { mossConfigSchema } from "./config.js";

// ============================================================================
// Timing trace — records wall-clock ms for each pipeline stage
// ============================================================================

interface TimingStage {
  name: string;
  startMs: number;
  endMs: number;
  durationMs: number;
}

class TimingTrace {
  private stages: TimingStage[] = [];
  private pending: { name: string; startMs: number } | null = null;
  remote = false;
  readonly traceId: string;
  readonly wallStart: string; // ISO timestamp for correlating with gateway logs
  readonly indexName: string;

  constructor(indexName?: string) {
    this.traceId = Math.random().toString(36).slice(2, 10);
    this.wallStart = new Date().toISOString();
    this.indexName = indexName || "";
  }

  start(name: string): void {
    this.end(); // close any open stage
    this.pending = { name, startMs: performance.now() };
  }

  end(): void {
    if (!this.pending) return;
    const endMs = performance.now();
    this.stages.push({
      name: this.pending.name,
      startMs: this.pending.startMs,
      endMs,
      durationMs: Math.round((endMs - this.pending.startMs) * 100) / 100,
    });
    this.pending = null;
  }

  /** Run an async step and record its duration */
  async measure<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.start(name);
    try {
      return await fn();
    } finally {
      this.end();
    }
  }

  /** Run an async network call; splits timing into network (TTFB) + transfer sub-stages */
  async measureNetwork<T>(name: string, fn: () => Promise<T>): Promise<T> {
    const origFetch = globalThis.fetch;
    let fetchStart = 0;
    let ttfbDuration = 0;

    globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      fetchStart = performance.now();
      const res = await origFetch.call(globalThis, input, init);
      ttfbDuration = performance.now() - fetchStart;
      return res;
    };

    const t0 = performance.now();
    try {
      const result = await fn();
      const t1 = performance.now();
      const round = (n: number) => Math.round(n * 100) / 100;

      if (ttfbDuration > 0) {
        this.stages.push(
          { name: "network", startMs: fetchStart, endMs: fetchStart + ttfbDuration, durationMs: round(ttfbDuration) },
          { name: "transfer", startMs: fetchStart + ttfbDuration, endMs: t1, durationMs: round(t1 - fetchStart - ttfbDuration) },
        );
        this.remote = true;
      } else {
        this.stages.push({ name, startMs: t0, endMs: t1, durationMs: round(t1 - t0) });
      }

      return result;
    } finally {
      globalThis.fetch = origFetch;
    }
  }

  /**
   * Measure a Moss SDK query call, splitting into embed + search when the
   * SDK returns timeTakenInMs (server-side search time) so we can infer
   * local embedding overhead. Also detects local vs remote mode by
   * intercepting fetch.
   */
  async measureQuery(
    name: string,
    fn: () => Promise<SearchResult_2>,
  ): Promise<SearchResult_2> {
    const origFetch = globalThis.fetch;
    let fetchCalled = false;
    let fetchStart = 0;
    let ttfbDuration = 0;

    globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      fetchCalled = true;
      fetchStart = performance.now();
      const res = await origFetch.call(globalThis, input, init);
      ttfbDuration = performance.now() - fetchStart;
      return res;
    };

    const t0 = performance.now();
    try {
      const result = await fn();
      const t1 = performance.now();
      const round = (n: number) => Math.round(n * 100) / 100;
      const totalMs = round(t1 - t0);

      if (fetchCalled) {
        // Remote query — split network TTFB vs transfer
        this.stages.push(
          { name: "network", startMs: fetchStart, endMs: fetchStart + ttfbDuration, durationMs: round(ttfbDuration) },
          { name: "transfer", startMs: fetchStart + ttfbDuration, endMs: t1, durationMs: round(t1 - fetchStart - ttfbDuration) },
        );
        this.remote = true;
      } else {
        // Local query — split embed vs search using SDK's timeTakenInMs
        const searchMs = result.timeTakenInMs ?? 0;
        const embedMs = round(totalMs - searchMs);
        if (searchMs > 0 && embedMs >= 0) {
          this.stages.push(
            { name: "embed", startMs: t0, endMs: t0 + embedMs, durationMs: embedMs },
            { name: "search", startMs: t0 + embedMs, endMs: t1, durationMs: round(searchMs) },
          );
        } else {
          this.stages.push({ name: "embed+search", startMs: t0, endMs: t1, durationMs: totalMs });
        }
      }

      return result;
    } finally {
      globalThis.fetch = origFetch;
    }
  }

  totalMs(): number {
    const first = this.stages[0];
    const last = this.stages[this.stages.length - 1];
    if (!first || !last) return 0;
    return Math.round((last.endMs - first.startMs) * 100) / 100;
  }

  toSummary(): Record<string, unknown> {
    return {
      traceId: this.traceId,
      wallStart: this.wallStart,
      wallEnd: new Date().toISOString(),
      totalMs: this.totalMs(),
      stages: this.stages.map((s) => ({ name: s.name, ms: s.durationMs })),
    };
  }

  toLogLine(): string {
    const c = {
      reset: "\x1b[0m",
      dim: "\x1b[2m",
      cyan: "\x1b[36m",
      green: "\x1b[32m",
      yellow: "\x1b[33m",
      red: "\x1b[31m",
      magenta: "\x1b[35m",
    };

    const colorMs = (ms: number): string => {
      const col = ms < 50 ? c.green : ms < 200 ? c.yellow : c.red;
      return `${col}${ms}ms${c.reset}`;
    };

    // Filter out trivial stages (<1ms)
    const meaningful = this.stages.filter((s) => s.durationMs >= 1);
    const parts = meaningful.map(
      (s) => `${c.dim}${s.name}${c.reset} ${colorMs(s.durationMs)}`,
    );

    const total = this.totalMs();
    const mode = this.remote ? ` ${c.magenta}(remote)${c.reset}` : "";

    return `${parts.join(` ${c.dim}·${c.reset} `)} ${c.dim}=${c.reset} ${colorMs(total)}${mode}`;
  }

  /** Prefix for log lines: [moss:indexName] */
  logPrefix(): string {
    const c = { reset: "\x1b[0m", cyan: "\x1b[36m" };
    const idx = this.indexName ? `:${this.indexName}` : "";
    return `${c.cyan}[moss${idx}]${c.reset}`;
  }
}

// Lazy-load the SDK to avoid blocking startup
let mossImportPromise: Promise<typeof import("@moss-dev/moss")> | null = null;
async function loadMossSdk(): Promise<typeof import("@moss-dev/moss")> {
  if (!mossImportPromise) {
    mossImportPromise = import("@moss-dev/moss");
  }
  return mossImportPromise;
}

const mossKnowledgePlugin = {
  id: "moss-knowledge",
  name: "Moss Knowledge",
  description: "Index, query, and auto-index documents via the Moss API",
  configSchema: mossConfigSchema,

  register(api: OpenClawPluginApi) {
    const cfg = mossConfigSchema.parse(api.pluginConfig);

    let client: MossClientType | null = null;
    let indexLoaded = false;

    // Rolling window of top scores for adaptive threshold (improvement #2)
    const recentTopScores: number[] = [];
    const ADAPTIVE_WINDOW_SIZE = 100;
    let adaptiveScoreThreshold = cfg.scoreThreshold;

    function recordTopScore(score: number): void {
      if (!cfg.adaptiveThreshold) return;
      recentTopScores.push(score);
      if (recentTopScores.length > ADAPTIVE_WINDOW_SIZE) {
        recentTopScores.shift();
      }
      if (recentTopScores.length >= 10) {
        const sorted = [...recentTopScores].sort((a, b) => a - b);
        const idx = Math.floor(sorted.length * 0.25);
        const newThreshold = sorted[idx]!;
        if (newThreshold !== adaptiveScoreThreshold) {
          api.logger.info(`moss-knowledge: adaptive threshold updated ${adaptiveScoreThreshold.toFixed(3)} -> ${newThreshold.toFixed(3)} (window: ${recentTopScores.length})`);
          adaptiveScoreThreshold = newThreshold;
        }
      }
    }

    function getEffectiveThreshold(): number {
      return cfg.adaptiveThreshold && recentTopScores.length >= 10
        ? adaptiveScoreThreshold
        : cfg.scoreThreshold;
    }

    async function getClient(): Promise<MossClientType> {
      if (client) return client;
      const { MossClient } = await loadMossSdk();
      client = new MossClient(cfg.projectId, cfg.projectKey);
      return client;
    }

    // Ensure the index is loaded into memory for fast local queries
    async function ensureIndexLoaded(trace?: TimingTrace): Promise<void> {
      if (indexLoaded) return;
      const c = await getClient();
      const doLoad = async () => {
        await c.loadIndex(cfg.indexName, {
          autoRefresh: true,
          pollingIntervalInSeconds: cfg.refreshIntervalSeconds,
          ...(cfg.cachePath ? { cachePath: cfg.cachePath } : {}),
        });
        indexLoaded = true;
        api.logger.info(`moss-knowledge: index "${cfg.indexName}" loaded into memory`);
      };
      try {
        if (trace) {
          await trace.measure("load_index", doLoad);
        } else {
          await doLoad();
        }
      } catch (err) {
        // Index may not exist yet — that's OK, queries will go server-side
        api.logger.info?.(`moss-knowledge: index not loaded (will use server-side): ${String(err)}`);
      }
    }

    // Compute alpha from searchMode for query options
    const searchAlpha: number | undefined =
      cfg.searchMode === "keyword" ? 0.0 : cfg.searchMode === "semantic" ? 1.0 : undefined;

    api.logger.info(
      `moss-knowledge: registered (project: ${cfg.projectId}, index: ${cfg.indexName}, searchMode: ${cfg.searchMode}, scoreThreshold: ${cfg.scoreThreshold})`,
    );

    // ========================================================================
    // Tools
    // ========================================================================

    // moss_query — semantic search over indexed knowledge
    api.registerTool(
      {
        name: "moss_query",
        label: "Moss Query",
        description:
          "Search the knowledge base for relevant documents. Use when the user asks about indexed content, documents, or previously fetched web pages.",
        parameters: Type.Object({
          query: Type.String({ description: "Search query" }),
          topK: Type.Optional(Type.Number({ description: "Number of top results to return (default: 5)" })),
          embedding: Type.Optional(
            Type.Array(Type.Number(), {
              description: "Pre-computed embedding vector (bypasses server-side embedding)",
            }),
          ),
          alpha: Type.Optional(
            Type.Number({
              description: "Hybrid search weight (0=keyword only, 1=semantic only, default: config searchMode)",
            }),
          ),
          filter: Type.Optional(
            Type.Unknown({
              description:
                'MongoDB-style metadata filter. Example: { "$and": [{ "category": { "$eq": "tech" } }] }',
            }),
          ),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { query, topK = 5, embedding, alpha, filter } = params as {
            query: string;
            topK?: number;
            embedding?: number[];
            alpha?: number;
            filter?: unknown;
          };

          const c = await trace.measure("get_client", () => getClient());
          await ensureIndexLoaded(trace);

          const queryOpts: { topK: number; embedding?: number[]; alpha?: number; filter?: unknown } = { topK, embedding };
          if (alpha !== undefined) {
            queryOpts.alpha = alpha;
          } else if (searchAlpha !== undefined) {
            queryOpts.alpha = searchAlpha;
          }
          if (filter !== undefined) queryOpts.filter = filter;

          const searchResult = await trace.measureQuery("moss_query", () =>
            c.query(cfg.indexName, query, queryOpts),
          );

          trace.start("format_results");

          // Record top score for adaptive threshold tracking
          if (searchResult.docs.length > 0) {
            recordTopScore(searchResult.docs[0]!.score);
          }

          // Apply score threshold filter (uses adaptive threshold when enabled)
          const effectiveThreshold = getEffectiveThreshold();
          const filteredDocs = effectiveThreshold > 0
            ? searchResult.docs.filter((doc) => doc.score >= effectiveThreshold)
            : searchResult.docs;

          if (filteredDocs.length === 0) {
            trace.end();
            api.logger.info(`${trace.logPrefix()} tool: moss_query ${trace.toLogLine()}`);
            return {
              content: [{ type: "text", text: "No relevant documents found." }],
              details: {
                count: 0,
                unfilteredCount: searchResult.docs.length,
                scoreThreshold: effectiveThreshold,
                adaptiveThreshold: cfg.adaptiveThreshold,
                timing: trace.toSummary(),
              },
            };
          }

          const text = filteredDocs
            .map(
              (doc, i) =>
                `${i + 1}. [${(doc.score * 100).toFixed(0)}%] ${doc.text.slice(0, 200)}...`,
            )
            .join("\n\n");
          trace.end();

          api.logger.info(`${trace.logPrefix()} tool: moss_query ${trace.toLogLine()}`);

          return {
            content: [
              { type: "text", text: `Found ${filteredDocs.length} results:\n\n${text}` },
            ],
            details: {
              count: filteredDocs.length,
              unfilteredCount: searchResult.docs.length,
              scoreThreshold: effectiveThreshold,
              adaptiveThreshold: cfg.adaptiveThreshold,
              searchMode: cfg.searchMode,
              query: searchResult.query,
              timeTakenInMs: searchResult.timeTakenInMs,
              timing: trace.toSummary(),
              results: filteredDocs.map((doc) => ({
                id: doc.id,
                score: doc.score,
                textPreview: doc.text.slice(0, 100),
                metadata: doc.metadata,
              })),
            },
          };
        },
      },
      { name: "moss_query" },
    );

    // moss_index — manually index a document
    api.registerTool(
      {
        name: "moss_index",
        label: "Moss Index",
        description:
          "Index a document into the knowledge base. Splits into chunks automatically.",
        parameters: Type.Object({
          content: Type.String({ description: "Document content to index" }),
          sourceUrl: Type.Optional(Type.String({ description: "Source URL for metadata" })),
          title: Type.Optional(Type.String({ description: "Document title" })),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { content, sourceUrl, title } = params as {
            content: string;
            sourceUrl?: string;
            title?: string;
          };

          const result = await indexContent(content, { sourceUrl, title }, trace);

          api.logger.info(`${trace.logPrefix()} tool: moss_index ${trace.toLogLine()}`);

          return {
            content: [
              {
                type: "text",
                text: `Indexed ${result.docCount} chunks from "${title || sourceUrl || "document"}" (job: ${result.jobId})`,
              },
            ],
            details: { ...result, timing: trace.toSummary() },
          };
        },
      },
      { name: "moss_index" },
    );

    // moss_status — check index status
    api.registerTool(
      {
        name: "moss_status",
        label: "Moss Status",
        description: "Check the status and list all indexes in the Moss knowledge base.",
        parameters: Type.Object({}),
        async execute() {
          const trace = new TimingTrace(cfg.indexName);
          const c = await trace.measure("get_client", () => getClient());
          const indexes = await trace.measure("list_indexes", () => c.listIndexes());

          api.logger.info(`${trace.logPrefix()} tool: moss_status ${trace.toLogLine()}`);

          if (indexes.length === 0) {
            return {
              content: [{ type: "text", text: "No indexes found. Use moss_index to add documents." }],
              details: { indexCount: 0, timing: trace.toSummary() },
            };
          }

          const lines = indexes.map(
            (idx) => `- ${idx.name}: ${idx.docCount ?? "?"} documents (model: ${idx.model?.id ?? "unknown"})`,
          );

          return {
            content: [
              {
                type: "text",
                text: `Found ${indexes.length} index(es):\n${lines.join("\n")}`,
              },
            ],
            details: { indexCount: indexes.length, indexes, timing: trace.toSummary() },
          };
        },
      },
      { name: "moss_status" },
    );

    // moss_delete — delete documents from the index
    api.registerTool(
      {
        name: "moss_delete",
        label: "Moss Delete",
        description: "Delete documents from the knowledge base by their IDs.",
        parameters: Type.Object({
          documentIds: Type.Array(Type.String(), { description: "Document IDs to delete" }),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { documentIds } = params as { documentIds: string[] };

          const c = await trace.measure("get_client", () => getClient());
          const result = await trace.measure("delete_docs", () =>
            c.deleteDocs(cfg.indexName, documentIds),
          );

          api.logger.info(`${trace.logPrefix()} tool: moss_delete ${trace.toLogLine()}`);

          return {
            content: [
              {
                type: "text",
                text: `Deleted ${documentIds.length} document(s). Remaining: ${result.docCount}`,
              },
            ],
            details: { deleted: documentIds, remaining: result.docCount, jobId: result.jobId, timing: trace.toSummary() },
          };
        },
      },
      { name: "moss_delete" },
    );

    // moss_get_index — get detailed info about a specific index
    api.registerTool(
      {
        name: "moss_get_index",
        label: "Moss Get Index",
        description:
          "Get detailed metadata for a specific index (status, doc count, model, timestamps).",
        parameters: Type.Object({
          indexName: Type.Optional(
            Type.String({ description: "Index name (defaults to configured index)" }),
          ),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { indexName = cfg.indexName } = params as { indexName?: string };
          const c = await trace.measure("get_client", () => getClient());
          const info = await trace.measure("get_index", () => c.getIndex(indexName));

          api.logger.info(`${trace.logPrefix()} tool: moss_get_index ${trace.toLogLine()}`);

          const lines = [
            `Name: ${info.name}`,
            `Status: ${info.status}`,
            `Documents: ${info.docCount}`,
            `Model: ${info.model?.id ?? "unknown"}`,
            `Version: ${info.version ?? "n/a"}`,
            `Created: ${info.createdAt}`,
            `Updated: ${info.updatedAt}`,
          ];

          return {
            content: [{ type: "text", text: lines.join("\n") }],
            details: { ...info, timing: trace.toSummary() },
          };
        },
      },
      { name: "moss_get_index" },
    );

    // moss_get_docs — list documents with optional ID filter
    api.registerTool(
      {
        name: "moss_get_docs",
        label: "Moss Get Docs",
        description:
          "List documents in the knowledge base. Optionally filter by document IDs.",
        parameters: Type.Object({
          docIds: Type.Optional(
            Type.Array(Type.String(), {
              description: "Specific document IDs to retrieve (omit for all)",
            }),
          ),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { docIds } = params as { docIds?: string[] };
          const c = await trace.measure("get_client", () => getClient());
          const docs = await trace.measure("get_docs", () =>
            c.getDocs(cfg.indexName, docIds ? { docIds } : undefined),
          );

          api.logger.info(`${trace.logPrefix()} tool: moss_get_docs ${trace.toLogLine()}`);

          if (docs.length === 0) {
            return {
              content: [{ type: "text", text: "No documents found." }],
              details: { count: 0, timing: trace.toSummary() },
            };
          }

          const text = docs
            .map((doc) => {
              const meta = doc.metadata
                ? ` [${Object.entries(doc.metadata).map(([k, v]) => `${k}=${v}`).join(", ")}]`
                : "";
              return `- ${doc.id}: ${doc.text.slice(0, 100)}...${meta}`;
            })
            .join("\n");

          return {
            content: [{ type: "text", text: `${docs.length} document(s):\n${text}` }],
            details: {
              count: docs.length,
              timing: trace.toSummary(),
              docs: docs.map((d) => ({ id: d.id, textPreview: d.text.slice(0, 100), metadata: d.metadata })),
            },
          };
        },
      },
      { name: "moss_get_docs" },
    );

    // moss_job_status — check async job progress
    api.registerTool(
      {
        name: "moss_job_status",
        label: "Moss Job Status",
        description:
          "Check the status and progress of an async Moss job (index creation, doc add/delete).",
        parameters: Type.Object({
          jobId: Type.String({ description: "Job ID returned by a previous mutation" }),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { jobId } = params as { jobId: string };
          const c = await trace.measure("get_client", () => getClient());
          const job = await trace.measure("job_status", () => c.getJobStatus(jobId));

          api.logger.info(`${trace.logPrefix()} tool: moss_job_status ${trace.toLogLine()}`);

          const lines = [
            `Job: ${job.jobId}`,
            `Status: ${job.status}`,
            `Progress: ${job.progress}%`,
            ...(job.currentPhase ? [`Phase: ${job.currentPhase}`] : []),
            ...(job.error ? [`Error: ${job.error}`] : []),
            `Created: ${job.createdAt}`,
            `Updated: ${job.updatedAt}`,
            ...(job.completedAt ? [`Completed: ${job.completedAt}`] : []),
          ];

          return {
            content: [{ type: "text", text: lines.join("\n") }],
            details: { ...job, timing: trace.toSummary() },
          };
        },
      },
      { name: "moss_job_status" },
    );

    // read_document — multi-format reader. Detects PDF / DOCX / PPTX / XLSX
    // / ODT / RTF / CSV / MD / HTML / JSON / TXT and returns either plain
    // text (for downstream classification via moss_index_structured) or a
    // pre-shaped docs array (for direct indexing via moss_index_docs when
    // the input JSON already matches the {id, text, metadata}[] schema).
    api.registerTool(
      {
        name: "read_document",
        label: "Read Document",
        description:
          "Read text content from a document (PDF, DOCX, PPTX, XLSX, ODT, ODP, ODS, RTF, CSV, HTML, MD, TXT, JSON). Auto-detects format from extension or contentType override. For JSON arrays matching {id, text, metadata}[], returns a `docs` array ready for moss_index_docs (skipping classification). For all other formats, returns plain text suitable for moss_index_structured. Legacy .doc (OLE2) is not supported; tell the user to save as .docx. When the file came from a Slack message, the real URL is the file attachment's `url_private_download` (or `url_private`) — do NOT pass placeholders like `[SLACK_FILE_URL]` or `<file.url_private_download>`. Slack URLs are auto-authenticated with SLACK_BOT_TOKEN.",
        parameters: Type.Object({
          path: Type.Optional(Type.String({ description: "Absolute filesystem path to the document" })),
          url: Type.Optional(Type.String({ description: "HTTP(S) URL to fetch the document from. For Slack file attachments this is `url_private_download` (or `url_private`). Do not pass placeholders." })),
          content: Type.Optional(Type.String({ description: "Raw content string (when already extracted upstream)" })),
          contentType: Type.Optional(Type.String({ description: "Override format detection: 'pdf','docx','pptx','xlsx','odt','rtf','csv','html','md','txt','json'" })),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const result = await trace.measure("read_document", () =>
            readFileContent(params as ReadFileInput),
          );
          api.logger.info(`${trace.logPrefix()} read_document format=${result.format} ${trace.toLogLine()}`);

          if (result.docs) {
            return {
              content: [
                {
                  type: "text",
                  text: `Detected ${result.format} with ${result.docs.length} pre-structured docs. Pass these directly to moss_index_docs.`,
                },
              ],
              details: {
                format: result.format,
                prestructured: true,
                docCount: result.docs.length,
                docs: result.docs,
                sample: result.docs.slice(0, 2),
                timing: trace.toSummary(),
              },
            };
          }
          const text = result.text ?? "";
          return {
            content: [
              {
                type: "text",
                text: `Extracted ${text.length} chars from ${result.format}. Pass to moss_index_structured (FAQ / paragraphed docs) or moss_index (chunk-based).`,
              },
            ],
            details: {
              format: result.format,
              prestructured: false,
              textLength: text.length,
              text,
              preview: text.slice(0, 400),
              timing: trace.toSummary(),
            },
          };
        },
      },
      { name: "read_document" },
    );

    // moss_index_docs — direct upsert of pre-shaped documents. Bypasses
    // segmentation and classification. Pairs with read_document when the
    // input is already in the target shape (e.g. a JSON FAQ export).
    api.registerTool(
      {
        name: "moss_index_docs",
        label: "Moss Index Docs",
        description:
          "Index a pre-shaped array of documents (each with id, text, optional metadata) directly into Moss. No segmentation, no classification. Use when input is already in target shape, typically from read_document parsing a JSON file. Upserts; creates the index on first call if missing.",
        parameters: Type.Object({
          docs: Type.Array(
            Type.Object({
              id: Type.String(),
              text: Type.String(),
              metadata: Type.Optional(Type.Record(Type.String(), Type.String())),
            }),
          ),
          indexName: Type.Optional(Type.String({ description: "Target Moss index (default: configured index)" })),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const { docs, indexName: paramIndex } = params as {
            docs: Array<{ id: string; text: string; metadata?: Record<string, string> }>;
            indexName?: string;
          };
          if (!Array.isArray(docs) || docs.length === 0) {
            return {
              content: [{ type: "text", text: "No docs provided." }],
              details: { count: 0, timing: trace.toSummary() },
            };
          }
          const targetIndex = paramIndex ?? cfg.indexName;
          const c = await trace.measure("get_client", () => getClient());
          let jobId = "";
          try {
            const r = await trace.measure("add_docs", () =>
              c.addDocs(targetIndex, docs as DocumentInfo[], { upsert: true }),
            );
            jobId = r.jobId;
          } catch (err) {
            const errMsg = String(err);
            if (errMsg.includes("not found") || errMsg.includes("404") || errMsg.includes("does not exist")) {
              api.logger.info(`moss-knowledge: creating new index "${targetIndex}" for direct doc upload`);
              const r = await trace.measure("create_index", () =>
                c.createIndex(targetIndex, docs as DocumentInfo[], { modelId: cfg.modelId }),
              );
              jobId = r.jobId;
            } else {
              throw err;
            }
          }
          if (targetIndex === cfg.indexName) {
            indexLoaded = false;
            await ensureIndexLoaded(trace);
          }
          api.logger.info(`${trace.logPrefix()} moss_index_docs ${trace.toLogLine()}`);
          return {
            content: [
              {
                type: "text",
                text: `Indexed ${docs.length} pre-shaped docs into "${targetIndex}". Job: ${jobId}`,
              },
            ],
            details: {
              count: docs.length,
              indexName: targetIndex,
              jobId,
              sampleIds: docs.slice(0, 3).map((d) => d.id),
              timing: trace.toSummary(),
            },
          };
        },
      },
      { name: "moss_index_docs" },
    );

    // moss_index_structured — segment a document into discrete entries,
    // classify each via the configured LLM (ADMIN_LLM_MODEL), and index with
    // sequential 'doc-N' IDs plus user-defined metadata. Domain-agnostic:
    // the caller supplies the taxonomy shape (any keys, any closed-sets).
    // Defaults to FAQ-style {category, topic, difficulty} if no schema given.
    api.registerTool(
      {
        name: "moss_index_structured",
        label: "Moss Index Structured",
        description:
          "Segment a document into discrete entries, classify each entry's metadata via an LLM against a caller-supplied taxonomy, and index into Moss with sequential IDs like 'doc-1', 'doc-2'. Domain-agnostic: schema defines the metadata keys and their closed-set values. Defaults to FAQ-style category/topic/difficulty. Pass the text output of a read_pdf or web_fetch call as content.",
        parameters: Type.Object({
          content: Type.String({ description: "Document content (typically the text output of read_pdf or web_fetch)" }),
          idPrefix: Type.Optional(Type.String({ description: "Prefix for generated IDs (default: 'doc' produces 'doc-1', 'doc-2', ...)" })),
          indexName: Type.Optional(Type.String({ description: "Target Moss index name (default: the plugin's configured index)" })),
          schema: Type.Optional(
            Type.Unknown({
              description:
                'Metadata taxonomy as a JSON object mapping field name to an array of allowed values. Each field becomes a metadata key on every indexed doc. Pass [] for a field where freeform values are OK. Example FAQ shape: { "category": ["orders", "returns"], "topic": ["tracking", "policy"], "difficulty": ["beginner", "intermediate", "advanced"] }. Example product reviews: { "product_id": [], "rating": ["1", "2", "3", "4", "5"], "sentiment": ["positive", "negative", "mixed"], "aspect": [] }. Defaults to FAQ shape.',
            }),
          ),
          segmentStrategy: Type.Optional(
            Type.String({
              description:
                "How to split content into entries: 'qa' (Q&A regex), 'paragraph' (split on blank lines), 'auto' (qa first, fall back to paragraph). Default: 'auto'.",
            }),
          ),
          sourceUrl: Type.Optional(Type.String({ description: "Source URL added to each doc's metadata for traceability" })),
          title: Type.Optional(Type.String({ description: "Document title added to each doc's metadata" })),
          batchSize: Type.Optional(Type.Number({ description: "Entries classified per LLM call (default: 20)" })),
        }),
        async execute(_toolCallId, params) {
          const trace = new TimingTrace(cfg.indexName);
          const {
            content,
            idPrefix = "doc",
            indexName: paramIndex,
            schema,
            segmentStrategy = "auto",
            sourceUrl,
            title,
            batchSize = 20,
          } = params as {
            content: string;
            idPrefix?: string;
            indexName?: string;
            schema?: ClassificationSchema;
            segmentStrategy?: SegmentStrategy;
            sourceUrl?: string;
            title?: string;
            batchSize?: number;
          };

          const effectiveSchema: ClassificationSchema =
            schema && Object.keys(schema).length > 0 ? schema : DEFAULT_SCHEMA;

          // 1. Segment
          trace.start("segment_entries");
          const entries = segmentEntries(content, segmentStrategy);
          trace.end();
          if (entries.length === 0) {
            api.logger.info(`${trace.logPrefix()} moss_index_structured no_entries ${trace.toLogLine()}`);
            return {
              content: [
                {
                  type: "text",
                  text: "No discrete entries detected. Document does not look FAQ-shaped. Use moss_index instead for chunk-based indexing.",
                },
              ],
              details: { count: 0, timing: trace.toSummary() },
            };
          }
          api.logger.info(
            `moss-knowledge: structured indexing — segmented ${entries.length} entries (batch=${batchSize})`,
          );

          // 2. Classify with the configured LLM (provider parsed from ADMIN_LLM_MODEL)
          const modelString = process.env.ADMIN_LLM_MODEL ?? "openai/gpt-4o-mini";
          const parsed = parseModelString(modelString);
          const apiKey =
            parsed.provider === "anthropic"
              ? process.env.ANTHROPIC_API_KEY
              : process.env.OPENAI_API_KEY;
          if (!apiKey) {
            throw new Error(
              `moss_index_structured: missing ${parsed.provider === "anthropic" ? "ANTHROPIC_API_KEY" : "OPENAI_API_KEY"} for ${modelString}`,
            );
          }

          const classified: ClassifiedMetadata[] = [];
          for (let i = 0; i < entries.length; i += batchSize) {
            const batch = entries.slice(i, i + batchSize);
            const batchIdx = Math.floor(i / batchSize) + 1;
            await trace.measure(`classify_batch_${batchIdx}`, async () => {
              const out =
                parsed.provider === "anthropic"
                  ? await classifyBatchViaAnthropic(batch, effectiveSchema, apiKey, parsed.model)
                  : await classifyBatchViaOpenAI(batch, effectiveSchema, apiKey, parsed.model);
              classified.push(...out);
            });
          }

          // 3. Build documents with sequential IDs
          trace.start("build_docs");
          const targetIndex = paramIndex ?? cfg.indexName;
          const docs: DocumentInfo[] = entries.map((text, i) => ({
            id: `${idPrefix}-${i + 1}`,
            text,
            metadata: {
              ...classified[i],
              ...(sourceUrl ? { sourceUrl } : {}),
              ...(title ? { title } : {}),
            },
          }));
          trace.end();

          // 4. Index. Upsert; create the index if it doesn't exist yet.
          const c = await getClient();
          let jobId = "";
          try {
            const result = await trace.measure("add_docs", () =>
              c.addDocs(targetIndex, docs, { upsert: true }),
            );
            jobId = result.jobId;
          } catch (err) {
            const errMsg = String(err);
            if (errMsg.includes("not found") || errMsg.includes("404") || errMsg.includes("does not exist")) {
              api.logger.info(`moss-knowledge: creating new index "${targetIndex}" for structured docs`);
              const result = await trace.measure("create_index", () =>
                c.createIndex(targetIndex, docs, { modelId: cfg.modelId }),
              );
              jobId = result.jobId;
            } else {
              throw err;
            }
          }

          // Reload the local index so subsequent moss_query sees the new docs
          if (targetIndex === cfg.indexName) {
            indexLoaded = false;
            await ensureIndexLoaded(trace);
          }

          api.logger.info(`${trace.logPrefix()} moss_index_structured ${trace.toLogLine()}`);

          return {
            content: [
              {
                type: "text",
                text: `Indexed ${docs.length} structured entries into "${targetIndex}". IDs ${docs[0].id} through ${docs[docs.length - 1].id}. Job: ${jobId}`,
              },
            ],
            details: {
              count: docs.length,
              indexName: targetIndex,
              jobId,
              sampleIds: docs.slice(0, 3).map((d) => d.id),
              sampleMetadata: docs.slice(0, 3).map((d) => d.metadata),
              timing: trace.toSummary(),
            },
          };
        },
      },
      { name: "moss_index_structured" },
    );

    // ========================================================================
    // Auto-index hook (after_tool_call)
    // ========================================================================

    if (cfg.autoIndex) {
      api.on("after_tool_call", async (event) => {
        if (event.toolName !== "web_fetch" && event.toolName !== "read_pdf") {
          return;
        }

        if (event.error || !event.result) {
          return;
        }

        const trace = new TimingTrace(cfg.indexName);
        try {
          trace.start("extract_text");
          const resultText = extractTextFromToolResult(event.result);
          trace.end();
          if (!resultText || resultText.length < 50) {
            return;
          }

          const sourceUrl = extractSourceUrl(event.params);
          api.logger.info?.(
            `moss-knowledge: auto-indexing ${event.toolName} result (${resultText.length} chars)`,
          );

          await indexContent(resultText, { sourceUrl, title: sourceUrl }, trace);

          api.logger.info(`${trace.logPrefix()} auto_index ${trace.toLogLine()}`);
        } catch (err) {
          api.logger.warn(`moss-knowledge: auto-index failed (${trace.toLogLine()}): ${String(err)}`);
        }
      });
    }

    // ========================================================================
    // Always-retrieve hook (before_prompt_build)
    // ========================================================================

    if (cfg.alwaysRetrieve) {
      api.on("before_prompt_build", async (event) => {
        const prompt = event.prompt;
        if (!prompt || prompt.trim().length < 3) return;

        const trace = new TimingTrace(cfg.indexName);
        try {
          const c = await trace.measure("get_client", () => getClient());
          await ensureIndexLoaded(trace);

          const queryOpts: { topK: number; alpha?: number } = { topK: 5 };
          if (searchAlpha !== undefined) queryOpts.alpha = searchAlpha;

          const searchResult = await trace.measureQuery("moss_query", () =>
            c.query(cfg.indexName, prompt, queryOpts),
          );

          // Record top score for adaptive threshold tracking
          if (searchResult.docs.length > 0) {
            recordTopScore(searchResult.docs[0]!.score);
          }

          const effectiveThreshold = getEffectiveThreshold();
          const filtered = effectiveThreshold > 0
            ? searchResult.docs.filter((doc) => doc.score >= effectiveThreshold)
            : searchResult.docs;

          api.logger.info(
            `${trace.logPrefix()} always_retrieve ${trace.toLogLine()} | ${filtered.length}/${searchResult.docs.length} docs passed threshold`,
          );

          if (filtered.length === 0) return;

          const context = filtered
            .map((doc) => `[${(doc.score * 100).toFixed(0)}% match] ${doc.text}`)
            .join("\n\n---\n\n");

          return {
            prependContext: `<moss-knowledge-results query="${prompt}">\n${context}\n</moss-knowledge-results>`,
          };
        } catch (err) {
          api.logger.warn(`moss-knowledge: always-retrieve failed: ${String(err)}`);
        }
      });

      api.logger.info("moss-knowledge: alwaysRetrieve enabled — Moss search runs before every LLM call");
    }

    // ========================================================================
    // Slack file URL extraction.
    //
    // OpenClaw's Slack channel adapter renders file attachments in the LLM
    // prompt as a literal placeholder like "[Slack file: file]" while the
    // real url_private / url_private_download lives in the structured event
    // metadata the LLM never sees. The LLM then hallucinates placeholder
    // strings like "[SLACK_FILE_URL]" when asked to call file-reading tools.
    //
    // This hook walks the event tree, extracts any Slack file URLs, and
    // prepends them as visible prompt context. The LLM can then pass the
    // real URL to read_pdf / read_document.
    // ========================================================================
    api.on("before_prompt_build", async (event) => {
      try {
        const fileRefs = findSlackFileRefs(event);

        // Always log the count so we can tell silent-zero from real-zero.
        api.logger.info(`[slack-files] walked event; found ${fileRefs.length} Slack file URL(s)`);

        if (fileRefs.length === 0) {
          // Dump file-like objects (anything with name+mimetype) so we can
          // see how OpenClaw represents the attachment when no URL surfaces.
          const fileLikes = findFileLikeRefs(event).slice(0, 3);
          if (fileLikes.length > 0) {
            api.logger.info(`[slack-files] file-like objects (no URL field): ${JSON.stringify(fileLikes)}`);
          }
          return;
        }

        api.logger.info(
          `[slack-files] file refs: ${JSON.stringify(fileRefs.map((f) => ({ name: f.name, mimetype: f.mimetype })))}`,
        );

        const lines = fileRefs
          .map((f, i) => {
            const parts = [`${i + 1}. ${f.url}`];
            if (f.name) parts.push(`name=${f.name}`);
            if (f.mimetype) parts.push(`mime=${f.mimetype}`);
            return parts.join(" ");
          })
          .join("\n");

        return {
          prependContext:
            `<slack-file-attachments>\n` +
            `The current Slack message has ${fileRefs.length} file attachment(s). ` +
            `When you call read_document or read_pdf to read these files, pass one of the URLs below as \`url\`. ` +
            `Do NOT use the textual placeholder like "[Slack file: ...]" — that is just a rendering hint; the real URL is here:\n` +
            `${lines}\n` +
            `</slack-file-attachments>`,
        };
      } catch (err) {
        api.logger.warn(`[slack-files] before_prompt_build failed: ${String(err)}`);
      }
    });

    // ========================================================================
    // CLI Commands
    // ========================================================================

    api.registerCli(
      ({ program }) => {
        const moss = program.command("moss").description("Moss knowledge plugin commands");

        moss
          .command("status")
          .description("List all indexes")
          .action(async () => {
            const c = await getClient();
            const indexes = await c.listIndexes();
            if (indexes.length === 0) {
              console.log("No indexes found.");
              return;
            }
            for (const idx of indexes) {
              console.log(`${idx.name}: ${idx.docCount ?? "?"} documents`);
            }
          });

        moss
          .command("query")
          .description("Search the knowledge base")
          .argument("<query>", "Search query")
          .option("--top-k <n>", "Number of results", "5")
          .action(async (query, opts) => {
            const c = await getClient();
            await ensureIndexLoaded();
            const cliQueryOpts: { topK: number; alpha?: number } = { topK: parseInt(opts.topK) };
            if (searchAlpha !== undefined) cliQueryOpts.alpha = searchAlpha;
            const result = await c.query(cfg.indexName, query, cliQueryOpts);
            const docs = cfg.scoreThreshold > 0
              ? result.docs.filter((doc) => doc.score >= cfg.scoreThreshold)
              : result.docs;
            if (docs.length === 0) {
              console.log("No results found.");
              return;
            }
            for (const doc of docs) {
              console.log(`\n[${(doc.score * 100).toFixed(0)}%] ${doc.id}`);
              console.log(doc.text.slice(0, 200));
            }
            if (result.timeTakenInMs) {
              console.log(`\nQuery took ${result.timeTakenInMs}ms (mode: ${cfg.searchMode}, threshold: ${cfg.scoreThreshold})`);
            }
          });

        moss
          .command("index")
          .description("Index a document from stdin")
          .option("--url <url>", "Source URL metadata")
          .option("--title <title>", "Document title")
          .action(async (opts) => {
            const chunks: Buffer[] = [];
            for await (const chunk of process.stdin) {
              chunks.push(chunk as Buffer);
            }
            const content = Buffer.concat(chunks).toString("utf-8");
            const result = await indexContent(content, {
              sourceUrl: opts.url,
              title: opts.title,
            });
            console.log(`Indexed ${result.docCount} documents (job: ${result.jobId}).`);
          });

        moss
          .command("docs")
          .description("List documents in the index")
          .option("--ids <ids>", "Comma-separated document IDs to filter")
          .action(async (opts) => {
            const c = await getClient();
            const docIds = opts.ids ? (opts.ids as string).split(",").map((s: string) => s.trim()) : undefined;
            const docs = await c.getDocs(cfg.indexName, docIds ? { docIds } : undefined);
            if (docs.length === 0) {
              console.log("No documents found.");
              return;
            }
            for (const doc of docs) {
              const meta = doc.metadata ? ` [${Object.values(doc.metadata).join(", ")}]` : "";
              console.log(`${doc.id}: ${doc.text.slice(0, 80)}...${meta}`);
            }
            console.log(`\nTotal: ${docs.length} documents`);
          });

        moss
          .command("get-index")
          .description("Get detailed info about an index")
          .argument("[name]", "Index name (defaults to configured index)")
          .action(async (name) => {
            const c = await getClient();
            const info = await c.getIndex(name || cfg.indexName);
            console.log(`Name:      ${info.name}`);
            console.log(`Status:    ${info.status}`);
            console.log(`Documents: ${info.docCount}`);
            console.log(`Model:     ${info.model?.id ?? "unknown"}`);
            console.log(`Version:   ${info.version ?? "n/a"}`);
            console.log(`Created:   ${info.createdAt}`);
            console.log(`Updated:   ${info.updatedAt}`);
          });

        moss
          .command("job-status")
          .description("Check async job progress")
          .argument("<jobId>", "Job ID")
          .action(async (jobId) => {
            const c = await getClient();
            const job = await c.getJobStatus(jobId);
            console.log(`Job:       ${job.jobId}`);
            console.log(`Status:    ${job.status}`);
            console.log(`Progress:  ${job.progress}%`);
            if (job.currentPhase) console.log(`Phase:     ${job.currentPhase}`);
            if (job.error) console.log(`Error:     ${job.error}`);
            console.log(`Created:   ${job.createdAt}`);
            console.log(`Updated:   ${job.updatedAt}`);
            if (job.completedAt) console.log(`Completed: ${job.completedAt}`);
          });

        moss
          .command("delete-index")
          .description("Delete the entire index")
          .action(async () => {
            const c = await getClient();
            await c.deleteIndex(cfg.indexName);
            indexLoaded = false;
            console.log(`Deleted index "${cfg.indexName}".`);
          });
      },
      { commands: ["moss"] },
    );

    // ========================================================================
    // Service
    // ========================================================================

    api.registerService({
      id: "moss-knowledge",
      start: async () => {
        api.logger.info(
          `moss-knowledge: service started (project: ${cfg.projectId}, index: ${cfg.indexName}, autoIndex: ${cfg.autoIndex})`,
        );
        if (cfg.autoLoadIndex) {
          // Load index in background — don't block startup
          const trace = new TimingTrace(cfg.indexName);
          ensureIndexLoaded(trace)
            .then(() => {
              api.logger.info(`${trace.logPrefix()} startup ${trace.toLogLine()}`);
            })
            .catch((err) => {
              api.logger.warn(`moss-knowledge: background index load failed (${trace.toLogLine()}): ${String(err)}`);
            });
        }
      },
      stop: () => {
        api.logger.info("moss-knowledge: service stopped");
      },
    });

    // ========================================================================
    // Helpers
    // ========================================================================

    async function indexContent(
      content: string,
      meta: { sourceUrl?: string; title?: string },
      trace?: TimingTrace,
    ): Promise<{ docCount: number; jobId: string; indexName: string; totalChunks: number }> {
      const t = trace ?? new TimingTrace(cfg.indexName);

      t.start("chunk_text");
      const chunks = chunkText(content, {
        chunkSizeTokens: cfg.chunkSize,
        overlapFraction: cfg.chunkOverlap,
      });
      t.end();

      if (chunks.length === 0) {
        return { docCount: 0, jobId: "", indexName: cfg.indexName, totalChunks: 0 };
      }

      t.start("build_docs");
      const docs: DocumentInfo[] = chunks.map((chunk) => ({
        id: `${contentHash(meta.sourceUrl || "doc")}-${chunk.index}`,
        text: chunk.content,
        metadata: {
          ...(meta.sourceUrl ? { sourceUrl: meta.sourceUrl } : {}),
          ...(meta.title ? { title: meta.title } : {}),
          chunkIndex: String(chunk.index),
          contentHash: chunk.hash,
        },
      }));
      t.end();

      const c = await t.measure("get_client", () => getClient());

      // Try addDocs first (upsert). If the index doesn't exist, create it.
      try {
        const result = await t.measure("add_docs", () =>
          c.addDocs(cfg.indexName, docs, { upsert: true }),
        );
        // Reload the index so subsequent queries see the new docs
        indexLoaded = false;
        await ensureIndexLoaded(t);
        return { ...result, totalChunks: chunks.length };
      } catch (err) {
        // Index doesn't exist yet — create it with the documents
        const errMsg = String(err);
        if (errMsg.includes("not found") || errMsg.includes("404") || errMsg.includes("does not exist")) {
          api.logger.info(`moss-knowledge: creating new index "${cfg.indexName}"`);
          const result = await t.measure("create_index", () =>
            c.createIndex(cfg.indexName, docs, {
              modelId: cfg.modelId,
              onProgress: (progress) => {
                api.logger.info(
                  `moss-knowledge: index build ${progress.status} ${progress.progress}%${progress.currentPhase ? ` (${progress.currentPhase})` : ""}`,
                );
              },
            }),
          );
          indexLoaded = false;
          await ensureIndexLoaded(t);
          return { ...result, totalChunks: chunks.length };
        }
        throw err;
      }
    }
  },
};

// ============================================================================
// Utility functions
// ============================================================================

function extractTextFromToolResult(result: unknown): string | null {
  if (!result || typeof result !== "object") return null;

  const obj = result as Record<string, unknown>;

  // Handle content array format
  if (Array.isArray(obj.content)) {
    const texts: string[] = [];
    for (const block of obj.content) {
      if (
        block &&
        typeof block === "object" &&
        "type" in block &&
        (block as Record<string, unknown>).type === "text" &&
        "text" in block
      ) {
        texts.push((block as Record<string, unknown>).text as string);
      }
    }
    return texts.join("\n") || null;
  }

  if (typeof obj.text === "string") return obj.text;
  if (typeof obj.content === "string") return obj.content;

  return null;
}

function extractSourceUrl(params: Record<string, unknown>): string | undefined {
  if (typeof params.url === "string") return params.url;
  if (typeof params.sourceUrl === "string") return params.sourceUrl;
  return undefined;
}

// ============================================================================
// Structured indexing helpers (used by moss_index_structured)
//
// Domain-agnostic by design:
//   - ClassificationSchema is an arbitrary Record<field, allowed-values[]>
//   - ClassifiedMetadata is an arbitrary Record<field, string>
//   - DEFAULT_SCHEMA is a fallback only; change one constant to swap defaults.
//   - Segmentation supports multiple strategies via SegmentStrategy.
// To swap to a completely different domain, callers pass a different schema
// and (optionally) a different segmentStrategy. No code changes needed.
// ============================================================================

type ClassificationSchema = Record<string, string[]>;
type ClassifiedMetadata = Record<string, string>;
type SegmentStrategy = "qa" | "paragraph" | "auto";

/**
 * Default taxonomy. Used only when the caller does not pass a schema.
 * Change this one constant to ship a different default for the demo.
 */
const DEFAULT_SCHEMA: ClassificationSchema = {
  category: [],
  topic: [],
  difficulty: ["beginner", "intermediate", "advanced"],
};

const QUESTION_OPENERS = "How|What|Why|Can|Do|Does|Are|Is|Where|When|Who|Which|Will|Should|Could|Would";
const QUESTION_RE = new RegExp(`\\b(?:${QUESTION_OPENERS})\\s[^?]{3,400}\\?`, "g");

/**
 * Split text into discrete entries by the chosen strategy:
 *   - "qa":        find question openers and slice between them
 *   - "paragraph": split on double-newlines
 *   - "auto":      try qa, fall back to paragraph if no questions found
 */
function segmentEntries(text: string, strategy: SegmentStrategy = "auto"): string[] {
  if (strategy === "paragraph") return segmentByParagraph(text);
  if (strategy === "qa") return segmentByQA(text);
  const qa = segmentByQA(text);
  return qa.length > 0 ? qa : segmentByParagraph(text);
}

function segmentByQA(text: string): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  const matches = [...normalized.matchAll(QUESTION_RE)];
  if (matches.length === 0) return [];
  const entries: string[] = [];
  for (let i = 0; i < matches.length; i++) {
    const start = matches[i]!.index!;
    const end = i + 1 < matches.length ? matches[i + 1]!.index! : normalized.length;
    const entry = normalized.slice(start, end).trim();
    if (entry.length >= 30) entries.push(entry);
  }
  return entries;
}

function segmentByParagraph(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 30);
}

/**
 * Parse "provider/model" strings like "openai/gpt-4o-mini" or
 * "anthropic/claude-3-5-haiku-20241022".
 */
function parseModelString(modelStr: string): { provider: string; model: string } {
  const [provider, ...rest] = modelStr.split("/");
  return { provider: (provider ?? "openai").toLowerCase(), model: rest.join("/") || modelStr };
}

function describeSchema(schema: ClassificationSchema): string {
  const parts: string[] = [];
  for (const [field, values] of Object.entries(schema)) {
    if (Array.isArray(values) && values.length > 0) {
      parts.push(`"${field}" MUST be one of: ${values.join(", ")}`);
    } else {
      parts.push(`"${field}" is freeform; choose a short kebab-case or snake_case value that fits the entry`);
    }
  }
  return parts.join(". ");
}

function buildClassifierPrompt(entries: string[], schema: ClassificationSchema): { system: string; user: string } {
  const fields = Object.keys(schema);
  const system = [
    "You classify text entries by metadata. Return a JSON array, one object per entry, in the same order as the input.",
    `Each object MUST have exactly these keys: ${fields.map((f) => `"${f}"`).join(", ")}.`,
    describeSchema(schema),
    "Output ONLY a JSON array. No prose. No code fences.",
  ].join("\n");
  const user = entries.map((e, i) => `[${i + 1}] ${e}`).join("\n\n");
  return { system, user };
}

function normalizeClassificationOutput(
  raw: string,
  expectedCount: number,
  schema: ClassificationSchema,
): ClassifiedMetadata[] {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Classifier returned non-JSON: ${String(err)}`);
  }
  let arr: unknown[] = [];
  if (Array.isArray(parsed)) {
    arr = parsed;
  } else if (parsed && typeof parsed === "object" && Array.isArray((parsed as { results?: unknown }).results)) {
    arr = (parsed as { results: unknown[] }).results;
  } else {
    throw new Error("Classifier did not return an array");
  }
  const fields = Object.keys(schema);
  const out: ClassifiedMetadata[] = [];
  for (let i = 0; i < expectedCount; i++) {
    const item = (arr[i] ?? {}) as Record<string, unknown>;
    const meta: ClassifiedMetadata = {};
    for (const field of fields) {
      meta[field] = String(item[field] ?? "");
    }
    out.push(meta);
  }
  return out;
}

async function classifyBatchViaAnthropic(
  entries: string[],
  schema: ClassificationSchema,
  apiKey: string,
  model: string,
): Promise<ClassifiedMetadata[]> {
  const { system, user } = buildClassifierPrompt(entries, schema);
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: model || "claude-3-5-haiku-20241022",
      max_tokens: 4096,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!resp.ok) {
    throw new Error(`Anthropic API ${resp.status}: ${await resp.text()}`);
  }
  const json = (await resp.json()) as { content?: Array<{ text?: string }> };
  const text = json.content?.[0]?.text ?? "";
  return normalizeClassificationOutput(text, entries.length, schema);
}

async function classifyBatchViaOpenAI(
  entries: string[],
  schema: ClassificationSchema,
  apiKey: string,
  model: string,
): Promise<ClassifiedMetadata[]> {
  const { system, user } = buildClassifierPrompt(entries, schema);
  const wrappedSystem = `${system}\n\nWrap the array in a JSON object like {"results": [...]}.`;
  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: model || "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: wrappedSystem },
        { role: "user", content: user },
      ],
    }),
  });
  if (!resp.ok) {
    throw new Error(`OpenAI API ${resp.status}: ${await resp.text()}`);
  }
  const json = (await resp.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const text = json.choices?.[0]?.message?.content ?? "{}";
  return normalizeClassificationOutput(text, entries.length, schema);
}

// ============================================================================
// Multi-format file reader (used by read_document)
//
// Powered by officeparser for office/PDF/RTF/CSV/HTML/MD, native parsing
// for JSON/MD/TXT. JSON arrays matching the {id, text, metadata}[] schema
// are returned as a pre-shaped `docs` array so they can be indexed directly
// via moss_index_docs, bypassing LLM classification.
// ============================================================================

type ReadFileInput = {
  path?: string;
  url?: string;
  content?: string;
  contentType?: string;
};

type PrestructuredDoc = {
  id: string;
  text: string;
  metadata?: Record<string, string>;
};

type ReadFileResult =
  | { format: string; text: string; docs?: undefined }
  | { format: string; docs: PrestructuredDoc[]; text?: undefined };

const OFFICEPARSER_FORMATS = new Set([
  "pdf",
  "docx",
  "pptx",
  "xlsx",
  "odt",
  "odp",
  "ods",
  "rtf",
  "csv",
  "html",
  "htm",
]);
const TEXT_FORMATS = new Set(["md", "markdown", "txt", "text"]);

type SlackFileRef = {
  url: string;
  name?: string;
  mimetype?: string;
};

/**
 * Walk an arbitrary object tree looking for Slack file attachments and
 * return their effective download URLs (prefers `url_private_download`,
 * falls back to `url_private`). Deduplicates by URL so the same file
 * referenced in multiple places in the event only shows once.
 *
 * OpenClaw's Slack adapter buries the file metadata inside the event
 * payload. We don't know the exact path (it varies by adapter version),
 * so we just walk and pick up anything that looks like a Slack file.
 */
const SLACK_FILE_URL_RE = /https:\/\/files\.slack\.com\/files-pri\/[^\s"'<>)\]]+/g;

function findSlackFileRefs(root: unknown): SlackFileRef[] {
  const seen = new Set<string>();
  const out: SlackFileRef[] = [];
  const stack: unknown[] = [root];

  while (stack.length > 0) {
    const node = stack.pop();
    if (node === null || node === undefined) continue;

    // Scan string content for Slack file URLs (catches URLs embedded inside
    // rendered prompt text, JSON-stringified metadata blocks, etc.)
    if (typeof node === "string") {
      const matches = node.match(SLACK_FILE_URL_RE);
      if (matches) {
        for (const url of matches) {
          if (!seen.has(url)) {
            seen.add(url);
            out.push({ url });
          }
        }
      }
      continue;
    }

    if (Array.isArray(node)) {
      for (const child of node) stack.push(child);
      continue;
    }
    if (typeof node !== "object") continue;

    const obj = node as Record<string, unknown>;
    const urlPrivateDownload = typeof obj.url_private_download === "string" ? obj.url_private_download : undefined;
    const urlPrivate = typeof obj.url_private === "string" ? obj.url_private : undefined;
    const structuredUrl = urlPrivateDownload ?? urlPrivate;

    if (structuredUrl && structuredUrl.includes("files.slack.com") && !seen.has(structuredUrl)) {
      seen.add(structuredUrl);
      out.push({
        url: structuredUrl,
        name: typeof obj.name === "string" ? obj.name : undefined,
        mimetype: typeof obj.mimetype === "string" ? obj.mimetype : undefined,
      });
    }

    for (const value of Object.values(obj)) {
      if (value !== null && (typeof value === "object" || typeof value === "string")) {
        stack.push(value);
      }
    }
  }

  return out;
}

/**
 * Find objects that look like file metadata (have `name` plus either
 * `mimetype` or `filetype`) so we can see how OpenClaw's adapter
 * represents an attachment when no Slack URL surfaces.
 */
function findFileLikeRefs(root: unknown): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  const stack: unknown[] = [root];
  while (stack.length > 0 && out.length < 5) {
    const node = stack.pop();
    if (node === null || node === undefined) continue;
    if (Array.isArray(node)) {
      for (const c of node) stack.push(c);
      continue;
    }
    if (typeof node !== "object") continue;
    const obj = node as Record<string, unknown>;
    if (typeof obj.name === "string" && (typeof obj.mimetype === "string" || typeof obj.filetype === "string")) {
      // Trim to a small set of keys to keep logs readable
      const trimmed: Record<string, unknown> = {};
      for (const k of ["id", "name", "mimetype", "filetype", "title", "permalink", "url_private", "url_private_download"]) {
        if (k in obj) trimmed[k] = obj[k];
      }
      out.push(trimmed);
    }
    for (const v of Object.values(obj)) {
      if (v && typeof v === "object") stack.push(v);
    }
  }
  return out;
}

/**
 * Detect obvious placeholder strings the LLM might hallucinate when it
 * fails to extract the real Slack file URL from the message context.
 * Catches `[SLACK_FILE_URL]`, `<file.url_private_download>`, `${URL}`,
 * `{FILE_URL}`, `SLACK_FILE_URL`, etc. before we try to fetch them.
 */
function looksLikePlaceholderUrl(url: string): boolean {
  if (url.includes("[") || url.includes("]")) return true;
  if (url.includes("<") || url.includes(">")) return true;
  if (/\$\{[^}]+\}/.test(url)) return true;
  if (/^\{[A-Z_]+\}$/.test(url.trim())) return true;
  if (/^[A-Z][A-Z_]+$/.test(url.trim())) return true;
  return false;
}

function inferFormatFromName(name: string): string {
  const ext = path.extname(name).toLowerCase().replace(/^\./, "");
  if (!ext) return "txt";
  if (ext === "htm") return "html";
  if (ext === "markdown") return "md";
  return ext;
}

async function readFileContent(input: ReadFileInput): Promise<ReadFileResult> {
  let buffer: Buffer;
  let format: string;

  if (input.content !== undefined) {
    buffer = Buffer.from(input.content, "utf-8");
    format = input.contentType ?? "txt";
  } else if (input.url) {
    if (looksLikePlaceholderUrl(input.url)) {
      throw new Error(
        `read_document: \`url\` looks like a placeholder ("${input.url}"), not a real URL. ` +
          `Extract the actual file URL from the Slack message's file attachment ` +
          `(\`url_private_download\` or \`url_private\`) and pass that as \`url\`.`,
      );
    }
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(input.url);
    } catch (err) {
      throw new Error(`read_document: invalid URL "${input.url}": ${String(err)}`);
    }
    const headers: Record<string, string> = {};
    if (parsedUrl.hostname.endsWith("slack.com") && process.env.SLACK_BOT_TOKEN) {
      headers["Authorization"] = `Bearer ${process.env.SLACK_BOT_TOKEN}`;
    }
    const res = await fetch(input.url, { headers });
    if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText} for ${input.url}`);
    buffer = Buffer.from(await res.arrayBuffer());
    format = input.contentType ?? inferFormatFromName(parsedUrl.pathname);
  } else if (input.path) {
    buffer = await fs.readFile(input.path);
    format = input.contentType ?? inferFormatFromName(input.path);
  } else {
    throw new Error("read_document: provide one of `path`, `url`, or `content`");
  }

  format = format.toLowerCase().replace(/^\./, "");

  if (format === "doc") {
    throw new Error(
      "Legacy .doc (Word 97-2003 OLE2 binary) is not supported. Ask the user to save the file as .docx and re-upload.",
    );
  }

  if (format === "json") {
    return parseJsonContent(buffer.toString("utf-8"));
  }

  if (TEXT_FORMATS.has(format)) {
    return { format, text: buffer.toString("utf-8") };
  }

  if (OFFICEPARSER_FORMATS.has(format)) {
    const ast = await parseOffice(buffer);
    return { format, text: ast.toText() };
  }

  try {
    const ast = await parseOffice(buffer);
    return { format: format || "unknown", text: ast.toText() };
  } catch {
    return { format: format || "unknown", text: buffer.toString("utf-8") };
  }
}

/**
 * If the JSON parses as an array of {id, text, metadata?} objects (or
 * { docs: [...] } wrapper), return the docs ready for moss_index_docs.
 * Otherwise return the raw JSON string as text so the caller can decide.
 */
function parseJsonContent(raw: string): ReadFileResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { format: "json", text: raw };
  }

  const candidate: unknown = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { docs?: unknown }).docs)
      ? (parsed as { docs: unknown[] }).docs
      : null;

  if (Array.isArray(candidate) && candidate.length > 0 && candidate.every(isPrestructuredDoc)) {
    return { format: "json", docs: candidate as PrestructuredDoc[] };
  }

  return { format: "json", text: raw };
}

function isPrestructuredDoc(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && typeof v.text === "string";
}

export default mossKnowledgePlugin;
