# Mossaic

Voice-first developer experience for [Moss](https://moss.dev) semantic search, powered by [OpenClaw](https://openclaw.ai) for enterprise knowledge management.

## Architecture

Two surfaces, one shared Moss project:

```
Customer (web) ──► Voice Widget ──► MossAgentSession ──► Moss (read) + Moss voice runtime
                                                                    ▲
Employee (Slack) ──► OpenClaw Admin Agent ──► Moss (read+write) + Neon + Claude
```

- **Public surface** — Next.js landing page with a Moss-managed voice agent (`moss-voice-agent-manager`) and hybrid-search Alpha Slider. Token minting via `@moss-tools/voice-server`. Read-only Moss access.
- **Admin surface** — OpenClaw gateway on Slack (Socket Mode). Employees index documents, manage knowledge, run analytics through the `moss-knowledge` extension and `neon-sql` read-only plugin. The concierge agent is LLM-pluggable (Claude, OpenAI, Gemini, Groq, or a local Ollama model — one env var).

## Project Structure

```
mossaic/
├── web/              # Next.js landing page + voice widget + Alpha Slider
├── voice-agent/      # Python MossAgentSession with always-retrieve Moss hook
├── admin/            # OpenClaw gateway config + extensions for Slack
├── docs/             # Architecture, workflows, rationale, diagrams
└── docker-compose.yml
```

## Quick Start

### Prerequisites

- Node.js 22+ / pnpm 9+
- Python 3.12+ / uv
- A Moss project (`MOSS_PROJECT_ID` + `MOSS_PROJECT_KEY`) and a voice
  agent configured on the Moss platform (`MOSS_VOICE_AGENT_ID`)
- An Anthropic API key (admin concierge)
- A Slack app with Socket Mode (admin surface — see
  [`docs/slack-setup.md`](./docs/slack-setup.md))

### 1. Voice Agent Frontend (web/)

```bash
cd web
cp .env.example .env.local
# Fill in: MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_VOICE_AGENT_ID
pnpm install
pnpm dev
```

### 2. Voice Agent Backend (voice-agent/)

```bash
cd voice-agent
cp .env.example .env.local
# Fill in: MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID
uv sync
uv run python agent.py dev
```

Provider config (STT/LLM/TTS) lives on the Moss platform dashboard — no
LiveKit, Deepgram, OpenAI, or Cartesia keys needed.

### 3. Admin Agent (admin/)

```bash
cd admin
cp .env.example .env
# Fill in: SLACK_APP_TOKEN, SLACK_BOT_TOKEN, SLACK_KNOWLEDGE_CHANNEL_ID,
#          MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME,
#          ADMIN_LLM_MODEL + the matching provider API key,
#          DATABASE_URL, REDIS_URL
pnpm -C extensions/moss-knowledge install
openclaw --config openclaw.config.json5
```

See [`docs/slack-setup.md`](./docs/slack-setup.md) for the one-click
Slack app manifest + step-by-step install.

## Environment Variables

See `.env.example` at the repo root for the full list.

## Documentation

- [`docs/system-design.md`](./docs/system-design.md) — architecture, components, trust boundaries, deploy notes
- [`docs/workflows.md`](./docs/workflows.md) — the five core user flows with Mermaid diagrams
- [`docs/sequence-diagrams.md`](./docs/sequence-diagrams.md) — detailed sequence traces per workflow
- [`docs/rationale.md`](./docs/rationale.md) — why Mossaic is the right showcase for Moss
- [`docs/slack-setup.md`](./docs/slack-setup.md) — Slack app manifest + setup walkthrough
- [`docs/one-pager.md`](./docs/one-pager.md) — project brief
- [`docs/SUMMARY.md`](./docs/SUMMARY.md) — running log of what shipped and what's still on you

## Deployment

Three surfaces, three targets. See [`docs/deploy.md`](./docs/deploy.md)
for the full walkthrough — both **with argus** (automated DO droplet
provisioning for the admin surface) and **without argus** (manual
`docker compose` on any Linux host), plus the Cloudflare Workers
(OpenNext) flow for `web/` and the `moss-agent deploy` flow for
`voice-agent/`.

Quick orientation:

- **`web/`** → Cloudflare Workers via
  [`@opennextjs/cloudflare`](https://www.npmjs.com/package/@opennextjs/cloudflare)
  (mirroring `diabhey.com`'s pattern). **Currently blocked** by a
  `@moss-dev/moss-core` native-binding issue — `docs/deploy.md` has the
  full diagnosis and the `fetch()`-based workaround. No
  LiveKit/Deepgram/OpenAI keys needed; `@moss-tools/voice-server`
  handles token minting against the Moss platform and is pure JS, so
  the voice widget half of web/ is Worker-safe today.
- **`voice-agent/`** → Moss platform (`uv run moss-agent deploy`
  from `voice-agent/`). STT/LLM/TTS providers are resolved from the
  Moss platform dashboard, no per-provider keys required.
- **`admin/`** → Docker Compose on a VM. With argus: pick `mossaic`
  in the wizard, argus provisions a droplet and runs
  `scripts/bootstrap.sh`. Without argus: SSH in, clone the repo,
  populate `.env`, run `docker compose up -d admin redis`. Full
  walkthrough (including the sops-encrypted env path) in
  [`docs/deploy.md`](./docs/deploy.md).

## License

MIT
