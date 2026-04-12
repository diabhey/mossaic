# Mossaic

Voice-first developer experience for [Moss](https://moss.dev) semantic search, powered by [OpenClaw](https://openclaw.ai) for enterprise knowledge management.

## Architecture

Two surfaces, one shared Moss index:

```
Customer (web) ──► Voice/Chat Widget ──► Lightweight Agent ──► Moss (read) + Claude
                                                                    ▲
Employee (Slack) ──► OpenClaw Admin Agent ──► Moss (read+write) + Neon + Claude
```

- **Public surface** — Next.js landing page with a LiveKit voice agent and text chat. Queries Moss read-only via `@moss-dev/moss`. ~500 lines of glue code.
- **Admin surface** — OpenClaw gateway on Slack. Employees index documents, manage knowledge, run analytics. Full tool access: `moss_index`, `neon_sql`, `web_fetch`, `exec`.

## Project Structure

```
mossaic/
├── web/              # Next.js landing page + voice agent frontend
├── voice-agent/      # Python voice agent (LiveKit + Moss RAG pipeline)
├── admin/            # OpenClaw gateway config for Slack
├── docs/             # Architecture and brainstorm docs
└── docker-compose.yml
```

## Quick Start

### Prerequisites

- Node.js 22+ / pnpm 9+
- Python 3.12+ / uv
- A Moss project (`MOSS_PROJECT_ID` + `MOSS_PROJECT_KEY`)
- A LiveKit Cloud account or self-hosted LiveKit server
- An Anthropic API key

### 1. Voice Agent Frontend (web/)

```bash
cd web
cp .env.example .env.local
# Fill in: LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL
pnpm install
pnpm dev
```

### 2. Voice Agent Backend (voice-agent/)

```bash
cd voice-agent
cp .env.example .env.local
# Fill in: MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME,
#          OPENAI_API_KEY, DEEPGRAM_API_KEY, CARTESIA_API_KEY
uv sync
python agent.py dev
```

### 3. Admin Agent (admin/)

```bash
# Requires OpenClaw installed: npm i -g @openclaw/cli
cd admin
cp .env.example .env
# Fill in: SLACK_APP_TOKEN, SLACK_BOT_TOKEN, MOSS_PROJECT_ID, MOSS_PROJECT_KEY,
#          ANTHROPIC_API_KEY
openclaw
```

## Environment Variables

See `.env.example` at the repo root for the full list.

## License

MIT
