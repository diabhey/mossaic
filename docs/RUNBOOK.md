# Launch Runbook — Mossaic

**Target: live on April 15, 2026.** Follow each step in order. Every
step has a **goal**, **commands**, **verify**, and a pointer to a
fallback if it fails. End-to-end, start to finish, ~60 minutes.

Nothing in this runbook assumes prior knowledge of the repo. If you
get stuck, the one authoritative reference is
[`docs/deploy.md`](./deploy.md); everything else is supplementary.

---

## Overview

| Step | Surface | What you do | Time |
|---|---|---|---|
| 0 | prereqs | Install tools, collect credentials | 10 min |
| 1 | Slack | Create Slack app from manifest | 5 min |
| 2 | repo | Clone, fill `.env`, encrypt with sops | 10 min |
| 3 | Moss | Seed the index with `build_index.py` | 5 min |
| 4 | voice-agent | (Optional) local smoke-test with `agent.py dev` | 5 min |
| 5 | web | `vercel --prod` to Vercel | 5 min |
| 6 | droplet | `argus` → pick `mossaic` → provisions admin + voice-agent + Redis | 15 min |
| 7 | smoke | End-to-end verification | 5 min |

---

## Step 0 — Prerequisites

**Goal.** Have every tool and credential on your machine before you
start. Skipping this is why most first-time deploys fail.

### Tools

Install if you don't already have them:

```bash
# macOS via Homebrew — adapt for Linux
brew install node pnpm python@3.12 uv gh sops age
# OR via your preferred method — just make sure these exist:
node --version        # need ≥ 22
pnpm --version        # need ≥ 9
python3 --version     # need ≥ 3.12
uv --version
docker compose version  # must be v2 plugin, not legacy docker-compose
gh --version
sops --version        # need ≥ 3.9
age --version
```

You also need:

- **Docker Desktop** running (for local compose testing and the admin image build)
- **argus** — the provisioning TUI at `~/code/diabhey/argus` (`cargo build --release` if not built)
- **Vercel CLI** — `pnpm add -g vercel` if missing

### Credentials

Collect these into a plaintext scratchpad — you'll paste them in Step 2.

| Credential | Where to get it |
|---|---|
| `MOSS_PROJECT_ID` | Moss dashboard → Project settings |
| `MOSS_PROJECT_KEY` | Moss dashboard → Project settings → API keys |
| `MOSS_INDEX_NAME` | Your choice (suggest: `mossaic`) |
| `MOSS_VOICE_AGENT_ID` | Moss dashboard → Voice agents → create one → copy ID |
| `ANTHROPIC_API_KEY` | Anthropic console → API keys |
| `DATABASE_URL` | Neon console → create DB → read-only role connection string |
| `REDIS_URL` | `redis://redis:6379` (compose default — no action needed for local admin) |
| `DO_TOKEN` | DigitalOcean → API → personal access token (for argus) |
| `GH_TOKEN` | `gh auth login` (for argus SSH key registration) |
| age private key | You should already have this in `~/.config/sops/age/keys.txt`; if not, `age-keygen -o ~/.config/sops/age/keys.txt` |

The age **public** key is already declared in `mossaic/.sops.yaml` —
the same one mosaic and openclaw-deploy use. If that public key is
yours, you're set. If it's someone else's, replace the recipient line
in `.sops.yaml` with `age-keygen -y ~/.config/sops/age/keys.txt`
output before Step 2.

**Verify:** Every tool above runs without "command not found". Every
credential is in your scratchpad.

**If it fails:** Missing a tool — install it. Missing a Moss
credential — check the Moss dashboard or ask the Moss team.

---

## Step 1 — Create the Slack app

**Goal.** Get `SLACK_APP_TOKEN`, `SLACK_BOT_TOKEN`, and
`SLACK_KNOWLEDGE_CHANNEL_ID`.

1. Open <https://api.slack.com/apps> → **Create New App** → **From a manifest**.
2. Pick your workspace.
3. Select **YAML** and paste the full contents of
   `admin/slack-app-manifest.yml` from the mossaic repo (you can
   download it from GitHub: <https://github.com/diabhey/mossaic/blob/main/admin/slack-app-manifest.yml>).
4. Click **Next** → **Create**.
5. **Install App** (left sidebar) → **Install to Workspace** → approve scopes.
   Copy the `xoxb-...` token → that's `SLACK_BOT_TOKEN`.
6. **Basic Information** → scroll to **App-Level Tokens** → **Generate Token and Scopes** →
   name it `socket-mode` → add `connections:write` scope → **Generate**.
   Copy the `xapp-...` token → that's `SLACK_APP_TOKEN`.
7. In Slack: create `#knowledge-mgmt` (or pick an existing channel) →
   `/invite @Mossaic` → click the channel name → **About** → scroll to
   bottom → copy **Channel ID** (`C0123456789` format) → that's
   `SLACK_KNOWLEDGE_CHANNEL_ID`.

**Verify:** You have three Slack values in your scratchpad:
`xoxb-...`, `xapp-...`, `C...`.

**If it fails:** See [`docs/slack-setup.md`](./slack-setup.md) —
troubleshooting section covers `missing_scope`, `not_authed`, and
bot-silent-in-channel.

---

## Step 2 — Clone the repo and seal your `.env`

**Goal.** Clone mossaic, fill `.env` with every credential, encrypt
it into `.env.enc` using sops, commit and push the encrypted file.

```bash
# 1. Clone
cd ~/code   # or wherever you keep repos
git clone git@github.com:diabhey/mossaic.git
cd mossaic

# 2. Create a working .env from the template
cp .env.example .env

# 3. Fill every value. Open .env in your editor and paste from your
#    scratchpad. Every MOSS_*, ANTHROPIC_API_KEY, DATABASE_URL,
#    SLACK_*, and SLACK_KNOWLEDGE_CHANNEL_ID. Set ADMIN_LLM_MODEL
#    to anthropic:claude-sonnet-4-20250514 (the default) unless you
#    want a different provider.
$EDITOR .env

# 4. Sanity check — no placeholder <...> or empty values left
grep -E '^[A-Z_]+=$' .env && echo "EMPTY VALUES FOUND — fill them" || echo "ok"

# 5. Encrypt into .env.enc using the sops+age canonical pattern
sops --encrypt \
  --input-type dotenv \
  --output-type dotenv \
  .env > .env.enc

# 6. Scrub the plaintext and commit
rm .env
git add .env.enc
git commit -m "chore: seal env for launch"
git push
```

**Verify:**
- `ls -la .env` → no such file (plaintext is gone)
- `ls -la .env.enc` → exists, ~3–5 KB, starts with an `#ENC[...]` line
- `git log -1 --stat` → shows `.env.enc` added

**If it fails:**
- `sops: command not found` → `brew install sops` (step 0).
- `no master key found` → your age key isn't where sops expects.
  Set `SOPS_AGE_KEY_FILE=~/.config/sops/age/keys.txt` and retry.
- `no matching creation_rules` → check `.sops.yaml` is at the repo
  root (it is; if not, `cat .sops.yaml` should show one rule).

---

## Step 3 — Seed the Moss index

**Goal.** Populate your Moss index with the 15 Moss-focused docs in
`voice-agent/build_index.py`. This has to happen before the voice
agent or the Alpha Slider will return anything useful.

```bash
cd voice-agent
cp .env.example .env.local

# Fill the three Moss vars in .env.local (same values you put in the
# root .env — they're read by build_index.py from .env.local):
#   MOSS_PROJECT_ID=...
#   MOSS_PROJECT_KEY=...
#   MOSS_INDEX_NAME=...
$EDITOR .env.local

uv sync
uv run python build_index.py
```

**Verify:** The command prints `Creating index 'mossaic' with 15
documents...` followed by `Done: job=...` with a non-empty job ID.
Check in the Moss dashboard that the index exists and shows 15 docs.

**If it fails:**
- `moss.exceptions.ProjectNotFound` → your `MOSS_PROJECT_ID` or
  `_KEY` is wrong.
- `IndexAlreadyExists` → the index was seeded previously. Either
  delete it in the Moss dashboard and re-run, or skip this step.
- `uv sync` errors with a dep conflict → nuke `uv.lock`, re-run `uv sync`.

---

## Step 4 — (Optional) Local smoke-test of the voice agent

**Goal.** Before you push anything to the droplet, confirm the Python
voice agent can connect to the Moss platform from your dev machine.
This is ~2 minutes and saves you a painful debug cycle on a droplet.

```bash
cd voice-agent
# The agent reads .env.local via python-dotenv. Same Moss values.
cp .env.example .env.local
$EDITOR .env.local
# Fill: MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID

uv run python agent.py dev
```

*(There is no `moss-agent` CLI — `moss-voice-agent-manager@1.0.0b14`
ships no console_scripts entry points. The real deploy path is
`python agent.py start`, matching the package's LiveKit-agents
ancestry and what `voice-agent/Dockerfile` runs as its CMD. This same
command runs inside the Docker container that argus deploys in Step
6, so you get the same behavior locally.)*

**Verify:** The process should log:

```
Moss index '<name>' loaded — queries will be sub-10ms
registered worker ...
```

…and then sit idle waiting for job dispatches. Hit Ctrl-C to stop —
the prod deploy runs in Docker on the droplet, not on your laptop.

**If it fails:**
- `MOSS_VOICE_AGENT_ID not found` → create a voice agent in the Moss
  dashboard (Step 0) and set the env var in `voice-agent/.env.local`.
- `KeyError: 'MOSS_PROJECT_ID'` → your `.env.local` isn't where the
  agent expects. Must be at `voice-agent/.env.local`, not the repo
  root `.env`.
- `ModuleNotFoundError: moss_voice_agent_manager` → `uv sync` first.

**You can skip this entire step** if you want to go straight to the
droplet deploy in Step 6. It's a dev-confidence step, not a deploy
step.

---

## Step 5 — Deploy `web/` to Vercel

**Goal.** Get the landing page + voice widget + Alpha Slider live on
a public URL.

```bash
cd ../web
pnpm install
vercel link              # prompts for team + project name; accept defaults
vercel env add MOSS_PROJECT_ID production
vercel env add MOSS_PROJECT_KEY production      # mark as sensitive when prompted
vercel env add MOSS_INDEX_NAME production
vercel env add MOSS_VOICE_AGENT_ID production
# Lock down the token-mint route to your production host
vercel env add ALLOWED_ORIGINS production
# When prompted, paste your production URL, e.g. https://mossaic.vercel.app
# (comma-separated list if you want to allow multiple domains)

vercel --prod
```

**Verify:** Vercel prints a production URL. Visit it in a browser:

- Landing page renders with the hero, "Why Moss" section, voice
  widget card, and Alpha Slider
- Click **Start conversation** — the voice widget should ask for
  microphone permission, then show "Connecting" → "Listening"
- Ask out loud: **"What is Moss?"** — you should hear a grounded
  answer
- Scroll to the Alpha Slider, type a query, drag the slider from
  0.0 to 1.0 — results should re-rank live

**If it fails:**
- `Failed to get connection details (500)` in the voice widget →
  one of the `MOSS_*` env vars is missing or wrong. `vercel env ls`
  to verify.
- `Forbidden: origin not allowed (403)` → `ALLOWED_ORIGINS` on
  Vercel doesn't include the production URL. Update it and redeploy.
- The voice widget connects but the agent never speaks → the
  voice-agent container on the droplet isn't running yet (Step 6).
  SSH into the droplet and check `docker compose logs voice-agent`.
- Alpha Slider returns an empty list → the Moss index isn't seeded.
  Re-run Step 3.

---

## Step 6 — Deploy admin + voice-agent to a droplet via argus

**Goal.** Spin up a DigitalOcean droplet, install Docker + Node, clone
mossaic, decrypt `.env.enc` with your age key, boot **three services**
in one shot: admin (OpenClaw gateway on Slack), voice-agent (Python
worker that WebSocket-connects to the Moss voice runtime), and Redis.

```bash
# 1. Make sure argus sees mossaic
cat ~/.config/argus/clients.json | jq '.mossaic'
# Should show repo=diabhey/mossaic, bootstrap=scripts/bootstrap.sh

# 2. Launch argus
cd ~/code/diabhey/argus
cargo run --release
```

In the argus TUI:

1. Press the create-droplet hotkey (usually `c` or `n` — check the
   footer bar).
2. **Client:** pick `mossaic` from the list. argus pre-selects the
   `main` branch (via `default_branch` in `clients.json`).
3. **Region:** pick one close to your Slack users (e.g. `nyc3`, `ams3`).
4. **Size:** `s-2vcpu-2gb` minimum (the admin image build peaks
   around 1.5 GB RAM).
5. **Image:** Ubuntu 24.04 LTS.
6. **SSH key:** pick your DO SSH key.
7. **Local SSH key:** pick the matching local private key.
8. **Packages:** leave the defaults (Docker, Node 22, gh, OpenClaw,
   Starship, shell-kit).
9. Confirm and watch the log pane.

argus will:
1. Provision the droplet (~60 sec).
2. Run `scripts/setup-remote.sh` as root: install system packages,
   create user `ab`, install Docker, clone `diabhey/mossaic` into
   `/opt/openclaw/repo`, write your age key to
   `~/.config/oc-secrets/age-key.txt`.
3. Run `./scripts/bootstrap.sh --age-key ~/.config/oc-secrets/age-key.txt --client mossaic`
   as `ab`, which installs sops/age, decrypts `.env.enc` → `.env`,
   and `docker compose up -d admin redis voice-agent` (all three
   services in one invocation — the voice-agent runs as a long-lived
   Python worker that maintains a WebSocket to the Moss voice
   runtime).

**Verify (from the argus log pane, then via SSH):**

The log pane should stream these markers:
```
##STEP:remote_system_updated##
##STEP:remote_docker_installed##
##STEP:repo_synced##
##STEP:secrets_decrypted##
##STEP:services_started##
```

Then SSH into the droplet from argus (SSH hotkey) and:
```bash
cd /opt/openclaw/repo
docker compose ps admin redis voice-agent    # all three should be "running"
docker compose logs -f admin | head -30
docker compose logs -f voice-agent | head -20
```

Admin should show:
```
[moss-knowledge] registered (project: proj_..., index: ..., ...)
[moss-knowledge] service started (project: proj_..., ...)
[moss-knowledge] index "mossaic" loaded into memory
Slack socket-mode connection established
```

Voice-agent should show:
```
Moss index '<name>' loaded — queries will be sub-10ms
registered worker
```

**If it fails:**
- `no age key provided` → argus didn't forward the key. Check that
  `AGE_SECRET_KEY` is exported in your local shell before running
  argus, or that `~/.config/sops/age/keys.txt` exists.
- `.env.enc not found` → you didn't push the encrypted file in Step
  2. `cd ~/code/diabhey/mossaic && ls .env.enc && git push` and
  SSH back into the droplet, `cd /opt/openclaw/repo && git pull && ./scripts/bootstrap.sh ...`.
- `moss-knowledge: registered` never appears → check
  `docker compose logs admin | grep -i error`. Most likely the
  `MOSS_PROJECT_KEY` is wrong in the decrypted `.env`, or the
  `extensions/moss-knowledge/pnpm-lock.yaml` produced a network
  error at build time. Re-run `docker compose build admin --no-cache`.

---

## Step 7 — End-to-end smoke test

**Goal.** Confirm the whole system works before declaring launch.

### 7a. Voice (public surface)

1. Open the Vercel URL from Step 5.
2. Click **Start conversation**.
3. Ask: **"What is hybrid search and how does Moss do it?"**
4. You should hear a grounded answer referencing BM25 + vector
   search, in under 2 seconds of perceived latency.

### 7b. Alpha Slider (public surface)

1. Same page, scroll to the Alpha Slider.
2. Type: `alpha parameter`.
3. Drag the slider from 0.0 (BM25) to 1.0 (vector).
4. Results should re-rank live; one of the top hits should be the
   "Moss uses hybrid BM25+vector search with a tunable alpha
   parameter..." seed doc.

### 7c. Admin indexing (Slack)

1. Open your `#knowledge-mgmt` channel in Slack.
2. `@Mossaic status` — the concierge should reply with the list of
   Moss indexes in your project.
3. `@Mossaic search "hybrid search"` — should return the same seed
   docs the Alpha Slider showed.
4. `@Mossaic index this: Moss also supports metadata filters using MongoDB-style query syntax.`
   — the concierge should confirm indexing, with a chunk count and
   job ID.
5. Back in the web Alpha Slider, query `metadata filters` — the
   new doc should appear in the results **without a redeploy**.
   This is the end-to-end knowledge-lifecycle path from
   `docs/workflows.md`.

### 7d. Admin analytics (Slack)

1. `@Mossaic how many queries this week?` — should return a number
   from Neon SQL (may be 0 if nothing's logged yet; that's fine, the
   point is the tool chain works).

**Verify:** All four sub-steps pass.

**If it fails:** Open `docs/deploy.md` → Troubleshooting section.
Common causes:
- Voice widget silent → Step 4 voice-agent isn't deployed/logged in.
- Alpha Slider returns 500 → `MOSS_PROJECT_KEY` missing in Vercel env.
- `@Mossaic` doesn't respond → Slack bot isn't in the channel,
  `SLACK_KNOWLEDGE_CHANNEL_ID` is wrong, or admin container isn't
  running on the droplet.

---

## You're live

Mossaic is running. The public voice demo answers questions from the
Moss-seeded knowledge base, the Alpha Slider lets prospects feel the
BM25↔vector tradeoff in real time, and the admin surface lets you
(or anyone in `#knowledge-mgmt`) add, query, and inspect the index
through natural-language Slack messages backed by whatever LLM you
set in `ADMIN_LLM_MODEL`.

### Post-launch hygiene

- **Monitor.** `docker compose logs -f admin` on the droplet;
  `uv run moss-agent logs` for the voice agent; Vercel dashboard
  for web/.
- **Rotate.** Anthropic/Moss/Slack tokens every 90 days. Re-encrypt
  `.env` → `.env.enc` → push → re-run `./scripts/bootstrap.sh` on
  the droplet.
- **Iterate.** `build_index.py` can be re-run to refresh the seed
  docs. Add more `DocumentInfo` entries and re-run.

### Where to go next

- [`docs/rationale.md`](./rationale.md) — the "why" doc for moss.dev
- [`docs/system-design.md`](./system-design.md) — architecture + Mermaid diagram
- [`docs/workflows.md`](./workflows.md) — user-flow diagrams
- [`docs/deploy.md`](./deploy.md) — deep deploy walkthrough, alternatives, sops pattern
- [`docs/slack-setup.md`](./slack-setup.md) — Slack app troubleshooting
