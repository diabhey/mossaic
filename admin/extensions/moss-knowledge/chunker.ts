/**
 * Document chunker with dedup.
 *
 * Splits text into ~chunkSize token chunks with configurable overlap.
 * Uses SHA-256 content hashing for deduplication.
 */

import { createHash } from "node:crypto";

export type Chunk = {
  content: string;
  hash: string;
  index: number;
};

// Rough token estimate: ~4 chars per token for English text
const CHARS_PER_TOKEN = 4;

/**
 * Compute SHA-256 hash of content for dedup.
 */
export function contentHash(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/**
 * Split text into overlapping chunks of approximately `chunkSizeTokens` tokens.
 */
export function chunkText(
  text: string,
  opts: { chunkSizeTokens: number; overlapFraction: number },
): Chunk[] {
  const { chunkSizeTokens, overlapFraction } = opts;
  const chunkChars = chunkSizeTokens * CHARS_PER_TOKEN;
  const overlapChars = Math.floor(chunkChars * overlapFraction);
  const stepChars = chunkChars - overlapChars;

  if (text.length <= chunkChars) {
    const trimmed = text.trim();
    if (!trimmed) return [];
    return [{ content: trimmed, hash: contentHash(trimmed), index: 0 }];
  }

  const chunks: Chunk[] = [];
  const seen = new Set<string>();
  let pos = 0;
  let idx = 0;

  while (pos < text.length) {
    let end = pos + chunkChars;

    // Try to break at a sentence or paragraph boundary
    if (end < text.length) {
      const slice = text.slice(pos, end + 100);
      const breakPoint = findBreakPoint(slice, chunkChars);
      if (breakPoint > 0) {
        end = pos + breakPoint;
      }
    }

    const chunk = text.slice(pos, end).trim();
    if (chunk) {
      const hash = contentHash(chunk);
      if (!seen.has(hash)) {
        seen.add(hash);
        chunks.push({ content: chunk, hash, index: idx++ });
      }
    }

    pos += stepChars;
    if (pos + stepChars >= text.length && pos < text.length) {
      // Last chunk: grab remaining text
      const lastChunk = text.slice(pos).trim();
      if (lastChunk) {
        const hash = contentHash(lastChunk);
        if (!seen.has(hash)) {
          seen.add(hash);
          chunks.push({ content: lastChunk, hash, index: idx++ });
        }
      }
      break;
    }
  }

  return chunks;
}

/**
 * Find a clean break point (paragraph or sentence boundary) near the target length.
 */
function findBreakPoint(text: string, target: number): number {
  // Prefer paragraph breaks
  const paraBreak = text.lastIndexOf("\n\n", target + 50);
  if (paraBreak > target * 0.7) return paraBreak + 2;

  // Then sentence breaks
  const sentenceBreak = text.lastIndexOf(". ", target + 20);
  if (sentenceBreak > target * 0.7) return sentenceBreak + 2;

  // Then line breaks
  const lineBreak = text.lastIndexOf("\n", target + 20);
  if (lineBreak > target * 0.7) return lineBreak + 1;

  return 0;
}
