# Mossaic: One-Pager

## What it is

Mossaic is a voice-first demo application that showcases two products
working together: **Moss** (sub-10ms semantic search) on the public
surface, and **OpenClaw** (AI agent orchestration) on the admin surface.
A customer talks to the voice agent on the website and gets instant
answers grounded in Moss retrieval. An employee manages the knowledge
base through OpenClaw on Slack — indexing documents, monitoring quality,
running analytics. One shared Moss index connects both surfaces.

## Who it's for

Developers evaluating Moss for RAG. Enterprise teams who want to see
what a production Moss + OpenClaw deployment looks like. The Moss team,
who benefit from a polished reference implementation.

## Architecture

```bash
CUSTOMER (browser)                         EMPLOYEE (Slack)
     │                                          │
     ▼                                          ▼
Landing Page ─► Voice Widget              OpenClaw Gateway
  (Next.js)     (LiveKit)                 (Slack channel)
     │               │                         │
     │          Voice Agent                     │
     │      (Deepgram → Moss →             Full tool access:
     │       OpenAI → Cartesia)            moss_index, neon_sql,
     │               │                    web_fetch, read_pdf
     │               │                         │
     └───────────────┼─────────────────────────┘
                     │
                     ▼
              ┌─────────────┐
              │    Moss     │  ← single shared index
              │   (cloud)   │
              └─────────────┘
```

Two trust boundaries. The public surface is a lightweight agent
(~500 lines TypeScript + ~100 lines Python) that can only read from
Moss and stream LLM responses. The admin surface is a full OpenClaw
gateway with every tool available — but only reachable by employees
in a private Slack workspace.

## Tech stack

| Surface | Stack |
|---------|-------|
| Landing page | Next.js 16, React 19, Tailwind 4 |
| Voice agent frontend | `@livekit/components-react`, `@moss-tools/voice-server` (token mint) |
| Voice agent backend | Python, `moss-voice-agent-manager` (Moss-managed LiveKit runtime — STT/LLM/TTS resolved from the Moss platform) |
| Semantic search | `@moss-dev/moss` v1.0.0 (JS) / `moss` (Python) — same project, same key |
| Admin gateway | OpenClaw (`openclaw@2026.4.14`), Slack channel (Socket Mode) |
| Admin extensions | moss-knowledge, neon-sql, redis-session, rate-limiter, health-reporter, opik, analytics |
| Database | Neon Postgres (admin analytics + user data) |
| Session state | Redis (rate limits, sessions, caching) |
| Deployment | Docker Compose (dev), Vercel (web), Moss platform (`moss-agent deploy` for voice-agent), Docker Compose on a VM via argus (admin) |

## What's built (mossaic repo)

- `web/` — Next.js landing page with voice widget, chat transcript,
  Alpha Slider playground, Moss server action, Moss voice token-mint
  API route via `@moss-tools/voice-server`
- `voice-agent/` — Python `MossAgentSession` (drop-in for LiveKit
  `AgentSession`) with always-retrieve Moss pipeline; platform-resolved
  STT/LLM/TTS; per-turn Moss latency published to the browser over the
  data channel
- `admin/` — OpenClaw config for Slack Socket Mode, concierge agent
  with SOUL.md, full moss-knowledge plugin (7 tools, auto-index hook,
  always-retrieve hook, TimingTrace observability, 6 CLI subcommands)

## Developer experience for someone trying Moss

1. Land on mossaic website
2. Click "Start Conversation," talk to the voice agent
3. Agent answers using Moss retrieval — sub-10ms, grounded, cited
4. Play with the Alpha Slider — drag between BM25 and vector, watch
   results re-rank live
5. Think "I want this for my product"
6. Clone the mossaic repo, fill in 5 env vars, `pnpm dev`

## Roadmap

- **Ship it** — follow [`RUNBOOK.md`](./RUNBOOK.md), target April 15
- **"Upload your own docs" flow** — let visitors drop a PDF and re-seed the index from the landing page
- **Custom LLM** — wire `ADMIN_LLM_MODEL` through to a local Ollama endpoint for private deployments
- **Hosted playground** — click-to-fork on the landing page, pre-populated with the user's Moss project ID

## Credentials needed to run

```
MOSS_PROJECT_ID              — from moss.dev dashboard
MOSS_PROJECT_KEY             — from moss.dev dashboard
MOSS_INDEX_NAME              — your choice
MOSS_VOICE_AGENT_ID          — from Moss platform voice-agent settings
OPENAI_API_KEY               — for admin concierge (swap provider via ADMIN_LLM_MODEL)
DATABASE_URL                 — Neon Postgres (admin analytics, read-only role)
REDIS_URL                    — redis://redis:6379 for compose, override for prod
SLACK_APP_TOKEN              — xapp-... for Socket Mode (admin only)
SLACK_BOT_TOKEN              — xoxb-... for the Slack bot (admin only)
SLACK_KNOWLEDGE_CHANNEL_ID   — allowlisted channel ID for the admin gateway
```

Four Moss variables cover the entire public surface (index + voice
runtime) — no LiveKit, Deepgram, OpenAI, or Cartesia keys needed.
