"use client";

import { APP_CONFIG } from "@/app-config";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          {APP_CONFIG.companyName}
        </h1>
        <p className="mt-4 max-w-xl text-lg text-neutral-400">
          {APP_CONFIG.pageDescription}
        </p>
      </div>

      {/* Voice agent widget — will be replaced with LiveKit room component */}
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900 p-8">
        <div className="text-sm font-medium text-neutral-500">
          Mossaic Agent &middot; Live
        </div>
        <p className="text-neutral-400">Try asking: &quot;What is Moss?&quot;</p>
        <button
          className="rounded-full px-6 py-3 font-medium text-white transition-colors"
          style={{ backgroundColor: APP_CONFIG.accent }}
        >
          {APP_CONFIG.startButtonText}
        </button>
      </div>

      {/* Alpha Slider demo — TODO */}
      <section className="mt-16 w-full max-w-3xl">
        <h2 className="text-2xl font-semibold">Hybrid Search Playground</h2>
        <p className="mt-2 text-neutral-400">
          Drag the slider between pure keyword (BM25) and pure semantic (vector)
          search. Watch results re-rank in real time.
        </p>
        {/* AlphaSlider component goes here */}
      </section>
    </main>
  );
}
