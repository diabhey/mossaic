"use client";

import { APP_CONFIG } from "@/app-config";
import { VoiceWidget } from "@/components/voice-agent/voice-widget";
import { AlphaSlider } from "@/components/demos/alpha-slider";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center gap-16 px-4 py-16 sm:px-8">
      {/* Hero */}
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
          {APP_CONFIG.companyName}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-neutral-400">
          {APP_CONFIG.pageDescription}
        </p>
      </div>

      {/* Voice Agent */}
      <VoiceWidget />

      {/* Alpha Slider Playground */}
      <section className="w-full max-w-3xl">
        <h2 className="text-2xl font-semibold">Hybrid Search Playground</h2>
        <p className="mt-2 mb-6 text-neutral-400">
          Drag the slider between pure keyword (BM25) and pure semantic (vector)
          search. Watch results re-rank in real time.
        </p>
        <AlphaSlider />
      </section>

      {/* How it works */}
      <section className="w-full max-w-3xl text-center">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="mb-3 text-3xl">🎙</div>
            <h3 className="font-semibold">Talk</h3>
            <p className="mt-2 text-sm text-neutral-400">
              Ask a question by voice. LiveKit streams your audio to the agent
              in real time.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="mb-3 text-3xl">⚡</div>
            <h3 className="font-semibold">Retrieve</h3>
            <p className="mt-2 text-sm text-neutral-400">
              Moss finds the most relevant passages in under 10ms using hybrid
              BM25 + vector search.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-6">
            <div className="mb-3 text-3xl">💬</div>
            <h3 className="font-semibold">Answer</h3>
            <p className="mt-2 text-sm text-neutral-400">
              The LLM grounds its answer in retrieved content and speaks it
              back. No hallucination.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-8 text-sm text-neutral-600">
        Built with{" "}
        <a href="https://moss.dev" className="text-emerald-500 hover:underline">
          Moss
        </a>{" "}
        +{" "}
        <a href="https://openclaw.ai" className="text-emerald-500 hover:underline">
          OpenClaw
        </a>
      </footer>
    </main>
  );
}
