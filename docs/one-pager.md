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

```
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
| Voice agent frontend | LiveKit Components React, BarVisualizer, SSE |
| Voice agent backend | Python, LiveKit Agents, Deepgram STT, OpenAI LLM, Cartesia TTS, Silero VAD |
| Semantic search | @moss-dev/moss v1.0.0 (JS + Python SDKs, same project) |
| Admin gateway | OpenClaw, Slack channel (Socket Mode) |
| Admin extensions | moss-knowledge, neon-sql, redis-session, rate-limiter, health-reporter, opik |
| Database | Neon Postgres (admin analytics + user data) |
| Session state | Redis (rate limits, sessions, caching) |
| Deployment | Docker Compose (dev), Vercel (web), Fly (voice-agent) |

## What's built (mossaic repo)

- `web/` — Next.js landing page with LiveKit voice widget, connection
  hook, chat transcript, API route for token minting
- `voice-agent/` — Python LiveKit agent with Moss retrieval in the
  pipeline, function tool for knowledge search
- `admin/` — OpenClaw config for Slack, concierge agent with SOUL.md,
  moss-knowledge plugin config

## What's reusable from mosaic repo (~85%)

The original mosaic repo has production-grade backend infrastructure
built for running OpenClaw + Moss at scale. Almost all of it transfers
directly to mossaic:

- **extensions/moss-knowledge/** — OpenClaw plugin with 7 Moss tools,
  auto-indexing, chunking, timing instrumentation. Copy as-is.
- **extensions/redis-session-adapter/** — Distributed sessions via
  Redis + Redlock. Copy as-is.
- **extensions/rate-limiter/** — Per-user rate limiting via Redis
  atomic counters. Copy as-is.
- **extensions/health-reporter/** — Gateway heartbeat + health
  aggregation. Copy as-is.
- **extensions/neon-sql/** — Read-only Neon Postgres queries. Copy,
  adapt schema.
- **extensions/opik-openclaw/** — Distributed tracing. Copy as-is.
- **services/sandbox-runtime/** — Docker socket proxy with security
  policy enforcement. Copy, adapt network names.
- **deploy/** — bootstrap.sh (VM provisioner), docker-compose.yml
  (gateway + Redis), openclaw.json (config template). Adapt for Slack
  instead of Telegram.
- **scripts/setup-dev.sh** — Dev environment bootstrap. Adapt paths.
- **moss-dev/** — Benchmarking CLI for Moss SDK evaluation. Copy as-is.
- **agents/concierge/** — Workspace structure (SOUL.md, IDENTITY.md,
  knowledge/). Adapt content for Mossaic domain.

**Not reusable (~15%):** Telegram webhook-router, Telegram-specific
analytics plugin, Telegram channel config. Replaced by web frontend
and Slack channel.

## Developer experience for someone trying Moss

1. Land on mossaic website
2. Click "Start Conversation," talk to the voice agent
3. Agent answers using Moss retrieval — sub-10ms, grounded, cited
4. Play with the Alpha Slider — drag between BM25 and vector, watch
   results re-rank live
5. Think "I want this for my product"
6. Clone the mossaic repo, fill in 5 env vars, `pnpm dev`

## What's next

- Alpha Slider hybrid search playground component
- Copy production extensions from mosaic into mossaic/admin
- Deploy web/ to Vercel, voice-agent/ to Fly
- Create Slack app and connect the admin surface
- Seed a demo Moss index with compelling content
- "Upload your own docs" flow on the landing page

## Credentials needed to run

```
MOSS_PROJECT_ID     — from moss.dev dashboard
MOSS_PROJECT_KEY    — from moss.dev dashboard
MOSS_INDEX_NAME     — your choice
LIVEKIT_API_KEY     — from LiveKit Cloud
LIVEKIT_API_SECRET  — from LiveKit Cloud
LIVEKIT_URL         — from LiveKit Cloud
OPENAI_API_KEY      — for the voice agent LLM
DEEPGRAM_API_KEY    — for STT
CARTESIA_API_KEY    — for TTS
ANTHROPIC_API_KEY   — for admin agent (OpenClaw)
SLACK_APP_TOKEN     — for admin Slack bot
SLACK_BOT_TOKEN     — for admin Slack bot
```
