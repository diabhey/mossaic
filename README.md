# Mossaic

Voice-first developer showcase for [Moss](https://moss.dev) semantic
search, paired with an OpenClaw-powered enterprise backend for the
employees who curate the knowledge.

The public surface is a landing page where a customer clicks one
button, talks to a voice agent, and hears answers grounded in Moss in
sub-10ms. The employee surface is an OpenClaw powered Slack bot in a private Slack Channel, supported by a full enterprise backend - Moss read+write(openclaw plugin) plus Neon SQL(tool) - running as a host-level systemd unit on an provisioned cloud VM.

**Live demo:** <https://mossaic-l1m5tx2ov-mossaic.vercel.app/>

## Live-update, no redeploy

Employees curate the Moss index through OpenClaw in Slack - adding,
editing, removing knowledge - and those changes are live on the voice
agent's next turn. Nothing ships in the software sense: no worker
rebuild, no agent redeploy, no CI. Employees are updating **data**,
not releasing code. The boundary between public and employee surfaces
is at the *capability* layer (which SDK methods each may call), not
the data layer - they share one Moss project.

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

- **`V1–V7`** - voice turn. Serial within the turn. Steps `V1–V5` are
  the one-time connection setup; `V5–V7` repeat on every utterance.
- **`S1–S2`** - hybrid-search demo. Runs in parallel with the voice
  flow (both originate from the same landing page but are
  independent round-trips).
- **`A1–A4`** - admin. Independent of the public flows entirely.
  `A3` writes to the same Moss index that `V6` / `S2` read -
  changes land with no redeploy.

### Per-turn sequence

Flowchart shows topology; this sequence shows the turn-by-turn timing
- including which steps fan out in parallel:

```mermaid
sequenceDiagram
    actor C as Customer
    participant L as Landing (web/)
    participant T as /api/connection-details
    participant VR as Moss Voice runtime
    participant VA as voice-agent worker
    participant MI as Moss index

    C->>L: 1. open page
    L->>T: 2. request token
    T->>VR: 3. mint LiveKit token
    T-->>L: 4. token
    L->>VR: 5. WebRTC connect
    VR->>VA: 6. dispatch session

    loop per voice turn
        C->>VR: 7. speech (audio)
        VR->>VA: 8. transcript (STT)

        par retrieval and search run independently
            VA->>MI: 9a. retrieve (alpha=0.8)
            MI-->>VA: 9b. grounded docs (<10ms)
        and hybrid-search demo (if user is typing)
            L->>MI: query (alpha=0.5)
            MI-->>L: results
        end

        VA->>VA: 10. LLM generate
        VA->>VR: 11. TTS audio
        VR-->>C: 12. agent speech
    end
```

See [`docs/system-design.md`](./docs/system-design.md) for the full
trust-boundary discussion and component map.

## Project layout

```
mossaic/
├── web/                # Next.js 16 landing page + voice widget + hybrid-search demo (Vercel)
├── voice-agent/        # Python LiveKit worker - agent.py, Dockerfile, deploy.sh wrapper (Moss-managed)
├── admin/              # OpenClaw gateway - host-level systemd unit on an argus VM
│   ├── agents/         #   concierge agent
│   ├── extensions/     #   moss-knowledge, neon-sql, rate-limiter, opik-openclaw
│   ├── openclaw.config.json
│   └── slack-app-manifest.yml
├── scripts/            # bootstrap.sh, mossaic-admin.service, seed-neon.{sh,sql}
├── docs/               # deploy, slack-setup, system-design, maintenance, diagrams/
├── .sops.yaml          # sops+age creation rules (age recipient for sealed env)
└── .env.enc            # sops-encrypted admin secrets (decrypted on the VM by bootstrap.sh)
```

## Deploy

Three surfaces, each ships independently:

- `web/` → Vercel
- `voice-agent/` → Moss-managed infra (`./deploy.sh deploy`)
- `admin/` → your own VM (argus-automated or manual `scripts/bootstrap.sh`)

Full walkthrough - env vars, sops/age workflow, per-surface
troubleshooting - lives in [`docs/deploy.md`](./docs/deploy.md).

## Documentation

- [`docs/deploy.md`](./docs/deploy.md) - full deploy reference (all
  three surfaces, argus and manual paths, sops walkthrough,
  troubleshooting).
- [`docs/slack-setup.md`](./docs/slack-setup.md) - Slack app manifest,
  scopes, and bot troubleshooting.
- [`docs/system-design.md`](./docs/system-design.md) - architecture,
  trust boundaries, component map.
- [`docs/maintenance.md`](./docs/maintenance.md) - post-deploy tuning,
  hardening (bind modes), concurrency knobs, moss-knowledge tuning.

## License

MIT
