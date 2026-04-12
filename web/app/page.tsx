"use client";

import { APP_CONFIG } from "@/app-config";
import { VoiceWidget } from "@/components/voice-agent/voice-widget";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          {APP_CONFIG.companyName}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-neutral-400">
          {APP_CONFIG.pageDescription}
        </p>
      </div>

      <VoiceWidget />

      {/* Alpha Slider demo — TODO */}
      <section className="mt-16 w-full max-w-3xl">
        <h2 className="text-2xl font-semibold">Hybrid Search Playground</h2>
        <p className="mt-2 text-neutral-400">
          Drag the slider between pure keyword (BM25) and pure semantic (vector)
          search. Watch results re-rank in real time.
        </p>
      </section>
    </main>
  );
}
