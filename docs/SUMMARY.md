# Overnight Work Summary

Three parallel agents finished the Mossaic surfaces. All scopes were
non-overlapping (web / backend / docs+infra), and a verification pass
afterwards fixed two cross-cutting issues the docs agent flagged.

Mossaic is the voice-first reference app for **[Moss](https://moss.dev)**.
Every surface, doc, and diagram has been written with Moss as the hero.

---

## Where to start

If you only read one thing: **[`docs/rationale.md`](./rationale.md)** — the
persuasive argument for why this is the best showcase for Moss. Written
for a moss.dev decision-maker.

Then the three diagrams:

1. **[`docs/system-design.md`](./system-design.md)** — architecture, components,
   trust boundaries, deploy notes. Contains the top-level Mermaid diagram.
2. **[`docs/workflows.md`](./workflows.md)** — five user workflows with
   flowcharts (voice query, alpha slider, admin index, admin analytics,
   knowledge lifecycle).
3. **[`docs/sequence-diagrams.md`](./sequence-diagrams.md)** — five
   `sequenceDiagram` blocks covering happy paths end-to-end.

---

## What shipped tonight

### Public surface — `web/`
- **Landing page** rewritten around Moss hero messaging ("sub-10ms hybrid
  semantic search", "BM25 + vector, one index"). Added a "Why Moss" section,
  gradient headline, radial backdrop, and staggered `motion/react` fade-ups.
- **Voice widget** — prominent mic CTA with glow halo, suggested prompts,
  live pulse status label, upsized BarVisualizer, error banner surfacing
  connection failures.
- **Chat transcript** — fixed a compile bug (`useVoiceAssistant` has no
  `userTranscriptions`). Now uses `agentTranscriptions` for the agent and
  `useTranscriptions()` + `useLocalParticipant()` for the user, filtered by
  identity. Cleaner bubble styling.
- **Alpha slider** — 160ms debounced re-ranks, shows server-reported
  `timeTakenInMs` with sub-10ms highlight, gradient score bars, "0.0 BM25
  ←→ 1.0 Vector" labels with a live alpha-mode indicator.
- **Moss server action (`actions.ts`)** — fixed a shape mismatch
  (`results.data` → `results.docs`) that would have crashed the slider at
  runtime.
- **Connection-details route** — tolerant of empty body, 15m token TTL,
  clean 500 with an actionable message when LiveKit env vars are missing.
- **useConnection hook** — added dedicated `"error"` state instead of
  rethrowing into a sync click handler (prevents unhandled rejections).
- **Typecheck** — `pnpm exec tsc --noEmit` clean, zero errors.
- **Verification fix**: `web/next.config.ts` now sets `output: "standalone"`
  so the multi-stage Dockerfile's `.next/standalone` copy step works.

### Voice agent — `voice-agent/`
- **`agent.py`** — system prompt reframed as a Moss product demo;
  retrieval error handling rewritten so a Moss failure falls back to a
  plain turn instead of swallowing logic; fixed a subtle `score == 0`
  truthiness bug in the log line.
- **`build_index.py`** — replaced the three generic e-commerce stubs
  with **15 Moss-focused seed docs**: Moss overview, hybrid search, alpha
  parameter, sub-10ms latency, JS/Python/Rust SDKs, core API shape,
  embedding models, always-retrieve pattern, local vs remote mode,
  metadata filters, pgvector comparison, Pinecone/Weaviate comparison,
  LiveKit integration, pricing tiers, Mossaic architecture.
- **`pyproject.toml`** — removed a broken `hatchling.backends` build
  backend typo (was blocking `uv run`) and marked the project
  `[tool.uv] package = false` since it's a flat script layout.

### Admin surface — `admin/`
- **`agents/concierge/SOUL.md`** — tight moss.dev knowledge-ops persona.
  Corrected tool names (`moss_add_docs` doesn't exist; the real indexing
  tool is `moss_index`).
- **`openclaw.config.json5`** — wired up all seven extensions
  (`moss-knowledge`, `neon-sql`, `redis-session-adapter`, `rate-limiter`,
  `analytics`, `health-reporter`, `opik-openclaw`); added
  `plugins.load.paths`, `plugins.allow`, and the `acp` block; fixed the
  concierge tool allow-list. Parses cleanly with json5.

### Docs — `docs/`
Four new docs (listed at the top of this file) plus an updated
`README.md` with a Documentation section that links them. The existing
`docs/one-pager.md` remains the short-form pitch; the new docs are the
long-form engineering and persuasion artifacts.

### Infra (root)
- **`docker-compose.yml`** — `web`, `voice-agent`, `admin`, `redis`
  services; named volumes; `env_file: .env`; healthchecks on `web` and
  `redis`; no hardcoded secrets.
- **`web/Dockerfile`** — multi-stage Next.js 16 standalone build on
  `node:22-alpine` with pnpm 9.15.9.
- **`voice-agent/Dockerfile`** — `python:3.12-slim` with `uv` and
  `ffmpeg`, `python agent.py start` entrypoint.
- **`admin/Dockerfile`** — `node:22-alpine`, installs `@openclaw/cli`
  globally, tini as PID 1. **Verification fix**: added a build step that
  walks `extensions/*/` and runs `pnpm install --prod` in each so the
  copied-as-is plugins have their deps at runtime.
- **`.env.example`** (root) — grouped, commented placeholder file
  covering every variable across all three surfaces.
- **`.gitignore`** — added `*.tsbuildinfo` to keep typecheck artifacts
  out of commits.

---

## Manual work still required

These are the items no agent could finish without your input or credentials.

### Credentials & env vars (blocks first boot)
Copy `.env.example` → `.env` (root, for docker-compose) and
`web/.env.example` → `web/.env.local` (for `pnpm dev`), then fill in:

- **Moss** — `MOSS_PROJECT_ID`, `MOSS_PROJECT_KEY`, `MOSS_INDEX_NAME`,
  `MOSS_VOICE_AGENT_ID` *(covers the hybrid index AND the voice runtime —
  no LiveKit / Deepgram / OpenAI / Cartesia keys needed after Fork B)*
- **Admin** — `ANTHROPIC_API_KEY`, `DATABASE_URL`, `REDIS_URL`
- **Slack** — `SLACK_APP_TOKEN`, `SLACK_BOT_TOKEN`

### Slack app creation
Admin surface uses Socket Mode. You'll need to create a Slack app with
scopes `app_mentions:read`, `chat:write`, `im:history`, `im:write`, then
fill the channel allowlist in `admin/openclaw.config.json5` (currently a
placeholder) with the real channel IDs.

### Seed the Moss index
Run `cd voice-agent && uv run python build_index.py` after the Moss env
vars are set. This creates the index with the 15 Moss-focused docs.

### Deploy targets
- `web/` → Vercel (the Dockerfile is a fallback for self-hosting). Vercel's free tier is enough for the showcase and Moss covers any upgrades. Cloudflare Workers was evaluated and deferred because `@moss-dev/moss-core` ships napi-rs native bindings with no WASI variant — `docs/deploy.md` has the full diagnosis if we revisit.
- `voice-agent/` → **Moss platform** via `moss-agent deploy` (Fork B).
  The Dockerfile remains as a fallback but the first-class deploy path is
  now the managed Moss runtime; check `moss-agent logs` and
  `moss-agent transcripts` for observability.
- `admin/` → any Docker host (compose file ready)

### Smaller items
- One seed doc mentions `moss-mediumlm` tier pricing — inferred from the
  config enum. Verify against the real moss.dev pricing page before
  showing publicly.
- `APP_CONFIG` in `web/app-config.ts` references `/mossaic-logo.svg` and
  `/mossaic-logo-dark.svg`; `web/public/` doesn't exist yet. Not
  currently rendered on the page, so not blocking, but you'll want real
  assets before launch.
- `web/pnpm-lock.yaml` was created during the typecheck run. Commit it.
- Admin extensions haven't been `pnpm install`ed at the host level — the
  admin Dockerfile handles it at image build time, but if you want
  `openclaw` to run against the repo directly you'll need to
  `pnpm install` in each extension dir manually.
- Accent color is still `#10b981` (emerald) per `APP_CONFIG.accent`. If
  you want a moodier palette, a quick Tailwind sweep is all it takes.

### Nothing committed
No agent made a commit. `git status` is dirty across all three surfaces
plus `docs/` and root. Review, then commit at your own cadence.

---

## What went smoothly vs. what didn't

Smooth: the three-agent split held — zero file conflicts, every agent
stayed in its lane. Typecheck cleaned up real bugs (not synthetic ones).
The docs agent produced all Mermaid diagrams first try.

Friction: two cross-surface issues slipped through the scope split (the
`next.config.ts` standalone flag and the admin extension install step).
Both caught in the verification pass and fixed. Worth noting if you run
this pattern again — the docs agent ended up flagging the issues since
it was writing Dockerfiles that depended on source-tree assumptions the
other agents owned.

---

## Morning follow-up — Fork B migration to the Moss voice runtime

After the overnight pass and the morning test sweep, we migrated the
voice agent from a direct LiveKit Agents stack to Moss's own managed
voice runtime via `moss-voice-agent-manager`. The rationale lives in
`docs/rationale.md` §5b — short version: one Moss project now covers
both the hybrid index AND the voice runtime, so the env file drops from
nine provider keys to four Moss variables.

**What changed:**

- **`voice-agent/agent.py`** — `AgentSession` → `MossAgentSession`;
  platform-resolved STT/LLM/TTS (no `deepgram.STT()`, `openai.LLM(...)`,
  `openai.TTS()`, `silero.VAD.load()`, or `EnglishModel()`);
  `MossConfig.from_platform()` in the new `run()` entrypoint;
  `prewarm_fnc=MossAgentSession.prewarm`; kept the always-retrieve
  `on_user_turn_completed` hook with `moss.MossClient`; added per-turn
  Moss latency publish over the LiveKit data channel as `mossaic_stats`
  (the web voice widget can subscribe and render a live sparkline).
- **`voice-agent/pyproject.toml`** — replaced `livekit-agents` + the
  six `livekit-plugins-*` pins with
  `moss-voice-agent-manager[all-providers]>=1.0.0b14`. `uv sync` + import
  check clean.
- **`voice-agent/.env.example`** — reduced to
  `MOSS_PROJECT_ID / MOSS_PROJECT_KEY / MOSS_INDEX_NAME / MOSS_VOICE_AGENT_ID`.
- **`web/app/api/connection-details/route.ts`** — rewrote on
  `@moss-tools/voice-server`. Caches `MossVoiceServer` per cold start,
  mints per-session participant tokens, returns the same
  `{ token, wsUrl, roomName, participantName }` shape the widget already
  consumes so the frontend is untouched.
- **`web/package.json`** — swapped `livekit-server-sdk` and
  `@livekit/protocol` for `@moss-tools/voice-server@^1.0.0-beta.3`.
  `pnpm build` passes (3 routes generated).
- **`.env.example`** (root) — removed the `LIVEKIT_*`, `OPENAI_API_KEY`,
  `DEEPGRAM_API_KEY`, `CARTESIA_API_KEY` blocks; added `MOSS_VOICE_AGENT_ID`
  and a note that the voice stack resolves providers from the platform.
- **`docs/system-design.md`** — Mermaid redrawn: LiveKit Cloud +
  Deepgram + OpenAI + Cartesia subgraph replaced with a "Moss managed
  platform" subgraph containing both the index and the voice runtime.
  Components table, trust-boundary text, data-flow prose, and
  scaling-and-deploy section rewritten to match.
- **`docs/diagrams/system.mmd`** — regenerated to match the new mermaid;
  re-render the PNG with the pnpm dlx command at the bottom of this file.
- **`docs/sequence-diagrams.md`** — voice-query diagram (§1) and
  token-mint diagram (§5) rewritten against the Moss voice runtime and
  `@moss-tools/voice-server`. Alpha Slider and admin diagrams are
  unchanged.
- **`docs/rationale.md`** — added §5b "Why the Moss voice runtime (not a
  bolt-on LiveKit stack)" with the before/after env-file diff, tightened
  the Moss-first-positioning bullet in §8, and added the
  "direct-LiveKit-stack" entry to §9 "Alternatives considered and
  rejected." The argument now explicitly leverages the Fork B story
  instead of treating voice infra as incidental.

**Verified tests (morning sweep + post-migration):**

- `pnpm -C web build` — clean (before and after the migration; after
  added `serverExternalPackages: ["@moss-dev/moss", "@moss-dev/moss-core"]`
  to `next.config.ts` because `@moss-dev/moss-core` ships a native asset
  Turbopack can't bundle, and added the missing
  `@livekit/components-styles` dep that the voice widget was importing).
- `uv sync` + `uv run python -c "import agent, build_index"` — clean
  (and the module-level `os.environ[...]` reads that were crashing imports
  are now inside `entrypoint()`).
- `docker compose config` — clean with a temp empty `.env`.
- All Mermaid diagrams — 11 charts across the three docs render clean
  via `pnpm dlx @mermaid-js/mermaid-cli`.
- `admin/extensions/*` — all 7 extension `index.ts` files parse clean
  via `esbuild`.

**Still outstanding for you:**

1. Create a voice agent on the Moss platform dashboard and drop the
   resulting `MOSS_VOICE_AGENT_ID` into `.env` / `web/.env.local`.
2. The `admin/` surface is unchanged by Fork B — Slack app creation,
   channel allowlist, and `DATABASE_URL` are still on the earlier list.
3. `web/pnpm-lock.yaml` is updated again after removing
   `livekit-server-sdk`/`@livekit/protocol` and adding
   `@moss-tools/voice-server` — commit it.
4. `voice-agent/uv.lock` regenerated against the new deps — commit it.
5. Nothing in the repo is committed yet. The whole migration is a clean
   delta you can review before pushing.

**Re-render the updated system diagram:**

```
pnpm dlx @mermaid-js/mermaid-cli -i docs/diagrams/system.mmd -o docs/diagrams/system.png -b transparent -s 2
```

---

## Admin surface finalized (moss-knowledge + Slack)

With Fork B blocked on the Moss team provisioning the voice agent, the
admin surface was finalized top-to-bottom so it can ship independently.

**moss-knowledge extension:**

- Fixed the broken import path
  `openclaw/plugin-sdk/moss-knowledge` → `openclaw/plugin-sdk` (the
  published `exports` map only exposes the top-level `./plugin-sdk`; the
  sub-path was never a real module).
- Bumped `openclaw` peer dep from `>=2026.3.2` to `>=2026.4.14` (the
  `latest` tag on npm as of today).
- Removed the Telegram Bot API leftover — `notifyIndexProgress()` and
  its `TELEGRAM_BOT_TOKEN`/`ADMIN_TELEGRAM_IDS` env vars are gone. Index
  build progress now logs through `api.logger.info` only, which is the
  only place Slack would have picked it up anyway (Slack progress
  messages can come later via the analytics plugin if we want them).
- Moved `typescript` out of `dependencies` into `devDependencies` and
  added `@types/node`.
- Added a local `tsconfig.json` so the extension typechecks in place.
- `pnpm install` now produces a real `pnpm-lock.yaml` (the stale
  `package-lock.json` from the production mosaic origin was removed).
- `pnpm exec tsc --noEmit` passes against `openclaw@2026.4.14` +
  `@moss-dev/moss@1.0.0` — the full 7-tool surface
  (`moss_query`, `moss_index`, `moss_status`, `moss_delete`,
  `moss_get_index`, `moss_get_docs`, `moss_job_status`) plus both
  lifecycle hooks (`after_tool_call` auto-indexing,
  `before_prompt_build` always-retrieve), the TimingTrace observability
  layer, and all six CLI subcommands all compile against the current SDK.

**Slack wiring in `admin/openclaw.config.json5`:**

- Removed `"slack"` from `plugins.allow` — Slack is a channel adapter
  configured in the `channels` block, not an extension package.
- Replaced the empty `channels.slack.channels: {}` placeholder with
  `"${SLACK_KNOWLEDGE_CHANNEL_ID}": { name: "knowledge-mgmt" }` so the
  allowlist is env-driven and the same config works across workspaces.
- Added `SLACK_KNOWLEDGE_CHANNEL_ID` to both `admin/.env.example` and
  the root `.env.example`, with a note linking it back to the config
  reference.
- Tightened the admin `.env.example` header with the full list of Slack
  app scopes required for Socket Mode
  (`app_mentions:read`, `chat:write`, `im:history`, `im:write`,
  `channels:history`, `groups:history`) so the user does not have to
  dig for them when creating the Slack app.
- Re-validated the config: `json5.load(...)` parses cleanly, the seven
  plugin entries match the seven `load.paths`, and every tool in the
  concierge allowlist maps to an actual `registerTool` call in
  `moss-knowledge/index.ts`.

---

## Argus deployment integration

Mossaic is now a first-class client in the argus TUI
(`~/.config/argus/clients.json`), so you can provision a droplet,
clone the repo, and boot the admin surface without touching a shell
directly.

**What was added:**

- **`scripts/bootstrap.sh`** (executable) — matches the argus client
  contract. Takes `--age-key <path>` and `--client <name>`. Checks
  that `docker` + `docker compose v2` are installed (argus's
  `setup-remote.sh` installs them), resolves `.env` in priority order
  (existing plain `.env` at the repo root → `sops --decrypt
  .env.sops.yaml` using the age key → bail with instructions), then
  runs `docker compose pull redis || true`, `docker compose build
  admin`, `docker compose up -d admin redis`. Ends by printing
  `docker compose ps` and a tail-log / Slack-verify hint.
- **`~/.config/argus/clients.json`** — added a `mossaic` entry:

  ```json
  "mossaic": {
    "repo": "diabhey/mossaic",
    "bootstrap": "scripts/bootstrap.sh",
    "description": "Voice-first Moss + OpenClaw showcase (admin surface only — web/voice-agent deploy via Vercel and the Moss platform)",
    "default_branch": "main"
  }
  ```

  The existing `mosaic` and `diabhey-com` entries are untouched.

**No argus source changes were required.** I audited the loader
(`src/app/worker.rs::fetch_openclaw_clients`), the provisioning
path (`src/app/provision.rs::start_provision`), and the
`ClientConfig` struct (`src/app/types.rs:8`). The existing struct and
deploy flow already cover everything mossaic needs: `repo`,
`bootstrap`, and `default_branch` are the only fields the
provisioning code reads, and the wizard's branch picker correctly
pre-selects `main`. The hardcoded `"mosaic"` fallback in
`fetch_openclaw_clients` only fires when `clients.json` is missing
*and* the GitHub API call fails — not our path. If we ever want to
harden the fallback to also surface `"mossaic"`, it's a two-line
patch to that function.

**What argus will actually do when you pick `mossaic` in the
wizard:**

1. Create a DigitalOcean droplet with the selected size/region/SSH
   key and the packages you tick in the wizard (Docker, Node.js 22,
   GitHub CLI, OpenClaw, Starship, shell-kit by default).
2. Run `scripts/setup-remote.sh` on the droplet as root, which
   installs the packages, creates the `ab` user (non-root, in the
   `docker` group), writes the age key to
   `~/.config/oc-secrets/age-key.txt`, and clones
   `git@github.com:diabhey/mossaic.git` into `/opt/openclaw/repo`
   (checking out `main` by default).
3. Switch to `ab` and run `./scripts/bootstrap.sh --age-key
   ~/.config/oc-secrets/age-key.txt --client mossaic` from
   `/opt/openclaw/repo`. That decrypts `.env` from `.env.sops.yaml`
   (if present) and brings up the admin + redis containers.

**Prerequisite for the sops path** — if you want argus to decrypt
`.env.sops.yaml` instead of you hand-copying a plaintext `.env`, you
need to (a) have `sops` installed in the droplet image or add it via
the bootstrap script, and (b) have encrypted the env file with your
age public key. Plain-`.env` is supported as a fallback for first
deploys.

---

## Still on you for the admin surface

1. Create the Slack app at <https://api.slack.com/apps> with Socket
   Mode enabled and the scopes above; drop the resulting
   `SLACK_APP_TOKEN` (`xapp-...`) and `SLACK_BOT_TOKEN` (`xoxb-...`)
   into `.env`.
2. Invite the bot to your `#knowledge-mgmt` channel and put the real
   channel ID into `SLACK_KNOWLEDGE_CHANNEL_ID` in `.env`.
3. Provide a Neon Postgres connection string (`DATABASE_URL`) and a
   Redis URL (`REDIS_URL` — docker-compose default works for local
   dev).
4. The other six extensions (`neon-sql`, `redis-session-adapter`,
   `rate-limiter`, `analytics`, `health-reporter`, `opik-openclaw`)
   have not been individually typechecked or installed yet — only
   `moss-knowledge` got the full treatment because it is the one plugin
   Mossaic writes against the Moss SDK directly. The others are copied
   as-is from the production `mosaic` repo and their syntax was smoke
   tested via esbuild earlier. If any of them fails at image-build
   time, run `pnpm install && pnpm exec tsc --noEmit` inside that
   extension's dir to reproduce and fix.
