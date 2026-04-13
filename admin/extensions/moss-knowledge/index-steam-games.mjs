#!/usr/bin/env node
/**
 * Index Steam games dataset into Moss as a "games" index.
 * Merges games.csv + games_metadata.json into rich text docs.
 */

import { createReadStream, readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { MossClient } from "@inferedge/moss";

const PROJECT_ID = process.env.MOSS_PROJECT_ID;
const PROJECT_KEY = process.env.MOSS_PROJECT_KEY;
const INDEX_NAME = "games";
const BATCH_SIZE = 200;
const MIN_REVIEWS = 0; // set higher to filter

if (!PROJECT_ID || !PROJECT_KEY) {
  console.error("Set MOSS_PROJECT_ID and MOSS_PROJECT_KEY env vars");
  process.exit(1);
}

// Load metadata (descriptions + tags) keyed by app_id
console.log("Loading metadata...");
const metaLines = readFileSync("/home/clawdbot/datasets/steam-games/games_metadata.json", "utf-8").trim().split("\n");
const metaMap = new Map();
for (const line of metaLines) {
  try {
    const m = JSON.parse(line);
    metaMap.set(m.app_id, m);
  } catch {}
}
console.log(`Loaded metadata for ${metaMap.size} games`);

// Parse games.csv
console.log("Parsing games.csv...");
const rl = createInterface({ input: createReadStream("/home/clawdbot/datasets/steam-games/games.csv") });
const games = [];
let header = null;

for await (const line of rl) {
  if (!header) {
    header = line.split(",");
    continue;
  }
  // Simple CSV parse (no quoted commas in this dataset)
  const cols = line.split(",");
  const row = {};
  header.forEach((h, i) => row[h] = cols[i]);

  const reviews = parseInt(row.user_reviews) || 0;
  if (reviews < MIN_REVIEWS) continue;

  const meta = metaMap.get(parseInt(row.app_id)) || {};
  const tags = meta.tags?.join(", ") || "";
  const desc = meta.description || "";

  // Build a rich text document for each game
  const text = [
    `${row.title}`,
    desc ? `\n${desc}` : "",
    `\nRating: ${row.rating} (${row.positive_ratio}% positive, ${reviews} reviews)`,
    `Price: $${row.price_final}${row.discount !== "0.0" ? ` (${row.discount}% off from $${row.price_original})` : ""}`,
    `Released: ${row.date_release}`,
    `Platforms: ${[row.win === "true" ? "Windows" : "", row.mac === "true" ? "Mac" : "", row.linux === "true" ? "Linux" : ""].filter(Boolean).join(", ")}`,
    row.steam_deck === "true" ? "Steam Deck: Yes" : "",
    tags ? `Tags: ${tags}` : "",
  ].filter(Boolean).join("\n");

  games.push({
    id: `steam-${row.app_id}`,
    text,
    metadata: {
      app_id: row.app_id,
      title: row.title,
      rating: row.rating,
      price: row.price_final,
      tags: tags.slice(0, 200),
    },
  });
}

console.log(`Prepared ${games.length} games for indexing`);

// Index into Moss
const client = new MossClient(PROJECT_ID, PROJECT_KEY);

// Create index with first batch
console.log(`Creating index "${INDEX_NAME}" with first batch of ${BATCH_SIZE}...`);
const firstBatch = games.slice(0, BATCH_SIZE);
try {
  await client.deleteIndex(INDEX_NAME);
  console.log("Deleted existing games index");
} catch {}

const createResult = await client.createIndex(INDEX_NAME, firstBatch, { modelId: "moss-minilm" });
console.log(`Created index, job: ${createResult.jobId}`);

// Wait for index creation
let ready = false;
for (let i = 0; i < 60; i++) {
  const job = await client.getJobStatus(createResult.jobId);
  if (job.status === "completed") { ready = true; break; }
  if (job.status === "failed") { console.error("Index creation failed:", job.error); process.exit(1); }
  process.stdout.write(`\r  Waiting for index creation... ${job.progress}% (${job.status})`);
  await new Promise(r => setTimeout(r, 3000));
}
if (!ready) { console.error("\nIndex creation timed out"); process.exit(1); }
console.log("\nIndex created!");

// Add remaining games in batches
let indexed = BATCH_SIZE;
const remaining = games.slice(BATCH_SIZE);

for (let i = 0; i < remaining.length; i += BATCH_SIZE) {
  const batch = remaining.slice(i, i + BATCH_SIZE);
  try {
    const result = await client.addDocs(INDEX_NAME, batch, { upsert: true });
    indexed += batch.length;

    // Wait for batch job
    for (let j = 0; j < 30; j++) {
      const job = await client.getJobStatus(result.jobId);
      if (job.status === "completed") break;
      if (job.status === "failed") { console.error(`Batch failed: ${job.error}`); break; }
      await new Promise(r => setTimeout(r, 2000));
    }

    process.stdout.write(`\r  Indexed ${indexed}/${games.length} games (${((indexed / games.length) * 100).toFixed(1)}%)`);
  } catch (err) {
    console.error(`\nBatch error at ${indexed}: ${err.message}`);
  }
}

console.log(`\nDone! Indexed ${indexed} games into "${INDEX_NAME}"`);
