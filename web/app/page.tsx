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

      {/* Header */}
      <header className="flex-none px-6 py-5 sm:px-8 sm:py-6">
        <div className="flex items-start justify-between gap-4">
          {/* Brand */}
          <div className="flex flex-col">
            <a
              href="https://github.com/diabhey/mossaic"
              target="_blank"
              rel="noreferrer"
              className="font-serif text-2xl italic tracking-tight text-neutral-900 transition-colors hover:text-[#2d5016] sm:text-3xl"
            >
              Mossaic
            </a>
            <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.25em] text-neutral-500 sm:text-[10px]">
              Powered by{" "}
              <a
                href="https://moss.dev/"
                target="_blank"
                rel="noreferrer"
                className="text-[#2d5016] transition-colors hover:text-[#1a3a0f]"
              >
                Moss
              </a>
            </span>
          </div>

          {/* Credits */}
          <div className="flex items-center gap-2 text-[11px] text-neutral-500">
            <a
              href="https://diabhey.com"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#2d5016]"
            >
              diabhey
            </a>
            <span
              className="text-[#2d5016]"
              aria-label="in collaboration with"
            >
              ×
            </span>
            <a
              href="https://builderscollective.io/"
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#2d5016]"
            >
              Builders Collective
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-4">
        <VoiceWidget />
      </section>
    </main>
  );
}
