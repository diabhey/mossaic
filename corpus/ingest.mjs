#!/usr/bin/env node
// Ingest the synthetic Outlay research corpus into a Moss index.
// Each transcript is chunked, each chunk gets metadata (study, persona, etc.)
// pulled from the YAML frontmatter so the voice agent can filter by study or
// persona at query time.
//
// Usage:
//   MOSS_PROJECT_ID=... MOSS_PROJECT_KEY=... node corpus/ingest.mjs
//   MOSS_INDEX_NAME=outlay_research node corpus/ingest.mjs
//   RESET=1 node corpus/ingest.mjs   # delete index first if it exists

import { MossClient } from "@moss-dev/moss";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SESSIONS_DIR = join(__dirname, "sessions");

const PROJECT_ID = process.env.MOSS_PROJECT_ID;
const PROJECT_KEY = process.env.MOSS_PROJECT_KEY;
const INDEX_NAME = process.env.MOSS_INDEX_NAME ?? "outlay_research";
const MODEL_ID = process.env.MOSS_MODEL ?? "moss-minilm";
const BATCH_SIZE = Number(process.env.BATCH_SIZE ?? 100);
const CHUNK_TOKENS = Number(process.env.CHUNK_TOKENS ?? 350);
const CHUNK_OVERLAP = Number(process.env.CHUNK_OVERLAP ?? 0.15);
const RESET = process.env.RESET === "1" || process.env.RESET === "true";

if (!PROJECT_ID || !PROJECT_KEY) {
  console.error("MOSS_PROJECT_ID and MOSS_PROJECT_KEY are required");
  process.exit(1);
}

// ============================================================================
// Frontmatter + chunking
// ============================================================================

function parseFrontmatter(raw) {
  if (!raw.startsWith("---")) {
    throw new Error("missing YAML frontmatter");
  }
  const end = raw.indexOf("\n---", 3);
  if (end === -1) throw new Error("unterminated YAML frontmatter");
  const yaml = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).trim();

  const meta = {};
  for (const line of yaml.split("\n")) {
    const m = line.match(/^([a-z_]+):\s*(.+)$/i);
    if (!m) continue;
    const key = m[1];
    let value = m[2].trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      value = value
        .slice(1, -1)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    } else if (/^\d+$/.test(value)) {
      value = Number(value);
    } else if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    meta[key] = value;
  }
  return { meta, body };
}

const CHARS_PER_TOKEN = 4;

function chunkText(text, { chunkSizeTokens, overlapFraction }) {
  const chunkChars = chunkSizeTokens * CHARS_PER_TOKEN;
  const overlapChars = Math.floor(chunkChars * overlapFraction);
  const stepChars = chunkChars - overlapChars;
  const trimmed = text.trim();
  if (trimmed.length <= chunkChars) {
    return trimmed ? [{ content: trimmed, index: 0 }] : [];
  }

  const chunks = [];
  let pos = 0;
  let idx = 0;
  while (pos < trimmed.length) {
    let end = Math.min(pos + chunkChars, trimmed.length);
    if (end < trimmed.length) {
      const slice = trimmed.slice(pos, end);
      const lastBreak = Math.max(slice.lastIndexOf("\n\n"), slice.lastIndexOf(". "), slice.lastIndexOf("? "), slice.lastIndexOf("! "));
      if (lastBreak > chunkChars * 0.5) end = pos + lastBreak + 1;
    }
    const content = trimmed.slice(pos, end).trim();
    if (content) chunks.push({ content, index: idx++ });
    pos = end - overlapChars;
    if (pos >= trimmed.length - overlapChars) break;
    if (pos < 0) pos = 0;
  }
  return chunks;
}

function metadataString(value) {
  if (value === null || value === undefined) return undefined;
  if (Array.isArray(value)) return value.join(",");
  return String(value);
}

// ============================================================================
// Build docs
// ============================================================================

const files = readdirSync(SESSIONS_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort();

if (files.length === 0) {
  console.error(`No transcripts found in ${SESSIONS_DIR}. Run corpus/generate.mjs first.`);
  process.exit(1);
}

const docs = [];
let sessions = 0;
let chunks = 0;

for (const file of files) {
  const raw = readFileSync(join(SESSIONS_DIR, file), "utf-8");
  let parsed;
  try {
    parsed = parseFrontmatter(raw);
  } catch (err) {
    console.warn(`SKIP ${file}: ${err.message}`);
    continue;
  }
  const { meta, body } = parsed;
  const sessionId = meta.session_id ?? file.replace(/\.md$/, "");
  const fileHash = createHash("sha256").update(raw).digest("hex").slice(0, 8);
  const pieces = chunkText(body, { chunkSizeTokens: CHUNK_TOKENS, overlapFraction: CHUNK_OVERLAP });

  for (const piece of pieces) {
    docs.push({
      id: `${sessionId}-c${String(piece.index).padStart(3, "0")}-${fileHash}`,
      text: piece.content,
      metadata: {
        session_id: String(sessionId),
        study: metadataString(meta.study) ?? "unknown",
        persona: metadataString(meta.persona) ?? "unknown",
        participant: metadataString(meta.participant) ?? "unknown",
        date: metadataString(meta.date) ?? "unknown",
        interviewer: metadataString(meta.interviewer) ?? "unknown",
        themes: metadataString(meta.themes_seeded) ?? "",
        chunk_index: String(piece.index),
      },
    });
  }
  sessions++;
  chunks += pieces.length;
}

console.log(`Prepared ${chunks} chunks from ${sessions} transcripts for index "${INDEX_NAME}"`);

// ============================================================================
// Push to Moss
// ============================================================================

const client = new MossClient(PROJECT_ID, PROJECT_KEY);

if (RESET) {
  try {
    await client.deleteIndex(INDEX_NAME);
    console.log(`Deleted existing index "${INDEX_NAME}"`);
  } catch {
    console.log(`No existing index to delete (or already gone)`);
  }
}

async function waitForJob(jobId, label) {
  for (let i = 0; i < 120; i++) {
    const job = await client.getJobStatus(jobId);
    if (job.status === "completed") return job;
    if (job.status === "failed") throw new Error(`${label} failed: ${job.error ?? "unknown"}`);
    process.stdout.write(`\r  ${label}... ${job.progress}% (${job.status})       `);
    await new Promise((r) => setTimeout(r, 2500));
  }
  throw new Error(`${label} timed out`);
}

const first = docs.slice(0, BATCH_SIZE);
let indexed = 0;

try {
  const result = await client.addDocs(INDEX_NAME, first, { upsert: true });
  await waitForJob(result.jobId, "Adding first batch");
  indexed = first.length;
  console.log(`\nAdded first batch (${indexed} chunks)`);
} catch (err) {
  const msg = String(err);
  if (msg.includes("not found") || msg.includes("404") || msg.includes("does not exist")) {
    console.log(`Index "${INDEX_NAME}" does not exist; creating...`);
    const createResult = await client.createIndex(INDEX_NAME, first, { modelId: MODEL_ID });
    await waitForJob(createResult.jobId, "Creating index");
    indexed = first.length;
    console.log(`\nCreated index with ${indexed} chunks`);
  } else {
    throw err;
  }
}

for (let i = BATCH_SIZE; i < docs.length; i += BATCH_SIZE) {
  const batch = docs.slice(i, i + BATCH_SIZE);
  const result = await client.addDocs(INDEX_NAME, batch, { upsert: true });
  try {
    await waitForJob(result.jobId, `Batch @ ${i}`);
  } catch (err) {
    console.error(`\nBatch at ${i} failed: ${err.message}`);
    continue;
  }
  indexed += batch.length;
  process.stdout.write(`\r  Indexed ${indexed}/${docs.length} chunks (${((indexed / docs.length) * 100).toFixed(1)}%)       `);
}

console.log(`\nDone. ${indexed} chunks indexed into "${INDEX_NAME}".`);
