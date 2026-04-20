# Mossaic

Voice-first developer showcase for Moss semantic search + OpenClaw admin.

## Architecture

Two trust surfaces sharing one Moss index:

- `web/` — Next.js 16 + LiveKit voice agent frontend. Public-facing. Read-only Moss access.
- `voice-agent/` — Python LiveKit agent backend. Runs the STT → Moss retrieval → LLM → TTS pipeline.
- `admin/` — OpenClaw gateway with Slack channel. Employee-facing. Full Moss read+write + Neon SQL.

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS 4, `@livekit/components-react`, pnpm
- **Voice pipeline:** LiveKit Agents (Python), Deepgram STT, OpenAI LLM, Cartesia TTS, Silero VAD
- **Search:** `@moss-dev/moss` (JS SDK) and `moss` (Python SDK) — same Moss project, one key
- **Admin:** OpenClaw with `moss-knowledge` extension, Slack channel (Socket Mode)
- **Database:** Neon Postgres (admin only)
- **Deployment:** Vercel for web/, Moss-managed infra (`moss-agent deploy`) for voice-agent/, host-level OpenClaw + systemd on an argus-provisioned VM for admin/. Admin runs as a single systemd unit with no container. `voice-agent/` ships a `Dockerfile` that Moss's remote builder consumes — you never host or run that container yourself. `lk agent deploy` (wrapped by `moss-agent deploy`) requires this Dockerfile locally as the build recipe.

## Conventions

- Use `pnpm` for JS dependencies (not npm/yarn)
- Use `uv` for Python dependencies (not pip)
- TypeScript strict mode in web/
- Python 3.12+, type hints, ruff for formatting
- Environment variables in `.env.local` (Next.js) or `.env` (Python/OpenClaw)
- Never commit `.env*` files (only `.env.example`)

## Key Dependencies

- `@moss-dev/moss` v1.0.0 — JS SDK for Moss semantic search
- `moss` — Python SDK (same API, used by voice-agent)
- `@livekit/components-react` — LiveKit voice UI components
- `livekit-agents` — Python agent framework
- `@anthropic-ai/sdk` — for text chat fallback (web/ only)
- OpenClaw — admin gateway (installed globally via npm on the droplet)
