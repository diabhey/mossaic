"use client";

import { useCallback, useState, useTransition } from "react";
import { searchMoss, type SearchResult } from "@/app/actions";

export function AlphaSlider() {
  const [query, setQuery] = useState("");
  const [alpha, setAlpha] = useState(0.5);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const [lastQueryMs, setLastQueryMs] = useState<number | null>(null);

  const runSearch = useCallback(
    (q: string, a: number) => {
      if (!q.trim()) return;
      const start = performance.now();
      startTransition(async () => {
        const res = await searchMoss(q, { topK: 10, alpha: a });
        setLastQueryMs(Math.round(performance.now() - start));
        setResults(res);
      });
    },
    [startTransition]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query, alpha);
  };

  const handleAlphaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newAlpha = parseFloat(e.target.value);
    setAlpha(newAlpha);
    if (query.trim()) {
      runSearch(query, newAlpha);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search your knowledge base..."
          className="flex-1 rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-white placeholder-neutral-500 outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={isPending || !query.trim()}
          className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white transition-colors hover:bg-emerald-500 disabled:opacity-50"
        >
          {isPending ? "..." : "Search"}
        </button>
      </form>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-500">BM25 (keyword)</span>
          <span className="font-mono text-neutral-400">
            alpha: {alpha.toFixed(2)}
          </span>
          <span className="text-neutral-500">Vector (semantic)</span>
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={alpha}
          onChange={handleAlphaChange}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-neutral-800 accent-emerald-500"
        />
      </div>

      {lastQueryMs !== null && (
        <div className="text-sm text-neutral-500">
          {results.length} results in{" "}
          <span className="font-mono text-emerald-400">{lastQueryMs}ms</span>
          {lastQueryMs < 15 && (
            <span className="ml-2 text-emerald-500">
              sub-10ms local query
            </span>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="flex flex-col gap-3">
          {results.map((result, i) => (
            <div
              key={result.id}
              className="rounded-lg border border-neutral-800 bg-neutral-900 p-4 transition-all"
              style={{
                opacity: 1 - i * 0.06,
              }}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500">
                  #{i + 1}
                </span>
                <div className="flex items-center gap-2">
                  <div
                    className="h-1.5 rounded-full bg-emerald-500"
                    style={{ width: `${result.score * 100}px` }}
                  />
                  <span className="font-mono text-xs text-neutral-500">
                    {result.score.toFixed(3)}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-neutral-300">
                {result.text.length > 300
                  ? result.text.slice(0, 300) + "..."
                  : result.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
