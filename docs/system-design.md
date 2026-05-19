# System Design

## Overview

**Mossaic** is a voice-first reference application built on [Moss](https://moss.dev), the sub-10ms hybrid semantic search engine. It exists to let a developer *hear* how fast Moss is: land on a page, click one button, start talking, and get grounded answers streamed back through a voice agent. Moss is the knowledge substrate for every surface in this repo - the language model only speaks what Moss retrieves.

The corpus is `outlay-research`, a fictional but coherent business
spend management dataset: 55 user interviews, a 142-respondent
onboarding survey, four persona documents, an enterprise customer
success snapshot, two quarterly research reports, and an affinity
map. See [`../corpus/README.md`](../corpus/README.md) for the full
schema and the eight hero queries the index is designed to answer.

Mossaic has two trust surfaces that share a single Moss index:

- A **public surface** (`web/` + `voice-agent/` or `voice-agent-livekit/`)
  that *reads* from Moss through the voice pipeline and an Alpha
  Slider playground.
- An **admin surface** (`admin/`) that *reads and writes* to Moss
  through an OpenClaw gateway on Slack.

Knowledge flows from admin to Moss to public with no redeploy. One index, two audiences, one latency budget.

### Two voice-agent paths

There are two interchangeable voice-agent implementations. They
return the same data, log to the same Neon table, and emit the same
data-channel payload to the web client. Only the worker wrapper and
deployment target differ.

| Path | Wrapper | Speech-to-Text / Language Model / Text-to-Speech | Deploy target |
|------|---------|----------------|---------------|
| `voice-agent/` (primary) | `MossAgentSession` | Resolved by the Moss platform at boot | `moss-agent deploy` to Moss-managed infrastructure |
| `voice-agent-livekit/` (secondary) | `AgentSession` | Explicit provider plugins (Deepgram, OpenAI, Cartesia) | `lk agent deploy` to LiveKit Cloud |

Pick the primary path for the platform-managed footprint the showcase
has used to date. Pick the secondary when you want explicit control
over the audio stack or a reference implementation for the Moss +
LiveKit integration document. Both should not be deployed against the
same web frontend simultaneously.

## Architecture

Two trust surfaces, one shared Moss project. Subgraphs are grouped by
deploy target - each is where the code physically runs. Moss-owned
nodes are highlighted.

```mermaid
flowchart LR
    Customer(["Customer<br/>(browser)"])
    Employee(["Employee<br/>(Slack)"])

    subgraph Vercel["Vercel · web/"]
        direction TB
        Landing["Landing page<br/>voice widget · hybrid-search demo"]
        TokenAPI["/api/connection-details<br/>token mint"]
        SearchAction["searchMoss<br/>server action"]
    end

    subgraph MossPlatform["Moss platform (managed)"]
        direction TB
        VoiceRT["Voice runtime<br/>WebRTC · STT · LLM · TTS"]
        VA["voice-agent/<br/>MossAgentSession<br/>(Python worker)"]
        MossIdx[("Moss index<br/>hybrid · sub-10ms")]
    end

    subgraph Droplet["argus-provisioned VM · admin/"]
        direction TB
        OC["OpenClaw gateway<br/>systemd · Socket Mode"]
        subgraph Plugins["extensions/"]
            direction LR
            RL["rate-limiter"]
            MK["moss-knowledge"]
            NS["neon-sql"]
        end
        OC --> RL
        OC --> MK
        OC --> NS
    end

    Slack(["Slack workspace"])
    Neon[("Neon Postgres<br/>voice_sessions")]

    Customer -->|"V1 · open"| Landing
    Landing -->|"V2 · request token"| TokenAPI
    TokenAPI -->|"V3 · mint"| VoiceRT
    Landing <-->|"V4 · WebRTC (audio)"| VoiceRT
    VoiceRT <-->|"V5 · dispatch + turns"| VA
    VA -->|"V6 · retrieve · alpha=0.8"| MossIdx
    VA -->|"V7 · log session"| Neon

    Landing -->|"S1 · query (parallel)"| SearchAction
    SearchAction -->|"S2 · read · alpha=0.5"| MossIdx

    Employee -->|"A1 · message"| Slack
    Slack <-->|"A2 · Socket Mode"| OC
    MK -->|"A3 · read + write"| MossIdx
    NS -->|"A4 · read-only SQL"| Neon

    classDef moss fill:#0f3d2e,color:#fff,stroke:#2bbc8a,stroke-width:2px
    class MossIdx,VoiceRT,VA moss
```

**Reading the arrows.** Three independent flows share the same Moss
index, numbered per flow rather than across the whole graph:

- **`V1-V7`** - voice turn. Serial within the turn. Steps `V1-V5` are
  the one-time connection setup; `V5-V7` repeat on every utterance.
- **`S1-S2`** - hybrid-search demo. Runs in parallel with the voice
  flow (both originate from the same landing page but are
  independent round-trips).
- **`A1-A4`** - admin. Independent of the public flows entirely.
  `A3` writes to the same Moss index that `V6` / `S2` read -
  changes land with no redeploy.

## Components

| Surface | Tech | Responsibility |
|---|---|---|
| `web/` | Next.js 16, React 19, Tailwind 4, `@livekit/components-react`, `@moss-dev/moss`, `@moss-tools/voice-server` | Landing page, voice widget, chat transcript, Alpha Slider playground, Moss-managed token-mint API route, Moss server action. Read-only Moss access. |
| `voice-agent/` (primary) | Python 3.12, `moss-voice-agent-manager`, `moss`, `asyncpg` | Runs on the Moss voice runtime via `MossAgentSession` (drop-in for LiveKit `AgentSession`). Speech-to-Text / Language Model / Text-to-Speech are resolved from the Moss platform at boot. Intercepts every user turn via `on_user_turn_completed`, queries Moss with a metadata filter suppressing survey-row noise, injects top-k as a system message, lets the language model answer. Publishes per-turn Moss latency to the browser over the data channel. Writes one row per session to Neon `voice_sessions` (room, started_at, turn_count, turns, ended_at) for analytics. |
| `voice-agent-livekit/` (secondary) | Python 3.12, `livekit-agents`, `moss`, `asyncpg`, explicit provider plugins | Same retrieval and logging behavior as the primary, with the raw LiveKit `AgentSession` and explicit Speech-to-Text (Deepgram), Language Model (OpenAI), and Text-to-Speech (Cartesia) plugin strings. Deploys via `lk agent deploy` to LiveKit Cloud. Useful when you want explicit control over the audio stack or a reference for the Moss + LiveKit integration document. |
| `admin/` | OpenClaw, Slack Socket Mode, pluggable LLM (`ADMIN_LLM_MODEL`, default `openai/gpt-4o-mini`) | Employee-facing concierge agent. Full Moss read+write + Neon read. Loads three in-repo plugins from `admin/extensions/`: **`moss-knowledge`** (index/query/add-docs tools against the shared Moss index), **`neon-sql`** (read-only SQL against Neon), **`rate-limiter`** (per-user throttle via an in-process sliding window). `opik-openclaw` is present in the repo but disabled until OPIK creds land. |
| Moss platform | `@moss-dev/moss` v1.0.0 / `moss` Python SDK, `moss-voice-agent-manager`, `@moss-tools/voice-server` | Single Moss project hosts both the hybrid index (BM25 + vector, tunable `alpha`) and the voice runtime (WebRTC + STT + LLM + TTS). One project ID, one key, no separate LiveKit/STT/LLM/TTS credentials. |
| Neon Postgres | Serverless Postgres | Analytics store. Written by `voice-agent/` (one row per voice session via `asyncpg`) and read by `admin/` through the `neon-sql` OpenClaw plugin. The admin connection string is scoped to a read-only role. |

## Trust boundaries

The two-surface split is load-bearing.

- **Public surface** holds Moss credentials that can only `loadIndex` and `query`. The server action in `web/app/actions.ts` and the `MossClient` in `voice-agent/agent.py` never call `add_docs`, `index`, or any write endpoint. Browser code never sees the Moss key at all - both the voice agent's Moss client and the `searchMoss` server action run on infrastructure the customer does not touch. Voice session tokens are minted per-session in `web/app/api/connection-details/route.ts` via `@moss-tools/voice-server`; the Moss project key stays on the server.
- **Admin surface** holds the same Moss project credentials but uses them with write tools (`moss_add_docs`, `moss_index`) plus Neon SQL access. It is only reachable through a Slack workspace allowlist enforced in `admin/openclaw.config.json`. There is no HTTP surface exposed to the internet.

Both surfaces point at the **same `MOSS_PROJECT_ID` and `MOSS_INDEX_NAME`**. The boundary is not at the data layer - it is at the *capability* layer. That is deliberate: it models how real teams run Moss in production, and it means a document indexed by an employee in Slack is queryable by a customer on the landing page within the next voice turn.

## Data flow

### Customer voice turn

```mermaid
sequenceDiagram
    autonumber
    participant Browser
    participant Web as web/<br/>(Vercel)
    participant MossVoice as Moss voice runtime<br/>(WebRTC + STT/LLM/TTS)
    participant Agent as voice-agent/<br/>(Python worker)
    participant MossIdx as Moss index
    participant Neon

    Browser->>Web: POST /api/connection-details
    Web->>MossVoice: @moss-tools/voice-server mint token
    MossVoice-->>Web: ws_url + participant token
    Web-->>Browser: ws_url + token
    Browser->>MossVoice: WebRTC room join + mic audio
    MossVoice->>Agent: dispatch into room (worker already registered)
    Browser->>MossVoice: speech
    MossVoice->>Agent: STT partials → on_user_turn_completed
    Agent->>MossIdx: query(alpha=0.8, top_k=5)
    MossIdx-->>Agent: top-k docs (sub-10ms)
    Agent->>Browser: data-channel: Moss latency (live sparkline)
    Agent->>MossVoice: LLM turn with docs injected as system msg
    MossVoice-->>Browser: TTS audio stream
    Agent->>Neon: append turn to voice_sessions.turns (JSONB)
    Note over Agent,Neon: on room disconnect,<br/>agent finalizes ended_at
```

A customer lands on `web/` and clicks *Start conversation*. The page
hits `/api/connection-details`, which calls `@moss-tools/voice-server`
to mint a short-lived participant token and returns the platform
WebSocket URL. The browser opens a WebRTC room on the Moss voice
runtime. The Python worker in `voice-agent/` is already registered -
`MossAgentSession` fetched STT/LLM/TTS config from the platform at
boot - and Moss dispatches it into the room. When the turn detector
fires, `on_user_turn_completed` runs `MossClient.query(…)` and
injects the top-k as a system message before the LLM turn proceeds.
Because Moss returns in sub-10ms, retrieval completes before the LLM
has even been called. Per-turn latency is published to the browser
via the data channel so the live sparkline updates in front of the
customer. Each turn is also appended to a `voice_sessions` row in
Neon (JSONB), finalized on room disconnect.

### Employee Slack turn

```mermaid
sequenceDiagram
    autonumber
    participant Slack
    participant OC as admin/<br/>OpenClaw gateway
    participant RL as rate-limiter<br/>(in-process)
    participant Agent as concierge agent
    participant MK as moss-knowledge<br/>plugin
    participant NS as neon-sql<br/>plugin
    participant MossIdx as Moss index
    participant Neon

    Slack->>OC: Socket Mode: @Mossaic message
    OC->>RL: check quota (per-user sliding window)
    RL-->>OC: allow / cooldown
    OC->>Agent: dispatch turn (per channel,peer session)
    Agent->>MK: moss_index / moss_add_docs / moss_query
    MK->>MossIdx: read or write
    MossIdx-->>MK: results / ack
    Agent->>NS: neon_sql(SELECT …)
    NS->>Neon: read-only SQL (2s statement timeout)
    Neon-->>NS: rows
    NS-->>Agent: JSON rows
    Agent-->>OC: formatted reply
    OC-->>Slack: post to thread
    Note over MossIdx: writes land in the same index<br/>the voice agent queries - no redeploy
```

Meanwhile, in a Slack channel, an employee posts `@Mossaic` with a
query or attaches a new PDF. OpenClaw routes the message to the
concierge agent after the rate-limiter clears it. The agent calls
one or more tools: `moss_add_docs` to index, `moss_query` to
retrieve, or `neon_sql` for read-only analytics against the same
Neon `voice_sessions` table the voice-agent writes. Writes land in
the same Moss index the voice agent is querying, so an indexed
document is live on the next customer turn. No deploy, no cache
bust.

The Alpha Slider on `web/` is the same shape in miniature: a
debounced server action calls Moss with a new `alpha`, and the
playground shows re-ranked results. One index, one key, one re-rank.

### Voice-agent deploy

```mermaid
sequenceDiagram
    autonumber
    participant Dev as Developer
    participant MA as moss-agent CLI
    participant MP as Moss platform API
    participant LK as lk CLI
    participant Builder as Moss remote builder
    participant Runtime as LiveKit agent runtime

    Dev->>MA: moss-agent deploy
    MA->>MP: fetch deployment credentials (project/voice-agent ID)
    MP-->>MA: livekit_url + api_key + api_secret + agent_id
    MA->>MA: write temp livekit.toml
    MA->>LK: lk agent deploy --silent --yes
    LK->>Builder: upload Dockerfile + context
    Builder->>Builder: docker build (uv sync, COPY, …)
    Builder-->>LK: image digest
    LK->>Runtime: deploy image → register worker
    Runtime-->>LK: ok
    LK-->>MA: ok
    MA-->>Dev: ✓ Deployment successful

    Note over Dev,Runtime: Secrets are a separate step.<br/>moss-agent deploy ships code only -<br/>run lk agent update-secrets to push .env<br/>to the runtime secret store.
```

`moss-agent deploy` is a thin wrapper: it fetches LiveKit credentials
from the Moss platform, writes a temporary `livekit.toml`, and
invokes `lk agent deploy`. `lk` ships the local `Dockerfile` +
context to Moss's remote builder, which builds the image, registers
it as a worker, and brings it live. Crucially, **runtime env vars
are a separate concern** - they live in LiveKit's secret store and
must be pushed via `lk agent update-secrets`, not through `.env` or
`moss-agent deploy`. See [`deploy.md`](./deploy.md) for the
command.

## Scaling and deploy

- **`web/`** deploys to **Vercel**. It is a standard Next.js 16 app with a server action and one API route. No background workers. The Moss server action and the token-mint route are idempotent and stateless, so the web tier scales horizontally with zero config. Vercel's free tier is enough for the showcase and Moss covers any upgrades; Cloudflare Workers via OpenNext was evaluated and deferred because `@moss-dev/moss-core` ships napi-rs native bindings with no WASI variant (see [`docs/deploy.md`](./deploy.md) for the diagnosis - revisit if the SDK lands a pure-JS build).
- **`voice-agent/`** deploys to the **Moss platform** via `moss-agent deploy`. `MossAgentSession` registers with the platform at boot, fetches its provider config, and picks up jobs as rooms are created. Horizontal scaling is handled by the platform - no Fly machines, no LiveKit Cloud account, no worker pool to babysit. Moss is queried per turn, so Moss throughput is the effective ceiling, which in practice is far above the voice concurrency ceiling.
- **`admin/`** runs on an **argus-provisioned VM** as a host-level `mossaic-admin.service` systemd unit. No containers, no sidecars - rate-limit counters live in-process and Neon/Moss are the only external stateful dependencies. Slack Socket Mode means no inbound port is exposed; the gateway dials out. Argus-provisioned or manually deployed via `scripts/bootstrap.sh` - see [`docs/deploy.md`](./deploy.md). Neon Postgres is managed externally.
- **Moss** is managed cloud. One project covers the hybrid index AND the voice runtime - `MOSS_PROJECT_ID` + `MOSS_PROJECT_KEY` + `MOSS_VOICE_AGENT_ID` are the only credentials any surface needs. The trust boundary between public and admin is the set of SDK methods each surface is allowed to call, not a separate set of keys.

The deploy story is intentionally boring. Moss does the hard part, and the rest of the system is thin glue that can be scaled independently.
