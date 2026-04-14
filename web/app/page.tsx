"use client";

import { motion } from "motion/react";
import { VoiceWidget } from "@/components/voice-agent/voice-widget";
import { AlphaSlider } from "@/components/demos/alpha-slider";

const whyMoss = [
  {
    title: "Sub-10ms retrieval",
    body: "Queries run in-memory after loadIndex(). Typical hot-path: 1–10ms end to end.",
  },
  {
    title: "Hybrid, one index",
    body: "BM25 and dense vectors fused at query time via alpha. No second store, no re-indexing.",
  },
  {
    title: "Zero infra",
    body: "No Elasticsearch, no pgvector, no ANN tuning. One project ID, one key, one SDK call.",
  },
  {
    title: "Ergonomic SDKs",
    body: "Same surface in TypeScript and Python. Same index powers the web agent and OpenClaw.",
  },
];

const howItWorks = [
  {
    icon: "🎙",
    title: "Talk",
    body: "Ask a question by voice. LiveKit streams your audio to the agent in real time.",
  },
  {
    icon: "⚡",
    title: "Retrieve",
    body: "Moss finds the most relevant passages in under 10ms via hybrid BM25 + vector search.",
  },
  {
    icon: "💬",
    title: "Answer",
    body: "The LLM grounds its reply in retrieved passages and speaks it back. No hallucination.",
  },
];

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center gap-24 overflow-x-hidden px-4 py-20 sm:px-8">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_60%)]"
      />

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex max-w-3xl flex-col items-center text-center"
      >
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Powered by Moss — sub-10ms hybrid semantic search
        </span>
        <h1 className="text-balance text-5xl font-bold tracking-tight text-white sm:text-7xl">
          Talk to your{" "}
          <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-sky-400 bg-clip-text text-transparent">
            knowledge base
          </span>
          .
        </h1>
        <p className="mt-6 max-w-xl text-balance text-lg leading-relaxed text-neutral-400 sm:text-xl">
          A voice-first demo of{" "}
          <a
            href="https://moss.dev"
            className="text-emerald-400 underline-offset-4 hover:underline"
          >
            Moss
          </a>
          : BM25 + vector fused in a single index, queried in under 10
          milliseconds. Ask a question below and hear it answered.
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
        className="w-full max-w-xl"
      >
        <VoiceWidget />
      </motion.section>

      <section className="w-full max-w-4xl">
        <div className="mb-10 text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Why Moss
          </h2>
          <p className="mt-3 text-neutral-400">
            One index. Two scoring modes. No separate infra.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {whyMoss.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 backdrop-blur-sm transition-colors hover:border-emerald-500/40"
            >
              <h3 className="font-semibold text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {item.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="w-full max-w-4xl">
        <div className="mb-8">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Hybrid search playground
          </h2>
          <p className="mt-3 text-neutral-400">
            Slide from pure keyword (BM25) to pure semantic (vector) and watch
            Moss re-rank results in real time. The alpha parameter is the only
            thing that changes.
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6 sm:p-8">
          <AlphaSlider />
        </div>
      </section>

      <section className="w-full max-w-4xl text-center">
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          How it works
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {howItWorks.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 text-left"
            >
              <div className="mb-3 text-3xl">{step.icon}</div>
              <h3 className="font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                {step.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <footer className="mt-8 flex flex-col items-center gap-2 pb-8 text-sm text-neutral-600">
        <div>
          Built with{" "}
          <a
            href="https://moss.dev"
            className="text-emerald-500 hover:underline"
          >
            Moss
          </a>
          ,{" "}
          <a
            href="https://livekit.io"
            className="text-emerald-500 hover:underline"
          >
            LiveKit
          </a>{" "}
          &{" "}
          <a
            href="https://openclaw.ai"
            className="text-emerald-500 hover:underline"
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
