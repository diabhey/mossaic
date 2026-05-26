import { SiteHeader } from "@/components/site-header";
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
        className="scroll-mt-8 flex flex-col items-center px-4 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12"
      >
        <div className="mb-10 max-w-3xl sm:mb-14">
          <h2 className="text-center font-serif text-3xl italic tracking-tight text-neutral-900 sm:text-4xl">
            Two surfaces. One Moss index.
          </h2>
          <ul className="mt-6 grid gap-3 text-sm leading-relaxed text-neutral-600 sm:mt-8 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-4 sm:text-base">
            <li>
              <span className="font-medium text-[#2d5016]">Voice flow.</span>{" "}
              The customer taps the orb. The web tier mints a LiveKit
              token, the browser opens a WebRTC room, the Python
              worker on the Moss platform joins and runs one Moss
              query per turn. The language model only speaks what
              Moss retrieves.
            </li>
            <li>
              <span className="font-medium text-[#a85f3a]">Admin flow.</span>{" "}
              An employee uploads a research artifact or asks the bot
              in a private Slack channel. OpenClaw routes the message
              to the concierge agent, which calls its{" "}
              <span className="font-mono text-[0.9em] text-neutral-700">
                moss-knowledge
              </span>{" "}
              plugin to read the file and write structured entries
              straight into the same index.
            </li>
            <li className="sm:col-span-2">
              <span className="font-medium text-neutral-900">
                Shared substrate.
              </span>{" "}
              Both flows meet at one Moss index. There is no
              ingestion pipeline, no content management system, no
              redeploy between them. A transcript uploaded at 14:02
              is answerable by voice at 14:03.
            </li>
          </ul>
        </div>
        <SystemDiagram />
      </section>
    </main>
  );
}
