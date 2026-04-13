import { describe, expect, it } from "vitest";
import { chunkText, contentHash } from "./chunker.js";

describe("contentHash", () => {
  it("returns consistent hash for same input", () => {
    const hash1 = contentHash("hello world");
    const hash2 = contentHash("hello world");
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
  });

  it("returns different hash for different input", () => {
    expect(contentHash("hello")).not.toBe(contentHash("world"));
  });
});

describe("chunkText", () => {
  const opts = { chunkSizeTokens: 100, overlapFraction: 0.1 };

  it("returns single chunk for short text", () => {
    const chunks = chunkText("Short text.", opts);
    expect(chunks).toHaveLength(1);
    expect(chunks[0].content).toBe("Short text.");
    expect(chunks[0].index).toBe(0);
  });

  it("returns empty array for empty text", () => {
    expect(chunkText("", opts)).toHaveLength(0);
    expect(chunkText("   ", opts)).toHaveLength(0);
  });

  it("splits long text into multiple chunks", () => {
    // 100 tokens * 4 chars/token = 400 chars per chunk
    const longText = "word ".repeat(200); // ~1000 chars
    const chunks = chunkText(longText, opts);
    expect(chunks.length).toBeGreaterThan(1);
  });

  it("deduplicates identical chunks", () => {
    const repeated = "The same sentence. ".repeat(50);
    const chunks = chunkText(repeated, opts);
    const hashes = chunks.map((c) => c.hash);
    const uniqueHashes = new Set(hashes);
    expect(uniqueHashes.size).toBe(hashes.length);
  });

  it("respects overlap fraction", () => {
    const longText = "A".repeat(2000);
    const noOverlap = chunkText(longText, { chunkSizeTokens: 100, overlapFraction: 0 });
    const withOverlap = chunkText(longText, { chunkSizeTokens: 100, overlapFraction: 0.1 });
    // More overlap = more chunks
    expect(withOverlap.length).toBeGreaterThanOrEqual(noOverlap.length);
  });

  it("assigns sequential indices", () => {
    const longText = "word ".repeat(300);
    const chunks = chunkText(longText, opts);
    for (let i = 0; i < chunks.length; i++) {
      expect(chunks[i].index).toBe(i);
    }
  });
});
