import { SiteHeader, GitHubIcon } from "@/components/site-header";
import { SystemDiagram } from "@/components/architecture/system-diagram";
import { VoiceWidget } from "@/components/voice-agent/voice-widget";

export default function Home() {
  return (
    <main className="relative flex min-h-[100dvh] flex-col bg-[#fafaf8] text-neutral-900">
      {/* Background polish: faint warm grid, masked to center */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(45,80,22,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(45,80,22,0.05)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-[#2d5016]/30 to-transparent"
      />

      <SiteHeader />

      {/* Hero: voice orb (first viewport) */}
      <section className="flex min-h-[calc(100dvh-7rem)] flex-col items-center justify-center px-4">
        <VoiceWidget />
        <a
          href="#architecture"
          className="mt-12 text-[10px] font-medium uppercase tracking-[0.25em] text-neutral-400 transition-colors hover:text-[#2d5016]"
        >
          Architecture ↓
        </a>
      </section>

      {/* Architecture (scroll target) */}
      <section
        id="architecture"
        className="scroll-mt-8 flex flex-col items-center px-4 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16"
      >
        <div className="mb-10 w-full max-w-5xl sm:mb-14">
          <h2 className="text-center font-serif text-3xl italic tracking-tight text-neutral-900 sm:text-4xl">
            Two surfaces. One Moss index.
          </h2>

          <div className="mt-8 grid gap-8 sm:mt-10 sm:grid-cols-2 sm:gap-x-12">
            {/* Research teams */}
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#2d5016]">
                For research teams
              </span>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base">
                Anyone on the team asks aloud on the web. Researchers
                curate the same corpus from a private Slack channel
                where they already write up findings. A transcript
                dropped at 14:02 is answerable by voice at 14:03.
              </p>
              <p className="mt-3 text-[10px] uppercase tracking-[0.15em] text-neutral-500">
                Product Manager · Designer · Researcher · Customer
                Success · Executive
              </p>
            </div>

            {/* Developers */}
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#a85f3a]">
                For developers
              </span>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-base">
                A Next.js client, a Python voice agent on the
                Moss-managed runtime, and an OpenClaw gateway in
                Slack. Every retrieval and every write goes through
                a single Moss SDK. No ingestion pipeline, no content
                management system, no redeploy.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <a
                  href="https://github.com/diabhey/mossaic"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2d5016] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.15em] text-[#fafaf8] shadow-sm transition-colors hover:bg-[#1a3a0f]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  View on GitHub
                </a>
                <a
                  href="https://github.com/diabhey/mossaic/blob/main/docs/deploy.md"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-medium uppercase tracking-[0.15em] text-[#2d5016] transition-colors hover:text-[#1a3a0f]"
                >
                  Quick start →
                </a>
              </div>
            </div>
          </div>
        </div>
        <SystemDiagram />
      </section>
    </main>
  );
}
