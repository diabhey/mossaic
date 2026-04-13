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
import type { OpenClawPluginApi } from "openclaw/plugin-sdk/moss-knowledge";
import { performance } from "node:perf_hooks";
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
                if (progress.progress % 25 === 0 || progress.status === "completed" || progress.status === "failed") {
                  notifyIndexProgress(progress.status, progress.progress, progress.currentPhase);
                }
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

async function notifyIndexProgress(status: string, progress: number, phase?: string): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const adminIds = (process.env.ADMIN_TELEGRAM_IDS ?? "").split(",").filter(Boolean);
  if (!botToken || adminIds.length === 0) return;
  const text = `\u{1F4DA} Moss indexing: ${status} ${progress}%${phase ? ` (${phase})` : ""}`;
  for (const id of adminIds) {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: id.trim(), text }),
      });
    } catch { /* non-fatal */ }
  }
}

export default mossKnowledgePlugin;
