# System Design

## Overview

**Mossaic** is a voice-first reference application built on [Moss](https://moss.dev), the sub-10ms hybrid semantic search engine. It exists to let a developer *hear* how fast Moss is: land on a page, click one button, start talking, and get grounded answers streamed back through a voice agent. Moss is the knowledge substrate for every surface in this repo — the LLM only speaks what Moss retrieves.

Mossaic has two trust surfaces that share a single Moss index:

- A **public surface** (`web/` + `voice-agent/`) that *reads* from Moss through the voice pipeline and an Alpha Slider playground.
- An **admin surface** (`admin/`) that *reads and writes* to Moss through an OpenClaw gateway on Slack.

Knowledge flows from admin → Moss → public with no redeploy. One index, two audiences, one latency budget.

## Architecture

```mermaid
flowchart LR
    subgraph Public["Public surface (read-only)"]
        Customer(["Customer"])
        Web["web/<br/>Next.js 16<br/>@moss-tools/voice-server<br/>Alpha Slider"]
        VA["voice-agent/<br/>MossAgentSession<br/>always-retrieve pipeline"]
    end

    subgraph MossPlatform["Moss managed platform"]
        MossIndex[("Moss index<br/>hybrid BM25 + vector<br/>sub-10ms")]
        MossRuntime["Voice runtime<br/>WebRTC + STT + LLM + TTS<br/>platform-resolved"]
    end

    subgraph Admin["Admin surface (read+write)"]
        Employee(["Employee"])
        Slack["Slack channel<br/>(Socket Mode)"]
        OC["admin/<br/>OpenClaw gateway<br/>concierge agent"]
    end

    subgraph External["External services"]
        Anth["Anthropic<br/>(admin LLM)"]
        Neon[("Neon Postgres")]
        Redis[("Redis<br/>sessions + rate limit")]
    end

    Customer -->|"voice + click"| Web
    Web -->|"mint token"| MossRuntime
    Web -->|"WebRTC"| MossRuntime
    MossRuntime <-->|"audio tracks"| VA
    Web -->|"server action<br/>(alpha slider)"| MossIndex
    VA -->|"query (always)"| MossIndex

    Employee --> Slack
    Slack <-->|"Socket Mode"| OC
    OC -->|"moss-knowledge"| MossIndex
    OC -->|"neon-sql"| Neon
    OC -->|"sessions"| Redis
    OC -->|"LLM"| Anth

    classDef moss fill:#0f3d2e,color:#fff,stroke:#2bbc8a,stroke-width:2px
    class MossIndex moss
    class MossRuntime moss
```

## Components

| Surface | Tech | Responsibility |
|---|---|---|
| `web/` | Next.js 16, React 19, Tailwind 4, `@livekit/components-react`, `@moss-dev/moss`, `@moss-tools/voice-server` | Landing page, voice widget, chat transcript, Alpha Slider playground, Moss-managed token-mint API route, Moss server action. Read-only Moss access. |
| `voice-agent/` | Python 3.12, `moss-voice-agent-manager`, `moss` | Runs on the Moss voice runtime via `MossAgentSession` (drop-in for LiveKit `AgentSession`). STT/LLM/TTS are resolved from the Moss platform at boot. Intercepts every user turn via `on_user_turn_completed`, queries Moss unconditionally, injects top-k as a system message, lets the LLM answer. Publishes per-turn Moss latency to the browser over the data channel. |
| `admin/` | OpenClaw, Slack Socket Mode, Anthropic Claude, `moss-knowledge` extension | Employee-facing concierge agent. Indexes documents, inspects jobs, runs analytics, monitors health. Full Moss read+write + Neon SQL. |
| Moss platform | `@moss-dev/moss` v1.0.0 / `moss` Python SDK, `moss-voice-agent-manager`, `@moss-tools/voice-server` | Single Moss project hosts both the hybrid index (BM25 + vector, tunable `alpha`) and the voice runtime (WebRTC + STT + LLM + TTS). One project ID, one key, no separate LiveKit/STT/LLM/TTS credentials. |
| Neon Postgres | Serverless Postgres | Admin-only analytics store (queries, usage, feedback). Exposed through the `neon-sql` OpenClaw plugin. |
| Redis | `redis-session-adapter`, `rate-limiter` | Distributed session state and per-user rate limits for the admin gateway. |

## Trust boundaries

The two-surface split is load-bearing.

- **Public surface** holds Moss credentials that can only `loadIndex` and `query`. The server action in `web/app/actions.ts` and the `MossClient` in `voice-agent/agent.py` never call `add_docs`, `index`, or any write endpoint. Browser code never sees the Moss key at all — both the voice agent's Moss client and the `searchMoss` server action run on infrastructure the customer does not touch. Voice session tokens are minted per-session in `web/app/api/connection-details/route.ts` via `@moss-tools/voice-server`; the Moss project key stays on the server.
- **Admin surface** holds the same Moss project credentials but uses them with write tools (`moss_add_docs`, `moss_index`) plus Neon SQL access. It is only reachable through a Slack workspace allowlist enforced in `admin/openclaw.config.json5`. There is no HTTP surface exposed to the internet.

Both surfaces point at the **same `MOSS_PROJECT_ID` and `MOSS_INDEX_NAME`**. The boundary is not at the data layer — it is at the *capability* layer. That is deliberate: it models how real teams run Moss in production, and it means a document indexed by an employee in Slack is queryable by a customer on the landing page within the next voice turn.

## Data flow

A customer lands on `web/` and clicks *Start conversation*. The page hits the `/api/connection-details` route, which calls `@moss-tools/voice-server` to mint a short-lived participant token against the Moss platform and returns the platform WebSocket URL. The browser opens a WebRTC room on the Moss voice runtime and starts publishing microphone audio. The Python agent in `voice-agent/` is already sitting in the Moss worker pool — `MossAgentSession` fetched its STT/LLM/TTS config from the platform at boot, so the same binary would work with any supported provider without a redeploy. The platform dispatches it into the room. As the customer speaks, the platform-resolved STT streams partial transcripts to the agent. When the turn detector agrees the turn is complete, `on_user_turn_completed` fires. The agent takes the finalized user text, runs `MossClient.query(index, text, alpha=0.8, top_k=5)`, and — because Moss returns in under ten milliseconds — has the top documents in hand before the LLM has even been called. It injects those documents as a system message into the chat context, publishes the per-turn Moss latency to the browser over the data channel (so the live sparkline updates in front of the customer), then lets the normal LLM turn proceed. The LLM response streams into TTS and the platform pushes the audio frames to the browser. The customer hears a grounded answer with no perceptible delay.

Meanwhile, in a Slack channel, an employee pastes a new PDF. The OpenClaw gateway routes the message to the concierge agent, which calls `moss_add_docs` through the `moss-knowledge` extension. The extension chunks the doc, embeds it, and writes it back to the same Moss index the voice agent is querying. On the next customer turn, that content is already live. No deploy, no cache bust, no handoff.

The Alpha Slider is the same story in miniature: the browser drags a slider, a debounced server action calls Moss with a new `alpha`, and the playground shows the re-ranked results. One index, one key, one re-rank.

## Scaling and deploy

- **`web/`** deploys to **Vercel**. It is a standard Next.js 16 app with a server action and one API route. No background workers. The Moss server action and the token-mint route are idempotent and stateless, so the web tier scales horizontally with zero config. Vercel's free tier is enough for the showcase and Moss covers any upgrades; Cloudflare Workers via OpenNext was evaluated and deferred because `@moss-dev/moss-core` ships napi-rs native bindings with no WASI variant (see [`docs/deploy.md`](./deploy.md) for the diagnosis — revisit if the SDK lands a pure-JS build).
- **`voice-agent/`** deploys to the **Moss platform** via `moss-agent deploy`. `MossAgentSession` registers with the platform at boot, fetches its provider config, and picks up jobs as rooms are created. Horizontal scaling is handled by the platform — no Fly machines, no LiveKit Cloud account, no worker pool to babysit. Moss is queried per turn, so Moss throughput is the effective ceiling, which in practice is far above the voice concurrency ceiling.
- **`admin/`** runs under **Docker Compose** alongside Redis for local dev, and can be lifted directly onto any single VM in production. It uses Slack Socket Mode so there is no inbound port — the gateway dials out. Neon Postgres is managed, Redis is the only stateful dependency to babysit.
- **Moss** is managed cloud. One project covers the hybrid index AND the voice runtime — `MOSS_PROJECT_ID` + `MOSS_PROJECT_KEY` + `MOSS_VOICE_AGENT_ID` are the only credentials any surface needs. The trust boundary between public and admin is the set of SDK methods each surface is allowed to call, not a separate set of keys.

The deploy story is intentionally boring. Moss does the hard part, and the rest of the system is thin glue that can be scaled independently.
