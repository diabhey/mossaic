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
  metadata?: Record<string, unknown>;
}

/**
 * Query Moss with a given search string and alpha (hybrid weight).
 * alpha=0 is pure BM25 keyword, alpha=1 is pure semantic vector.
 * Called from the browser via Server Action — keys never leave the server.
 */
export async function searchMoss(
  query: string,
  options?: { topK?: number; alpha?: number }
): Promise<SearchResult[]> {
  const indexName = process.env.MOSS_INDEX_NAME;
  if (!indexName) throw new Error("MOSS_INDEX_NAME must be set");

  await ensureIndexLoaded();

  const results = await getClient().query(indexName, query, {
    topK: options?.topK ?? 10,
    alpha: options?.alpha ?? 0.5,
  });

  if (!results?.data) return [];

  return results.data.map((r: any, i: number) => ({
    id: r.id ?? `result-${i}`,
    text: r.content ?? r.text ?? "",
    score: r.score ?? 0,
    metadata: r.metadata ?? {},
  }));
}
