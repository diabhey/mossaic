#!/usr/bin/env node
// Generate synthetic UX research interview transcripts for Outlay, one per
// session in manifest.json. Each invocation only generates files that don't
// already exist, so this script is safe to re-run after partial failure or
// after curating a subset by hand.
//
// Usage:
//   ANTHROPIC_API_KEY=sk-... node corpus/generate.mjs
//   ANTHROPIC_API_KEY=sk-... ONLY=S1-04,S2-02 node corpus/generate.mjs
//   ANTHROPIC_API_KEY=sk-... FORCE=1 node corpus/generate.mjs

import Anthropic from "@anthropic-ai/sdk";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROMPT = readFileSync(join(__dirname, "PROMPT.md"), "utf-8");
const MANIFEST = JSON.parse(readFileSync(join(__dirname, "manifest.json"), "utf-8"));
const OUT_DIR = join(__dirname, "sessions");
const MODEL = process.env.GEN_MODEL ?? "claude-opus-4-7";
const MAX_TOKENS = 8000;
const CONCURRENCY = Number(process.env.CONCURRENCY ?? 3);

mkdirSync(OUT_DIR, { recursive: true });

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("ANTHROPIC_API_KEY is required");
  process.exit(1);
}

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const onlyFilter = process.env.ONLY
  ? new Set(process.env.ONLY.split(",").map((s) => s.trim()))
  : null;
const force = process.env.FORCE === "1" || process.env.FORCE === "true";

function buildPrompt(session) {
  return PROMPT
    .replaceAll("{{SESSION_ID}}", session.session_id)
    .replaceAll("{{STUDY}}", session.study)
    .replaceAll("{{PERSONA}}", session.persona)
    .replaceAll("{{THEMES_TO_SEED}}", session.themes.map((id) => `${id} (${MANIFEST.themes[id]})`).join("; "))
    .replaceAll("{{TONE}}", session.tone)
    .replaceAll("{{LENGTH_MINUTES}}", String(session.length_minutes))
    .replaceAll("{{DATE}}", session.date)
    .replaceAll("{{INTERVIEWER}}", session.interviewer);
}

async function generateOne(session) {
  const outPath = join(OUT_DIR, `${session.session_id}.md`);
  if (existsSync(outPath) && !force) return { session_id: session.session_id, status: "SKIP" };
  if (onlyFilter && !onlyFilter.has(session.session_id)) return { session_id: session.session_id, status: "FILTERED" };

  const prompt = buildPrompt(session);
  const t0 = Date.now();
  const resp = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: "user", content: prompt }],
  });
  const elapsed = Date.now() - t0;
  const text = resp.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();

  if (!text.startsWith("---")) {
    return { session_id: session.session_id, status: "BAD_FORMAT", elapsed };
  }

  writeFileSync(outPath, text + "\n");
  return { session_id: session.session_id, status: "OK", chars: text.length, elapsed };
}

async function runPool(items, limit, fn) {
  const results = [];
  let cursor = 0;
  const workers = Array.from({ length: limit }, async () => {
    while (cursor < items.length) {
      const i = cursor++;
      try {
        const r = await fn(items[i]);
        results[i] = r;
        const tag = r.status === "OK" ? "OK  " : r.status.padEnd(4);
        const detail = r.status === "OK" ? `${r.chars} chars in ${r.elapsed}ms` : "";
        console.log(`${tag} ${r.session_id} ${detail}`);
      } catch (err) {
        results[i] = { session_id: items[i].session_id, status: "FAIL", error: String(err) };
        console.error(`FAIL ${items[i].session_id}: ${err}`);
      }
    }
  });
  await Promise.all(workers);
  return results;
}

const sessions = MANIFEST.sessions;
console.log(`Generating up to ${sessions.length} sessions with ${MODEL} (concurrency=${CONCURRENCY})`);

const results = await runPool(sessions, CONCURRENCY, generateOne);
const ok = results.filter((r) => r.status === "OK").length;
const skip = results.filter((r) => r.status === "SKIP").length;
const filtered = results.filter((r) => r.status === "FILTERED").length;
const fail = results.filter((r) => r.status === "FAIL" || r.status === "BAD_FORMAT").length;
console.log(`\nDone: ok=${ok} skip=${skip} filtered=${filtered} fail=${fail}`);
process.exit(fail > 0 ? 1 : 0);
