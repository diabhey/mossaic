"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { searchMoss, type SearchResult } from "@/app/actions";

const DEBOUNCE_MS = 160;

export function AlphaSlider() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const [clientMs, setClientMs] = useState<number | null>(null);
  const [serverMs, setServerMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runSearch = useCallback((q: string) => {
    if (!q.trim()) {
      setResults([]);
      setClientMs(null);
      setServerMs(null);
      return;
    }
    const start = performance.now();
    startTransition(async () => {
      try {
        const res = await searchMoss(q, { topK: 10 });
        setClientMs(Math.round(performance.now() - start));
        setServerMs(res.timeTakenInMs ?? null);
        setResults(res.results);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed");
        setResults([]);
      }
    });
  }, []);

  const scheduleSearch = useCallback(
    (q: string) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => runSearch(q), DEBOUNCE_MS);
    },
    [runSearch]
  );

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    runSearch(query);
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setQuery(next);
    scheduleSearch(next);
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={handleQueryChange}
          placeholder="Ask the research — e.g. 'did users complain about scanning receipts?'"
          className="flex-1 rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-2.5 text-white placeholder-neutral-600 outline-none transition-colors focus:border-fuchsia-500/70 focus:ring-2 focus:ring-fuchsia-500/20"
        />
        <button
          type="submit"
          disabled={isPending || !query.trim()}
          className="rounded-lg bg-fuchsia-500 px-5 py-2.5 text-sm font-medium text-neutral-950 transition-colors hover:bg-fuchsia-400 disabled:opacity-40"
        >
          {isPending ? "Searching" : "Search"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      {(clientMs !== null || serverMs !== null) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-500">
          <span>
            {results.length} results
          </span>
          {serverMs !== null && (
            <span>
              Moss query{" "}
              <span
                className={`font-mono ${
                  serverMs < 10 ? "text-fuchsia-400" : "text-neutral-300"
                }`}
              >
                {serverMs}ms
              </span>
              {serverMs < 10 && (
                <span className="ml-1 text-fuchsia-500">sub-10ms</span>
              )}
            </span>
          )}
          {clientMs !== null && (
            <span>
              round-trip{" "}
              <span className="font-mono text-neutral-400">{clientMs}ms</span>
            </span>
          )}
        </div>
      )}

      {results.length > 0 && (
        <div className="flex flex-col gap-3">
          {results.map((result, i) => (
            <div
              key={result.id}
              className="group rounded-lg border border-neutral-800 bg-neutral-900/60 p-4 transition-colors hover:border-neutral-700"
            >
              <div className="mb-2 flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-neutral-500">
                  #{i + 1}
                  {result.metadata?.title && (
                    <span className="ml-2 text-neutral-400">
                      {result.metadata.title}
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-2">
                  <div className="h-1 w-24 overflow-hidden rounded-full bg-neutral-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-400 to-pink-400 transition-all duration-300"
                      style={{
                        width: `${Math.min(100, Math.max(0, result.score * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="font-mono text-xs text-neutral-500 tabular-nums">
                    {result.score.toFixed(3)}
                  </span>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-neutral-300">
                {result.text.length > 320
                  ? result.text.slice(0, 320) + "…"
                  : result.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
