# voice-agent

Primary deployment path for the Mossaic voice agent. Python LiveKit
worker that runs on Moss-managed infrastructure via the
`moss_voice_agent_manager` wrapper.

A secondary path lives at [`../voice-agent-livekit/`](../voice-agent-livekit/),
which uses raw LiveKit Agents and lets you pick your own
Speech-to-Text, Large Language Model, and Text-to-Speech providers.
Pick that one when you want explicit control over the audio stack.
Pick this one for the platform-managed footprint the showcase has
used to date.

## What this is

A Python worker built on `livekit-agents` and `moss_voice_agent_manager`.
Every user turn:

1. The `on_user_turn_completed` hook runs a Moss query with
   `top_k=5`, `alpha=0.8`, and a metadata filter that suppresses the
   142 short survey-response rows (only honored when `load_index`
   succeeded at boot; silently ignored on cloud-query fallback).
2. The top excerpts are injected as a system message immediately
   before the Large Language Model response, grounding the reply in
   real user research.
3. Per-turn telemetry is published on the LiveKit data channel
   (`mossaic_stats`: `query`, `moss_ms`, `hits`) and a `turns` row
   is appended to the Neon `voice_sessions` table for later
   review.

The conversation persona is a research-recall assistant for the Outlay
corpus. See `agent.py` for the full system prompt.

## Local run

```bash
cp .env.example .env       # fill in every key
uv sync
uv run python agent.py dev
```

The worker registers against the Moss platform and waits for a room.
Open the web client (`../web/`) in dev mode and it will dispatch.

## Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `MOSS_PROJECT_ID` | yes | Moss project the index lives in |
| `MOSS_PROJECT_KEY` | yes | Moss API key, read access is enough |
| `MOSS_INDEX_NAME` | yes | Index to query each turn (currently `outlay-research`) |
| `MOSS_VOICE_AGENT_ID` | yes | Identifier the Moss platform uses to route worker registrations |
| `MOSS_PLATFORM_API_URL` | no | Override the platform URL, defaults to production |
| `DATABASE_URL` | no | Neon Postgres connection string. Omit to skip session logging |

The Moss platform credentials cover both index access and the managed
voice runtime. No LiveKit, Deepgram, OpenAI, or Cartesia keys are
needed here: `moss_voice_agent_manager` resolves Speech-to-Text,
Large Language Model, and Text-to-Speech from the platform.

## Deploy

```bash
./deploy.sh deploy
```

`deploy.sh` is a thin wrapper that sources `.env` into the environment
and execs `moss-agent "$@"`. It exists because the Moss CLI does not
auto-load `voice-agent/.env`. Subcommands accepted by the wrapper match
`moss-agent` exactly: `deploy`, `logs`, `status`, `restart`, and so on.

`moss-agent deploy` wraps `lk agent deploy`, which:

1. Reads the local `Dockerfile` as the build recipe
2. Ships code only, not environment variables
3. Builds the image on LiveKit Cloud and rolls the worker

After the first deploy, push secrets separately:

```bash
lk agent update-secrets \
  --id CA_<your-agent-id> \
  --secrets-file .env \
  --ignore-empty-secrets
```

The Moss platform reads `MOSS_PROJECT_ID` / `MOSS_PROJECT_KEY` /
`MOSS_VOICE_AGENT_ID` from the LiveKit secret store at worker boot.
`MOSS_PLATFORM_API_URL` is also read at boot when overridden.
Everything else (`MOSS_INDEX_NAME`, `DATABASE_URL`) is consumed by
`agent.py` directly via `python-dotenv`.

`update-secrets` triggers an automatic worker restart, so a code-free
secret rotation does not need a follow-up `deploy`.

## Filesystem

```
voice-agent/
  agent.py          # entrypoint, retrieval hook, Neon logging
  deploy.sh         # sources .env and execs moss-agent
  Dockerfile        # LiveKit Cloud build recipe
  pyproject.toml    # uv project definition
  requirements.txt  # what moss-agent deploy actually installs
  uv.lock           # uv lockfile, do not edit manually
```

`requirements.txt` is the source of truth for the deployed image
because `lk agent deploy` reads it. Keep it in sync with `uv.lock`
when adding a dependency: `uv sync && uv export --no-emit-project --no-hashes > requirements.txt`.

## Observability

- `[moss] LOAD_OK / LOAD_FAIL` at boot. Load failures fall back to
  cloud queries and drop the metadata filter silently.
- `[moss] HIT / MISS / ERROR` per turn with `top_score`, latency, and
  the user query.
- `[neon] POOL_OK / POOL_SKIP / POOL_FAIL` at boot. `[neon] TURN_OK`
  per turn. `[neon] END_OK` on shutdown.
- The data-channel `mossaic_stats` payload is what the web client
  renders for live latency readout.

For platform-side logs, use `moss-agent logs` or `lk agent logs --id CA_<id>`.

## How this relates to the rest of Mossaic

- The `web/` Next.js client mints a token against the Moss platform
  and joins the same room. The voice orb users tap connects here.
- The `admin/` OpenClaw gateway writes into the same Moss index this
  worker queries. New documents indexed in Slack are visible to the
  next user turn, no redeploy.
- The corpus that backs `MOSS_INDEX_NAME` lives at `../corpus/` and is
  re-imported with `npm run import` from that directory.
