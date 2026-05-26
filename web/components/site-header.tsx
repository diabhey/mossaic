import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="flex-none px-6 py-5 sm:px-8 sm:py-6">
      <div className="flex items-start justify-between gap-4">
        {/* Brand */}
        <div className="flex flex-col">
          <Link
            href="/"
            className="font-serif text-2xl italic tracking-tight text-neutral-900 transition-colors hover:text-[#2d5016] sm:text-3xl"
          >
            Mossaic
          </Link>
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

      <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.25em] text-neutral-500 sm:text-[10px]">
        Powered by{" "}
        <a
          href="https://moss.dev/"
          target="_blank"
          rel="noreferrer"
          className="text-[#2d5016] transition-colors hover:text-[#1a3a0f]"
        >
          Moss
        </a>
      </div>
    </header>
  );
}
