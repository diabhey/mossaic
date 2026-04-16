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
| 3 | Moss | Bring your own Moss cloud index | — |
| 4 | voice-agent | `moss-agent deploy` to Moss-managed infra | 5 min |
| 5 | web | `vercel --prod` to Vercel | 5 min |
| 6 | droplet | `argus` → pick `mossaic` → provisions admin + Redis | 10 min |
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
gh --version
sops --version        # need ≥ 3.9
age --version
```

You also need:

- **argus** — the provisioning TUI at `~/code/diabhey/argus` (`cargo build --release` if not built)
- **Vercel CLI** — `pnpm add -g vercel` if missing

You **do not** need Docker on your laptop. The only container in the
whole stack is the Redis sidecar on the droplet, and argus's
`setup-remote.sh` installs Docker there. web/ → Vercel,
voice-agent/ → Moss-managed, admin/ → systemd on the droplet —
nothing runs in Docker locally.

### Credentials

Collect these into a plaintext scratchpad — you'll paste them in Step 2.

| Credential | Where to get it |
|---|---|
| `MOSS_PROJECT_ID` | Moss dashboard → Project settings |
| `MOSS_PROJECT_KEY` | Moss dashboard → Project settings → API keys |
| `MOSS_INDEX_NAME` | Your choice (suggest: `mossaic`) |
| `MOSS_VOICE_AGENT_ID` | Moss dashboard → Voice agents → create one → copy ID |
| `OPENAI_API_KEY` | OpenAI platform → API keys (or swap to `ANTHROPIC_API_KEY` / `GOOGLE_API_KEY` / `GROQ_API_KEY` and change `ADMIN_LLM_MODEL` to match) |
| `DATABASE_URL` | Neon console → create DB → read-only role connection string |
| `REDIS_URL` | `redis://127.0.0.1:6379` — the docker-compose Redis sidecar binds to the host port; admin reaches it as a local TCP service |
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
#    scratchpad. Every MOSS_*, OPENAI_API_KEY, DATABASE_URL,
#    SLACK_*, and SLACK_KNOWLEDGE_CHANNEL_ID. Set ADMIN_LLM_MODEL
#    to openai/gpt-4o-mini (the default) unless you want a different
#    provider — see .env.example for the full list.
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

## Step 3 — Point at your Moss cloud index

**Goal.** Make sure `MOSS_INDEX_NAME` in `voice-agent/.env` matches a
real index that already exists in your Moss cloud project. The agent
calls `load_index()` at session start; nothing will work if the name
is wrong or the index doesn't exist yet.

```bash
cd voice-agent
cp .env.example .env
$EDITOR .env
# MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID

uv sync
```

**Verify:** the name in `.env` matches exactly what the Moss dashboard
shows under your project's indexes. After deploying in Step 4, the
agent logs should print `Moss index '<name>' loaded — queries will be
sub-10ms` on the first session.

**If it fails:** you'll see `Failed to load Moss index '<name>' —
falling back to cloud queries` in `moss-agent logs`. Either the name
is wrong or `MOSS_PROJECT_KEY` can't see that index.

---

## Step 4 — Deploy the voice agent to Moss-managed infra

**Goal.** Ship the Python voice agent to Moss's managed voice runtime
via `moss-agent deploy`. This runs the agent on Moss-side
infrastructure — no droplet, no container to host yourself. The web
widget and the agent meet inside a LiveKit room on the Moss platform;
you just need the worker registered.

```bash
cd voice-agent

# 1. Populate .env with the same four Moss values you put in the root
#    .env in Step 2. The CLI picks them up from .env automatically.
cp .env.example .env
$EDITOR .env
# Fill: MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID

# 2. Install the Moss agent CLI (ships in a separate package from
#    moss-voice-agent-manager — that's why `uv sync` alone doesn't
#    give you a `moss-agent` binary).
uv tool install moss-agent-cli

# 3. Make sure requirements.txt is current. It's checked into the
#    repo, regenerated from uv.lock, and is what moss-agent deploy
#    feeds to its build step.
uv export --format requirements-txt --no-hashes --no-emit-project \
  -o requirements.txt

# 4. Deploy. The CLI validates agent.py, ships the directory to Moss,
#    and starts the worker on their infra.
moss-agent deploy
```

**Verify:** `moss-agent deploy` prints a deploy ID and transitions
through build → running. Then stream the logs from the managed
runtime:

```bash
moss-agent logs
```

You should see:

```
Moss index '<name>' loaded — queries will be sub-10ms
registered worker ...
```

…and then the worker sits idle waiting for job dispatches from the
voice room. That's the normal steady state — no further action
required. Ctrl-C the log stream; the worker keeps running on Moss.

**If it fails:**
- `moss-agent: command not found` → `uv tool install moss-agent-cli`
  didn't put the binary on `$PATH`. Run `uv tool update-shell` and
  open a new terminal, or use `uv tool run moss-agent deploy`.
- `missing requirements.txt` → you skipped step 3. Re-run `uv export`.
- `MOSS_VOICE_AGENT_ID not found` → create a voice agent in the Moss
  dashboard (Step 0) and set the env var in `voice-agent/.env`.
- `authentication failed` / `403` on deploy → `MOSS_PROJECT_KEY` is
  wrong or doesn't have voice-agent deploy scope. Regenerate it from
  the Moss dashboard and refill `.env`.
- Worker logs show "registered worker" but the voice widget is silent
  → the browser token-mint route on Vercel is using a different
  `MOSS_VOICE_AGENT_ID` than the one you deployed against. Check
  `vercel env ls` vs. `voice-agent/.env`.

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
  voice-agent worker on Moss-managed infra isn't registered yet
  (Step 4). Run `moss-agent logs` and confirm you see
  `registered worker` near the tail. If not, redeploy with
  `moss-agent deploy` from `voice-agent/`.
- Alpha Slider returns an empty list → the Moss index isn't seeded.
  Re-run Step 3.

---

## Step 6 — Deploy admin to a droplet via argus

**Goal.** Spin up a DigitalOcean droplet, install Docker + Node, clone
mossaic, decrypt `.env.enc` with your age key, install OpenClaw host-
level via npm, and start admin as a **systemd service** (`mossaic-admin`)
with Redis running alongside as a sidecar container. The voice agent is
already running on Moss-managed infra from Step 4, so it is not part of
this step.

This matches the pattern used by `diabhey/mosaic/deploy/bootstrap.sh` —
OpenClaw on the host, Redis in a container, systemd for the gateway
lifecycle. There are no production Docker images for admin, web, or
voice-agent — `docker-compose.yml` only defines the Redis sidecar.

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
4. **Size:** `s-1vcpu-2gb`. The host-level `npm install` of OpenClaw +
   per-extension `pnpm install` peaks around 800 MB, so 1 GB RAM is
   tight on first boot. 2 GB is comfortable.
5. **Image:** Ubuntu 24.04 LTS.
6. **SSH key:** pick your DO SSH key.
7. **Local SSH key:** pick the matching local private key.
8. **Packages:** leave **Docker**, **Node 22**, and **OpenClaw**
   all checked. They are all load-bearing:
   - **Docker** — runs the Redis sidecar.
   - **Node 22** — hosts the OpenClaw process under systemd.
   - **OpenClaw** — this argus package is what wraps the client-repo
     clone and bootstrap-invocation logic in `setup-remote.sh`'s
     `__IF_openclaw__` block. **Unchecking it skips the
     `git clone diabhey/mossaic` step entirely**, so
     `/opt/openclaw/repo` never gets created and `scripts/bootstrap.sh`
     never runs. The "openclaw" name is misleading — it really means
     "clone the client repo and trigger its bootstrap." Keep it on.

   `gh`, `Starship`, `shell-kit` are optional shell QoL — feel free
   to uncheck them to save ~30 seconds.
9. Confirm and watch the log pane.

argus will:

1. Provision the droplet (~60 sec).
2. Run `scripts/setup-remote.sh` as root: install system packages,
   create user `ab`, install Docker + Node 22, clone
   `diabhey/mossaic` into `/opt/openclaw/repo`, write your age key to
   `~/.config/oc-secrets/age-key.txt`.
3. Run `./scripts/bootstrap.sh --age-key ~/.config/oc-secrets/age-key.txt --client mossaic`
   as `ab`, which installs sops/age, decrypts `.env.enc` → `.env`,
   then:
   - Sets up a user-local npm prefix at `~/.npm-global/`
   - `npm install -g openclaw` (pinned to whatever's current on npm)
   - `npm install -g pnpm@9.15.9`
   - `pnpm install --prod --frozen-lockfile` per directory under
     `admin/extensions/*/`
   - `docker compose up -d redis` (sidecar, bound to 127.0.0.1:6379)
   - Waits ≤60s for redis to respond to PING
   - Copies `scripts/mossaic-admin.service` to `/etc/systemd/system/`
   - `systemctl daemon-reload && systemctl enable --now mossaic-admin`
   - Tails the journal for 3s and reports whether the unit is active

The voice-agent surface is Moss-managed (Step 4) and never touches
this droplet.

**Verify (from the argus log pane, then via SSH):**

The log pane should stream these markers in order:

```text
##STEP:remote_system_updated##
##STEP:remote_docker_installed##
##STEP:remote_node_installed##
##STEP:docker_ready##
##STEP:sops_age_installed##
##STEP:age_key_configured##
##STEP:repo_synced##
##STEP:secrets_decrypted##
##STEP:extensions_installed##
##STEP:redis_started##
##STEP:services_started##
##STEP:done##
```

Then SSH into the droplet from argus (SSH hotkey) and:

```bash
systemctl status mossaic-admin    # should show "active (running)"
docker compose ps redis           # should show "healthy"
journalctl -u mossaic-admin -n 30 --no-pager
```

The admin journal should show:

```text
[moss-knowledge] registered (project: proj_..., index: ..., ...)
[moss-knowledge] service started (project: proj_..., ...)
[moss-knowledge] index "mossaic" loaded into memory
Slack socket-mode connection established
```

(The voice-agent worker lives on Moss-managed infra — check its
health from your laptop with `moss-agent logs`, not from the droplet.)

**If it fails:**

- `no age key provided` → argus didn't forward the key. Check that
  `AGE_SECRET_KEY` is exported in your local shell before running
  argus, or that `~/.config/sops/age/keys.txt` exists.
- `.env.enc not found` → you didn't push the encrypted file in Step
  2. `cd ~/code/diabhey/mossaic && ls .env.enc && git push`, then
  SSH back into the droplet: `cd /opt/openclaw/repo && git pull && ./scripts/bootstrap.sh --age-key ~/.config/oc-secrets/age-key.txt --client mossaic`.
- `mossaic-admin.service: not active` → `journalctl -u mossaic-admin
  -n 100 --no-pager` and look for the crash reason. Most common
  causes: `MOSS_PROJECT_KEY` is wrong in the decrypted `.env`
  (plugin load fails), or redis hadn't finished warming up when
  systemd first tried to start admin (systemd's `Restart=on-failure`
  will retry automatically — wait 10s and re-check).
- `npm install -g openclaw` hangs or 404s → network egress is
  blocked, or npm's registry is unreachable. Rerun with
  `npm config set registry https://registry.npmjs.org/` explicitly.
- Redis container unhealthy → `docker compose logs redis` and check
  for permission errors on the `redis-data` volume (common if the
  droplet was snapshotted partway through a previous boot).
- Config changes not picked up after `git pull` → re-run
  `./scripts/bootstrap.sh --age-key ...` so the bootstrap re-copies
  `admin/openclaw.config.json` to `/opt/openclaw/data/.openclaw/openclaw.json`
  (OpenClaw reads the config from `$HOME/.openclaw/`, not directly
  from the repo). `systemctl restart mossaic-admin` alone reloads
  the config but doesn't pick up repo edits.

**Re-deploying after a code push.** SSH back in and run:

```bash
cd /opt/openclaw/repo
git pull
./scripts/bootstrap.sh \
  --age-key ~/.config/oc-secrets/age-key.txt \
  --client mossaic
```

bootstrap.sh is idempotent — already-installed OpenClaw/pnpm get
skipped, extensions reinstall against the pulled lockfiles, redis
stays up, and the systemd unit restarts at the end to pick up config
changes.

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

- Voice widget silent → Step 4 `moss-agent deploy` didn't finish
  or the worker isn't registered. `moss-agent logs` from
  `voice-agent/` and look for `registered worker`.
- Alpha Slider returns 500 → `MOSS_PROJECT_KEY` missing in Vercel env.
- `@Mossaic` doesn't respond → Slack bot isn't in the channel,
  `SLACK_KNOWLEDGE_CHANNEL_ID` is wrong, or the `mossaic-admin`
  systemd service isn't running on the droplet (check
  `systemctl status mossaic-admin` over SSH).

---

## You're live

Mossaic is running. The public voice demo answers questions from the
Moss-seeded knowledge base, the Alpha Slider lets prospects feel the
BM25↔vector tradeoff in real time, and the admin surface lets you
(or anyone in `#knowledge-mgmt`) add, query, and inspect the index
through natural-language Slack messages backed by whatever LLM you
set in `ADMIN_LLM_MODEL`.

### Post-launch hygiene

- **Monitor.** `journalctl -u mossaic-admin -f` on the droplet for
  the admin gateway; `docker compose logs -f redis` for the redis
  sidecar; `moss-agent logs` (from `voice-agent/`, or anywhere the
  CLI is installed and logged in) for the voice agent; Vercel
  dashboard for web/.
- **Rotate.** Anthropic/Moss/Slack tokens every 90 days. Re-encrypt
  `.env` → `.env.enc` → push → re-run `./scripts/bootstrap.sh` on
  the droplet.
- **Iterate.** Add or update docs in your Moss index through the
  Moss dashboard or SDK; the agent will pick up the changes on its
  next `load_index()` (next session).

### Where to go next

- [`docs/rationale.md`](./rationale.md) — the "why" doc for moss.dev
- [`docs/system-design.md`](./system-design.md) — architecture + Mermaid diagram
- [`docs/workflows.md`](./workflows.md) — user-flow diagrams
- [`docs/deploy.md`](./deploy.md) — deep deploy walkthrough, alternatives, sops pattern
- [`docs/slack-setup.md`](./slack-setup.md) — Slack app troubleshooting
