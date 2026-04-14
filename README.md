# Mossaic

Voice-first developer showcase for [Moss](https://moss.dev) semantic
search, with an OpenClaw admin surface on Slack.

A customer on the landing page clicks one button, talks to the voice
agent, and hears grounded answers retrieved from Moss in sub-10ms.
An employee in Slack runs the same Moss index through the OpenClaw
concierge — index docs, inspect jobs, run analytics — and anything
they ship lands in the voice agent's next turn without a redeploy.

## Launch

**If you're deploying this for the first time, go straight to
[`docs/RUNBOOK.md`](./docs/RUNBOOK.md).** Seven steps, ~60 minutes,
zero prior knowledge assumed. Everything else in this README is
background context.

## Architecture

```
Customer (web)   ──► Voice widget     ──► MossAgentSession ──► Moss index (read)
                                                              ▲
Employee (Slack) ──► OpenClaw gateway ──► moss-knowledge  ────┘ (read + write)
                                       └► neon-sql      ──► Neon Postgres
```

Two trust surfaces, one shared Moss project:

- **Public surface** — Next.js landing page with a Moss-managed
  voice agent (`moss-voice-agent-manager`) and a hybrid-search
  Alpha Slider. Token minting via `@moss-tools/voice-server`.
  Read-only Moss access.
- **Admin surface** — OpenClaw gateway on Slack (Socket Mode).
  Employees index documents, manage knowledge, run analytics through
  the `moss-knowledge` extension and `neon-sql` read-only plugin.
  The concierge LLM is pluggable (Claude, OpenAI, Gemini, Groq, or a
  local Ollama model — one env var: `ADMIN_LLM_MODEL`).

See [`docs/system-design.md`](./docs/system-design.md) for the full
architecture diagram and trust-boundary discussion.

## Project layout

```
mossaic/
├── web/                # Next.js 16 landing page + voice widget + Alpha Slider
├── voice-agent/        # Python MossAgentSession + always-retrieve Moss hook
├── admin/              # OpenClaw gateway config + extensions (Slack Socket Mode)
│   └── extensions/     #   moss-knowledge, neon-sql, rate-limiter, …
├── scripts/            # bootstrap.sh (argus-compatible deploy entrypoint)
├── docs/               # RUNBOOK, architecture, workflows, deploy, rationale
├── .sops.yaml          # sops+age creation rules (canonical mosaic pattern)
└── docker-compose.yml  # local dev + admin droplet compose file
```

## Documentation

**Start here, in order:**

1. [`docs/RUNBOOK.md`](./docs/RUNBOOK.md) — **the launch runbook.**
   Step-by-step from zero to live in ~60 minutes.
2. [`docs/deploy.md`](./docs/deploy.md) — deeper deploy reference.
   Argus vs manual paths, sops walkthrough, troubleshooting, alternatives.
3. [`docs/slack-setup.md`](./docs/slack-setup.md) — Slack app
   manifest + scope walkthrough + bot troubleshooting.

**Architecture + design:**

4. [`docs/system-design.md`](./docs/system-design.md) — components, trust
   boundaries, deploy notes, top-level Mermaid architecture diagram.
5. [`docs/workflows.md`](./docs/workflows.md) — five user workflows with
   Mermaid flowcharts (voice query, Alpha Slider, admin index, analytics,
   knowledge lifecycle).
6. [`docs/sequence-diagrams.md`](./docs/sequence-diagrams.md) — five
   detailed sequence traces with participants.

**Why Mossaic:**

7. [`docs/rationale.md`](./docs/rationale.md) — the persuasive argument
   for why this is the right Moss showcase. Read this first if you're a
   moss.dev decision-maker.
8. [`docs/one-pager.md`](./docs/one-pager.md) — short-form project brief.

## License

MIT
