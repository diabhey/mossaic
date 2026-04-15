# Deployment

Mossaic has three surfaces and each one deploys independently. This
doc covers all three, with **two paths for the admin surface**: the
automated argus TUI flow and the fully manual Docker-Compose-on-a-VM
flow.

| Surface | Deploy target | Path |
|---|---|---|
| `web/` | Vercel | [§ Web](#web--vercel) |
| `voice-agent/` | Moss platform | [§ Voice agent](#voice-agent--moss-managed-deploy) |
| `admin/` | Your own VM (argus-driven or manual) | [§ Admin](#admin--with-argus) / [§ manual](#admin--without-argus) |

---

## Prerequisites (shared)

You need these before any surface deploys:

- A Moss project: `MOSS_PROJECT_ID`, `MOSS_PROJECT_KEY`, `MOSS_INDEX_NAME`
- A Moss voice agent configured on the platform dashboard: `MOSS_VOICE_AGENT_ID`
- An API key for whichever concierge LLM you pick (`ADMIN_LLM_MODEL`):
  `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GOOGLE_API_KEY`, `GROQ_API_KEY`,
  or `OLLAMA_BASE_URL` for a local model
- A Slack app with Socket Mode enabled — see
  [`docs/slack-setup.md`](./slack-setup.md) for the manifest + walkthrough
- A Neon Postgres read-only connection string: `DATABASE_URL`

The full list lives in `.env.example` at the repo root.

---

## Web — Vercel

Standard Next.js 16 deploy. Vercel's free tier is enough for the
showcase and Moss is on the hook for any upgrades, so there's no
reason to over-think this.

### CLI path (first deploy)

```bash
cd web
vercel link              # link the project (prompts for team + name)
vercel env add MOSS_PROJECT_ID production
vercel env add MOSS_PROJECT_KEY production
vercel env add MOSS_INDEX_NAME production
vercel env add MOSS_VOICE_AGENT_ID production
vercel --prod
```

### GitHub integration path (recommended for ongoing work)

1. Import `diabhey/mossaic` on <https://vercel.com/new>.
2. Set the **root directory** to `web/` — the repo is a monorepo, so
   Vercel needs to build from inside `web/`, not the repo root.
3. Framework preset: **Next.js** (auto-detected).
4. Set these env vars in the Vercel project settings → Environment
   Variables, scoped to `Production` (and `Preview` if you want
   preview deployments):

   ```
   MOSS_PROJECT_ID
   MOSS_PROJECT_KEY          ← mark as sensitive
   MOSS_INDEX_NAME
   MOSS_VOICE_AGENT_ID
   ```

5. Push to `main` and Vercel auto-builds, runs `next build`, and
   deploys. `actions.ts` (the Alpha Slider Moss server action) and
   `/api/connection-details` (the `@moss-tools/voice-server` token
   mint) deploy as Vercel serverless functions. The native
   `@moss-dev/moss-core` bindings work out of the box on Vercel's
   Node runtime — no configuration needed.

No LiveKit, Deepgram, OpenAI, or Cartesia keys — the voice runtime
lives on the Moss platform and the web tier only mints tokens against
it via `@moss-tools/voice-server`, which is pure JS.

The included `web/Dockerfile` stays in the tree as a self-hosting
fallback — useful for running web/ alongside the admin stack on the
same droplet during development, or for a future pivot to
Fly/Render/anywhere-with-Node.

### Why not Cloudflare Workers

Cloudflare Workers (via `@opennextjs/cloudflare`) was the original
plan but was deferred: `@moss-dev/moss-core@0.8.7` ships napi-rs
native Node addons (`.node` files) with no published WASI variant,
and CF Workers' V8 isolate runtime cannot load them — even with
`nodejs_compat`. Vercel's Node runtime handles the bindings
transparently and is free for the showcase's traffic level. Revisit
if Moss ships a WASI/pure-JS build of `moss-core`.

---

## Voice agent — Moss-managed deploy

The voice agent is a `MossAgentSession`-hosted Python worker. It ships
to Moss-managed infrastructure via the `moss-agent` CLI, which lives
in a **separate** package from `moss-voice-agent-manager`
(`moss-agent-cli`) — `uv sync` inside `voice-agent/` won't give you a
`moss-agent` binary, so install it as a user-level tool.

At runtime the worker holds a long-lived WebSocket out to the Moss
voice runtime (`MossConfig.from_platform()` → `platform_ws_url`), and
the browser widget meets it inside a LiveKit room hosted by Moss. No
inbound ports, no droplet, no container you have to host. The web
tier on Vercel mints the LiveKit access token; Moss runs the worker.

### Deploy

```bash
cd voice-agent

# 1. Populate .env with the four Moss values. This is the same file
#    `agent.py` and `build_index.py` load via python-dotenv.
cp .env.example .env
$EDITOR .env
# MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID

# 2. Install the CLI. `moss-agent-cli` is a separate dist from
#    `moss-voice-agent-manager` — this is the gotcha.
uv tool install moss-agent-cli

# 3. Make sure requirements.txt is current — this is what moss-agent
#    deploy feeds to its build step. It's committed in the repo and
#    regenerated from uv.lock.
uv export --format requirements-txt --no-hashes --no-emit-project \
  -o requirements.txt

# 4. Deploy. The CLI validates agent.py, uploads the directory to
#    Moss, builds the image on their side, and starts the worker.
moss-agent deploy
```

The first deploy takes a minute or two for the image build. Follow-up
deploys are faster.

### Verify

```bash
moss-agent logs
```

Tail should show:

```
Moss index '<name>' loaded — queries will be sub-10ms
registered worker ...
```

…then the worker sits idle waiting for room dispatches. That's the
steady state — same behavior as a LiveKit agent anywhere, just on
Moss's hosts instead of yours. Ctrl-C the log stream; the worker
keeps running.

### Local smoke test

Optional but cheap before the first managed deploy. The worker will
register against Moss's runtime from your laptop just fine:

```bash
cd voice-agent
cp .env.example .env      # if you haven't already
uv sync
uv run python agent.py dev
```

`agent.py dev` runs the worker in foreground mode with hot reload.
`agent.py start` (the Dockerfile CMD, see below) runs in prod mode.
Both subcommands come from the underlying `livekit-agents` CLI that
`moss-voice-agent-manager` re-exports — `MossAgentSession` resolves
STT/LLM/TTS from the platform either way. Hit Ctrl-C when you see
`registered worker`; the real deploy is `moss-agent deploy`, not this.

### Re-deploying (pushing a code change)

```bash
cd voice-agent
uv export --format requirements-txt --no-hashes --no-emit-project \
  -o requirements.txt    # only if deps changed
moss-agent deploy
```

`moss-agent deploy` replaces the running worker on Moss's side. There
is no separate restart or rolling-deploy step — the CLI handles it.

### Alternate hosts (Docker fallback)

`voice-agent/Dockerfile` stays in the tree as a self-hosting fallback,
same as `web/Dockerfile` is for Vercel. If `moss-agent deploy` is
unavailable (Moss-side outage, private cloud, whatever), you can build
the container and run `python agent.py start` anywhere Docker +
outbound network to `platform_ws_url` works — any VM, Fly.io, a
second droplet, Kubernetes. Same container, same env vars, same
behavior. Just mount the `voice-agent/.env` into the container and
set `restart: unless-stopped`. The first-class path is
`moss-agent deploy`; Docker is the escape hatch.

---

## Admin — with argus

`argus` is a Rust TUI for provisioning droplets and bootstrapping
services across clients. Mossaic is registered as a client in
`~/.config/argus/clients.json`:

```json
"mossaic": {
  "repo": "diabhey/mossaic",
  "bootstrap": "scripts/bootstrap.sh",
  "description": "Voice-first Moss + OpenClaw showcase (admin surface only)",
  "default_branch": "main"
}
```

The full end-to-end flow:

1. **Open argus:** `argus` in a terminal. Press the create-droplet
   hotkey to open the wizard.
2. **Pick `mossaic` from the client list.** Argus pre-selects the
   `main` branch (via `default_branch`). Pick a droplet size, region,
   SSH key, and enabled packages — the `Docker`, `Node.js 22`,
   `OpenClaw`, and `shell-kit` defaults are correct for mossaic.
3. **Argus provisions** the droplet, runs `scripts/setup-remote.sh`
   as root (system update, user `ab`, Docker, Node, gh, age key into
   `~/.config/oc-secrets/age-key.txt`), then clones
   `git@github.com:diabhey/mossaic.git` into `/opt/openclaw/repo`.
4. **Argus invokes mossaic's bootstrap** as the `ab` user:

   ```
   cd /opt/openclaw/repo
   ./scripts/bootstrap.sh \
     --age-key ~/.config/oc-secrets/age-key.txt \
     --client mossaic
   ```

5. **`scripts/bootstrap.sh` resolves `.env`** — see the env resolution
   section below — then runs `docker compose build admin && docker
   compose up -d admin redis`. When it finishes, the admin OpenClaw
   gateway is live on the droplet, connected to Slack over Socket
   Mode, and pointed at your Moss index.

6. **Verify** by posting `@Mossaic status` in your
   `#knowledge-mgmt` channel. If you see the list of Moss indexes,
   the whole pipeline is live.

You can SSH into the droplet from argus directly (there's an SSH
hotkey in the TUI) and run `docker compose logs -f admin` from
`/opt/openclaw/repo` to watch the gateway in real time.

### Re-deploying (pushing a code change)

Argus doesn't need to re-provision the droplet — just SSH in, pull,
and re-run bootstrap:

```bash
cd /opt/openclaw/repo
git pull
./scripts/bootstrap.sh \
  --age-key ~/.config/oc-secrets/age-key.txt \
  --client mossaic
```

`docker compose up -d admin redis` is idempotent: if the image hasn't
changed nothing restarts; if it has, only the admin container
recreates.

---

## Admin — without argus

If you're deploying from a laptop, to a VM you already have, or to
any non-DigitalOcean host, the manual path is short.

### 0. Target host requirements

- Ubuntu/Debian (or any Docker-capable Linux — the Dockerfile is
  Alpine-friendly)
- Docker Engine + `docker compose` v2 (the plugin, not legacy
  `docker-compose`)
- Git, plus an SSH key that can clone `diabhey/mossaic`
- Outbound network to Slack, Moss, Anthropic/OpenAI/Google/Groq
  (whichever provider you've picked for `ADMIN_LLM_MODEL`), and Neon
- No inbound ports need to be open — admin runs Slack Socket Mode

### 1. Clone the repo

```bash
sudo mkdir -p /opt/mossaic
sudo chown "$USER":"$USER" /opt/mossaic
git clone git@github.com:diabhey/mossaic.git /opt/mossaic
cd /opt/mossaic
```

### 2. Populate `.env`

Copy the template and fill it in:

```bash
cp .env.example .env
$EDITOR .env
```

Required values for the admin surface:

```
MOSS_PROJECT_ID=
MOSS_PROJECT_KEY=
MOSS_INDEX_NAME=
ADMIN_LLM_MODEL=anthropic:claude-sonnet-4-20250514
ANTHROPIC_API_KEY=              # or OPENAI_API_KEY / GOOGLE_API_KEY / GROQ_API_KEY
DATABASE_URL=                   # Neon, read-only role
REDIS_URL=redis://redis:6379    # compose default
SLACK_APP_TOKEN=xapp-...
SLACK_BOT_TOKEN=xoxb-...
SLACK_KNOWLEDGE_CHANNEL_ID=C0123456789
```

If you're setting this up on a fresh VM and want to keep secrets out
of shell history, `scp .env your-host:/opt/mossaic/.env` from a
trusted machine is the tidiest path. Make sure the file ends up
`chmod 600`.

### 3. Boot

You have two equivalent ways to run the same commands:

**Option A — run the bootstrap script directly**, which does the
same thing argus runs:

```bash
./scripts/bootstrap.sh --client mossaic
```

The `--age-key` flag points at your age private key for sops
decryption. See the [Sops path](#sops-encrypted-env) below — it's the
canonical pattern used by `diabhey/mosaic` and
`diabhey/openclaw-deploy`, and argus is pre-wired for it.

**Option B — plain docker compose**, if you'd rather bypass the
script:

```bash
docker compose pull redis
docker compose build admin
docker compose up -d admin redis
```

Same result.

### 4. Verify

```bash
docker compose ps admin redis
docker compose logs -f admin
```

The admin logs should show:

```
[moss-knowledge] registered (project: proj_..., index: ..., searchMode: default, scoreThreshold: 0)
[moss-knowledge] service started (project: proj_..., index: ..., autoIndex: true)
Slack socket-mode connection established
```

Post `@Mossaic status` in your Slack knowledge channel. If the bot
replies with a Moss index listing, you're live.

### 5. Updating

```bash
cd /opt/mossaic
git pull
./scripts/bootstrap.sh --client mossaic   # OR docker compose up -d --build admin
```

Redis keeps its volume across restarts (`redis-data` named volume in
`docker-compose.yml`) so sessions and rate-limit state survive
redeploys.

### 6. Stopping / tearing down

```bash
docker compose down              # stop + remove containers, keep volumes
docker compose down -v           # stop + remove containers AND volumes
```

---

## Sops-encrypted env

This is the canonical pattern used by every argus client — matches
`diabhey/mosaic/deploy/.env.enc` and
`diabhey/openclaw-deploy/clients/diabhey-com/.env.enc` byte-for-byte
in layout and tooling. The mossaic repo ships with a `.sops.yaml` at
the root that declares the shared age recipient, so any `.env.*` file
you write will be picked up by sops automatically.

### The `.sops.yaml` config (already committed)

```yaml
creation_rules:
  - path_regex: \.env.*$
    age: age16drjvjkph89ttyy6e66az29lpqkpq2xnqp8lr307s7m2eqec3szqay6mge
```

One rule: anything matching `\.env.*$` (so `.env`, `.env.local`,
`.env.enc`, etc.) is encrypted with the same age recipient used by the
other two client repos. The file is safe to commit — it contains only
the public key.

### One-time setup (on the machine that holds the age private key)

```bash
# Generate an age key pair if you don't already have one. The private
# key stays local — never commit it. The public key is the recipient
# above (or you can swap the recipient for your own by editing .sops.yaml).
age-keygen -o ~/.config/sops/age/mossaic.txt
export SOPS_AGE_KEY_FILE=~/.config/sops/age/mossaic.txt

# Populate .env from the template with real values
cp .env.example .env
$EDITOR .env

# Encrypt into the canonical .env.enc format (dotenv in / dotenv out)
sops --encrypt \
  --input-type dotenv \
  --output-type dotenv \
  .env > .env.enc

# Scrub the plaintext and commit the sealed version
rm .env
git add .env.enc .sops.yaml
git commit -m "chore: seal env with sops+age"
```

The resulting `.env.enc` looks like mosaic's — comments preserved as
`#ENC[...]` lines, each `KEY=ENC[...]` value encrypted individually, a
sops metadata block at the bottom pinning the version and recipient.

### On the target host — via argus

Argus's `setup-remote.sh` already writes the age private key to
`/home/ab/.config/oc-secrets/age-key.txt` on the freshly-provisioned
droplet before it invokes the bootstrap. You don't do anything
special — just pick `mossaic` in the argus wizard, and argus passes
the correct flag:

```
./scripts/bootstrap.sh \
  --age-key ~/.config/oc-secrets/age-key.txt \
  --client mossaic
```

### On the target host — manual path

Put your age private key anywhere readable and pass it as
`--age-key <path>`. The bootstrap script runs:

```
SOPS_AGE_KEY_FILE=$AGE_KEY sops decrypt \
  --input-type dotenv --output-type dotenv \
  .env.enc > .env
chmod 600 .env
```

…which materializes a plain `.env` and then boots as normal. The
decrypted file stays on disk for subsequent restarts until you
manually delete it.

The bootstrap installs `sops` (v3.9.4) and `age` (v1.2.1) itself — you
don't need to pre-install them on the host.

---

## Troubleshooting

**`docker compose: command not found`** — the remote host has legacy
`docker-compose` but not the v2 plugin. Install
`docker-compose-plugin` (Ubuntu/Debian) and retry.

**`permission denied (publickey)` when cloning** — the host's SSH
key isn't registered with the `diabhey/mossaic` repo. On argus-
provisioned droplets this is automatic via `gh ssh-key add`. For
manual hosts, generate a key, register it with GitHub, and retry
the clone.

**`moss-knowledge` plugin crashes on start with a type error** —
you're on an older OpenClaw. The plugin pins `openclaw >=2026.4.14`;
upgrade with `pnpm -C admin/extensions/moss-knowledge install` or
rebuild the admin image (`docker compose build admin --no-cache`).

**Bot stays silent in Slack** — check the allowlist. The config
resolves `${SLACK_KNOWLEDGE_CHANNEL_ID}` at boot; if that env var is
unset or points at a different channel, the gateway ignores messages.

**Concierge says "I don't have access to the moss_index tool"** —
`moss-knowledge` didn't register. Check admin logs for the
`moss-knowledge: registered (project: ...)` line. Common causes:
wrong `MOSS_PROJECT_ID`/`MOSS_PROJECT_KEY`, or the plugin wasn't
built (`pnpm install` in `admin/extensions/moss-knowledge/`).

**Out-of-memory on a cheap droplet** — the `admin` container builds
from scratch on first deploy, which peaks around 1.5GB. Use at least
a 2GB droplet for the initial `docker compose build`; you can drop
to 1GB for runtime.
