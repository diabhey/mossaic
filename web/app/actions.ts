"use server";

import { MossClient } from "@moss-dev/moss";

let client: MossClient | null = null;
let indexLoaded = false;

function getClient(): MossClient {
  if (!client) {
    const projectId = process.env.MOSS_PROJECT_ID;
    const projectKey = process.env.MOSS_PROJECT_KEY;
    if (!projectId || !projectKey) {
      throw new Error("MOSS_PROJECT_ID and MOSS_PROJECT_KEY must be set");
    }
    client = new MossClient(projectId, projectKey);
  }
  return client;
}

async function ensureIndexLoaded(): Promise<void> {
  if (indexLoaded) return;
  const indexName = process.env.MOSS_INDEX_NAME;
  if (!indexName) throw new Error("MOSS_INDEX_NAME must be set");
  await getClient().loadIndex(indexName);
  indexLoaded = true;
}

export interface SearchResult {
  id: string;
  text: string;
  score: number;
  metadata?: Record<string, string>;
}

export interface SearchResponse {
  results: SearchResult[];
  timeTakenInMs?: number;
}

/**
 * alpha=0 is pure BM25 keyword, alpha=1 is pure semantic vector.
 * Called from the browser via Server Action — keys never leave the server.
 */
export async function searchMoss(
  query: string,
  options?: { topK?: number; alpha?: number }
): Promise<SearchResponse> {
  const trimmed = query.trim();
  if (!trimmed) return { results: [] };

  const indexName = process.env.MOSS_INDEX_NAME;
  if (!indexName) throw new Error("MOSS_INDEX_NAME must be set");

  await ensureIndexLoaded();

  const res = await getClient().query(indexName, trimmed, {
    topK: options?.topK ?? 10,
    alpha: options?.alpha ?? 0.5,
    // Suppress 142 short survey-row docs that otherwise flood top-K and
    // drown out interview/report excerpts. Only honored when the index
    // is locally loaded (ensureIndexLoaded above); ignored on cloud
    // fallback.
    filter: { field: "type", condition: { $ne: "survey-response" } },
  } as Parameters<MossClient["query"]>[2]);

  return {
    results: res.docs.map((d) => ({
      id: d.id,
      text: d.text,
      score: d.score,
      metadata: d.metadata,
    })),
    timeTakenInMs: res.timeTakenInMs,
  };
}
