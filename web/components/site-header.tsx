import Link from "next/link";

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      className={className}
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export { GitHubIcon };

export function SiteHeader() {
  return (
    <header className="flex-none px-6 py-5 sm:px-8 sm:py-6">
      <div className="flex items-start justify-between gap-4">
        {/* Brand */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="font-serif text-2xl italic tracking-tight text-neutral-900 transition-colors hover:text-[#2d5016] sm:text-3xl"
            >
              Mossaic
            </Link>
            <a
              href="https://github.com/diabhey/mossaic"
              target="_blank"
              rel="noreferrer"
              aria-label="View on GitHub"
              className="text-neutral-500 transition-colors hover:text-neutral-900"
            >
              <GitHubIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </a>
          </div>
        </div>

        {/* Credits */}
        <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1 text-[11px] text-neutral-500">
          <a
            href="https://www.youtube.com/@jasonkoo_dev"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 transition-colors hover:text-[#2d5016]"
          >
            <YouTubeIcon className="h-3 w-3 text-[#c4302b]" />
            Jason Koo
          </a>
          <span className="text-[#2d5016]" aria-label="in collaboration with">
            ×
          </span>
          <a
            href="https://diabhey.com"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[#2d5016]"
          >
            diabhey
          </a>
          <span className="text-[#2d5016]" aria-label="in collaboration with">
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
