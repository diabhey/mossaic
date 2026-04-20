# Mossaic

Voice-first developer showcase for [Moss](https://moss.dev) semantic
search, with an OpenClaw admin surface on Slack.

**Live demo:** <https://mossaic-l1m5tx2ov-mossaic.vercel.app/>

A customer on the landing page clicks one button, talks to the voice
agent, and hears grounded answers retrieved from Moss in sub-10ms. An
employee in Slack runs the same Moss index through an OpenClaw
concierge — index docs, inspect jobs, run analytics — and anything
they ship lands in the voice agent's next turn without a redeploy.

## Architecture

Two trust surfaces, one shared Moss project. Subgraphs are grouped by
deploy target — each is where the code physically runs. Moss-owned
nodes are highlighted.

```mermaid
flowchart LR
    Customer(["Customer<br/>(browser)"])
    Employee(["Employee<br/>(Slack)"])

    subgraph Vercel["Vercel · web/"]
        direction TB
        Landing["Landing page<br/>voice widget · Alpha Slider"]
        TokenAPI["/api/connection-details<br/>token mint"]
        SearchAction["searchMoss<br/>server action"]
    end

    subgraph MossPlatform["Moss platform (managed)"]
        direction TB
        VoiceRT["Voice runtime<br/>WebRTC · STT · LLM · TTS"]
        VA["voice-agent/<br/>MossAgentSession<br/>(Python worker)"]
        MossIdx[("Moss index<br/>hybrid · sub-10ms")]
    end

    subgraph Droplet["DigitalOcean droplet · admin/"]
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

    Customer --> Landing
    Landing --> TokenAPI
    TokenAPI -->|"mint token"| VoiceRT
    Landing <-->|"WebRTC"| VoiceRT
    VoiceRT <--> VA
    Landing --> SearchAction
    SearchAction -->|"read"| MossIdx
    VA -->|"read · alpha=0.8"| MossIdx
    VA -->|"write per-session"| Neon

    Employee --> Slack
    Slack <-->|"Socket Mode"| OC
    MK -->|"read + write"| MossIdx
    NS -->|"read-only"| Neon

    classDef moss fill:#0f3d2e,color:#fff,stroke:#2bbc8a,stroke-width:2px
    class MossIdx,VoiceRT,VA moss
```

Knowledge flows admin → Moss → public with no redeploy: a doc indexed
by `moss-knowledge` in Slack is live on the next customer voice turn.
The boundary between public and admin is at the *capability* layer
(which SDK methods each surface may call), not the data layer. See
[`docs/system-design.md`](./docs/system-design.md) for per-turn
sequence diagrams and the full trust-boundary discussion.

## Project layout

```
mossaic/
├── web/                # Next.js 16 landing page + voice widget + Alpha Slider
├── voice-agent/        # Python MossAgentSession + always-retrieve Moss hook
├── admin/              # OpenClaw gateway config + extensions (Slack Socket Mode)
│   └── extensions/     #   moss-knowledge, neon-sql, rate-limiter, …
├── scripts/            # bootstrap.sh — self-contained admin deploy script
├── docs/               # deploy, slack-setup, system-design
└── .sops.yaml          # sops+age creation rules
```

## Deploy

Three surfaces, each ships independently. Full details in
[`docs/deploy.md`](./docs/deploy.md).

### web/ → Vercel

```bash
cd web && vercel --prod
```

Set `MOSS_PROJECT_ID`, `MOSS_PROJECT_KEY`, `MOSS_INDEX_NAME`,
`MOSS_VOICE_AGENT_ID` in the Vercel project env.

### voice-agent/ → Moss-managed infra

```bash
cd voice-agent
cp .env.example .env && $EDITOR .env   # fill the four MOSS_* values
uv tool install moss-agent-cli
moss-agent deploy
```

### admin/ → your own VM

One script handles everything from a bare Ubuntu/Debian host —
Node 22, sops/age, OpenClaw, extensions, systemd unit. Works with or
without argus.

**With argus** (automated provisioning):

1. Register mossaic in `~/.config/provision-do/openclaw-clients.json`
   (see [`docs/deploy.md`](./docs/deploy.md) § "Admin — with argus").
2. Run `argus`, pick `mossaic`, pick the Node package, let it
   provision.

**Without argus** (any Ubuntu/Debian host you already have):

```bash
# On your target host, as a user with passwordless sudo:
sudo mkdir -p /opt/openclaw && sudo chown "$USER:$USER" /opt/openclaw
git clone https://github.com/diabhey/mossaic.git /opt/openclaw/repo
cd /opt/openclaw/repo
./scripts/bootstrap.sh --age-key /path/to/age-key.txt
```

`scripts/bootstrap.sh` is idempotent and self-contained: installs
Node 22 if missing, decrypts `.env.enc`, installs the OpenClaw CLI +
extensions, installs a systemd unit. Re-run it after any `git pull`
to pick up changes.

## Documentation

- [`docs/deploy.md`](./docs/deploy.md) — full deploy reference (all
  three surfaces, argus and manual paths, sops walkthrough,
  troubleshooting).
- [`docs/slack-setup.md`](./docs/slack-setup.md) — Slack app manifest,
  scopes, and bot troubleshooting.
- [`docs/system-design.md`](./docs/system-design.md) — architecture,
  trust boundaries, component map.
- [`docs/maintenance.md`](./docs/maintenance.md) — post-deploy tuning,
  hardening (bind modes), concurrency knobs, moss-knowledge tuning.

## License

MIT
