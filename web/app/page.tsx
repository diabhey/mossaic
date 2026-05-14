"use client";

import { VoiceWidget } from "@/components/voice-agent/voice-widget";
import { AlphaSlider } from "@/components/demos/alpha-slider";

export default function Home() {
  return (
    <main className="relative overflow-x-hidden bg-neutral-950 text-white">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(217,70,239,0.08),transparent_60%)]"
      />

      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 py-6">
        <span className="text-sm font-medium tracking-wide text-white/80">
          Mossaic
        </span>
      </header>

      <section className="flex min-h-screen flex-col items-center justify-center px-4">
        <VoiceWidget />
      </section>

      <section className="mx-auto w-full max-w-4xl px-4 pb-32">
        <div className="mb-8">
          <h2 className="text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Search the research
          </h2>
          <p className="mt-3 text-sm text-neutral-400 sm:text-base">
            The same Moss index that grounds the voice agent, queried directly
            from the browser. Interview transcripts, survey results, persona
            docs, and CS snapshots all live here. Hybrid retrieval at a fixed
            default (alpha=0.5), balanced BM25 and vector.
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8">
          <AlphaSlider />
        </div>
      </section>

      <footer className="flex flex-col items-center gap-2 pb-10 text-xs text-neutral-600">
        <div>
          Built with{" "}
          <a
            href="https://moss.dev"
            className="text-fuchsia-400 hover:underline"
          >
            Moss
          </a>
          ,{" "}
          <a
            href="https://livekit.io"
            className="text-fuchsia-400 hover:underline"
          >
            LiveKit
          </a>{" "}
          &{" "}
          <a
            href="https://openclaw.ai"
            className="text-fuchsia-400 hover:underline"
          >
            OpenClaw
          </a>
        </div>
        <div className="text-neutral-700">
          Mossaic — a moss.dev developer showcase
        </div>
      </footer>
    </main>
  );
}
