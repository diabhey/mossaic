"use client";

import { motion } from "motion/react";

/**
 * Two-surface architecture diagram. Voice / read on the left, Slack /
 * write on the right, meeting at the shared Moss index in the centre.
 * Animated travelling dots show flow direction.
 */
export function SystemDiagram() {
  return (
    <div className="relative w-full max-w-5xl">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <SurfaceColumn
          side="left"
          label="Public surface"
          flowLabel="Voice · read-only"
          accent="#2d5016"
          actor={{ title: "Customer", subtitle: "browser" }}
          steps={[
            { id: "v1", title: "web/", subtitle: "Next.js on Vercel", note: "mints LiveKit token" },
            { id: "v2", title: "voice-agent/", subtitle: "Python worker on Moss platform", note: "joins WebRTC room, runs the retrieval hook" },
          ]}
          terminalLabel="retrieves · alpha 0.8"
        />

        <SurfaceColumn
          side="right"
          label="Admin surface"
          flowLabel="Slack · read + write"
          accent="#a85f3a"
          actor={{ title: "Employee", subtitle: "Slack channel" }}
          steps={[
            { id: "a1", title: "admin/", subtitle: "OpenClaw gateway on a VM", note: "Socket Mode, no inbound ports" },
            { id: "a2", title: "moss-knowledge", subtitle: "OpenClaw plugin", note: "reads files, indexes structured or chunked" },
          ]}
          terminalLabel="reads + writes"
        />
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <MossIndexCard />
        <NeonCard />
      </div>
    </div>
  );
}

function SurfaceColumn({
  side,
  label,
  flowLabel,
  accent,
  actor,
  steps,
  terminalLabel,
}: {
  side: "left" | "right";
  label: string;
  flowLabel: string;
  accent: string;
  actor: { title: string; subtitle: string };
  steps: { id: string; title: string; subtitle: string; note: string }[];
  terminalLabel: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SurfaceHeader label={label} flowLabel={flowLabel} accent={accent} />

      <Card>
        <span
          className="text-[9px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: accent }}
        >
          {side === "left" ? "asks aloud" : "uploads or talks to the bot"}
        </span>
        <p className="mt-1.5 font-serif text-lg italic text-neutral-900">{actor.title}</p>
        <p className="text-xs text-neutral-500">{actor.subtitle}</p>
      </Card>

      <FlowConnector accent={accent} />

      {steps.map((step) => (
        <div key={step.id} className="flex flex-col gap-4">
          <Card>
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              {step.title}
            </span>
            <p className="mt-1 text-sm font-medium text-neutral-900">{step.subtitle}</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">{step.note}</p>
          </Card>
          <FlowConnector accent={accent} />
        </div>
      ))}

      <p className="text-center text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">
        <span style={{ color: accent }}>↓</span> {terminalLabel}
      </p>
    </div>
  );
}

function SurfaceHeader({
  label,
  flowLabel,
  accent,
}: {
  label: string;
  flowLabel: string;
  accent: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[#d0d0c8] pb-3">
      <h3 className="font-serif text-lg italic text-neutral-900 sm:text-xl">{label}</h3>
      <span
        className="text-[10px] font-medium uppercase tracking-[0.2em]"
        style={{ color: accent }}
      >
        {flowLabel}
      </span>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[#d0d0c8] bg-white/70 px-4 py-3 shadow-sm backdrop-blur-sm">
      {children}
    </div>
  );
}

function FlowConnector({ accent }: { accent: string }) {
  return (
    <div
      className="relative mx-auto h-12 w-px overflow-hidden"
      style={{ background: `${accent}33` }}
      aria-hidden
    >
      <motion.div
        className="absolute inset-x-[-2px] h-2 rounded-full"
        style={{ background: accent }}
        animate={{ top: ["-8px", "calc(100% + 0px)"] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function MossIndexCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative w-full max-w-xl"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 scale-110 rounded-2xl bg-[radial-gradient(ellipse_at_center,rgba(45,80,22,0.18),transparent_70%)] blur-2xl" />

      <div className="rounded-2xl border border-[#2d5016]/40 bg-gradient-to-br from-[#2d5016]/10 via-[#4a7c2c]/8 to-transparent px-6 py-6 shadow-md backdrop-blur-sm sm:px-8 sm:py-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#2d5016]/70">
              Moss index
            </span>
            <p className="mt-1 font-serif text-2xl italic text-neutral-900">outlay-research</p>
            <p className="mt-2 text-xs leading-relaxed text-neutral-600">
              Hybrid retrieval, sub-10ms warm queries. The boundary
              between the public and admin surfaces sits here, at the
              capability layer (read vs read+write), not at the data
              layer.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <PulseDot />
            <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
              207 docs
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function NeonCard() {
  return (
    <div className="relative w-full max-w-xl">
      <div className="rounded-xl border border-neutral-300 bg-white/60 px-5 py-3 backdrop-blur-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
              Neon Postgres
            </span>
            <p className="mt-0.5 font-serif text-base italic text-neutral-900">
              voice_sessions
            </p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              Voice agent appends one row per turn.{" "}
              <span className="text-[#a85f3a]/80">Admin reads</span>{" "}
              via the <span className="font-mono">neon-sql</span>{" "}
              plugin (read-only, 2-second timeout).
            </p>
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
        </div>
      </div>
    </div>
  );
}

function PulseDot() {
  return (
    <div className="relative flex h-3 w-3 items-center justify-center">
      <motion.span
        className="absolute inset-0 rounded-full bg-[#2d5016]/40"
        animate={{ scale: [1, 2, 1], opacity: [0.6, 0, 0.6] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
      />
      <span className="relative h-2 w-2 rounded-full bg-[#2d5016]" />
    </div>
  );
}

