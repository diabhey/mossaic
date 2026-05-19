# Deployment

Mossaic has three surfaces and each one deploys independently. This
doc covers all three, with **two paths for the admin surface**: the
automated argus TUI flow and the fully manual host-systemd flow.

| Surface | Deploy target | Path |
|---|---|---|
| `web/` | Vercel | [§ Web](#web--vercel) |
| `voice-agent/` (primary) | Moss platform | [§ Voice agent](#voice-agent--moss-managed-deploy) |
| `voice-agent-livekit/` (secondary) | LiveKit Cloud | [§ Voice agent (LiveKit Cloud)](#voice-agent-livekit--livekit-cloud) |
| `admin/` | Your own VM (argus-driven or manual) | [§ Admin](#admin--with-argus) / [§ manual](#admin--without-argus) |

---

## Prerequisites (shared)

You need these before any surface deploys:

- A Moss project: `MOSS_PROJECT_ID`, `MOSS_PROJECT_KEY`, `MOSS_INDEX_NAME`
- A Moss voice agent configured on the platform dashboard: `MOSS_VOICE_AGENT_ID`
- An API key for whichever concierge LLM you pick (`ADMIN_LLM_MODEL`):
  `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GOOGLE_API_KEY`, `GROQ_API_KEY`,
  or `OLLAMA_BASE_URL` for a local model
- A Slack app with Socket Mode enabled - see
  [`docs/slack-setup.md`](./slack-setup.md) for the manifest + walkthrough
- A Neon Postgres read-only connection string: `DATABASE_URL`

The full list lives in `.env.example` at the repo root.

---

## Web - Vercel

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
2. Set the **root directory** to `web/` - the repo is a monorepo, so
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
   Node runtime - no configuration needed.

No LiveKit, Deepgram, OpenAI, or Cartesia keys - the voice runtime
lives on the Moss platform and the web tier only mints tokens against
it via `@moss-tools/voice-server`, which is pure JS.

### Why not Cloudflare Workers

Cloudflare Workers (via `@opennextjs/cloudflare`) was the original
plan but was deferred: `@moss-dev/moss-core@0.8.7` ships napi-rs
native Node addons (`.node` files) with no published WASI variant,
and CF Workers' V8 isolate runtime cannot load them - even with
`nodejs_compat`. Vercel's Node runtime handles the bindings
transparently and is free for the showcase's traffic level. Revisit
if Moss ships a WASI/pure-JS build of `moss-core`.

---

## Voice agent - Moss-managed deploy

The voice agent is a `MossAgentSession`-hosted Python worker. It ships
to Moss-managed infrastructure via the `moss-agent` CLI, which lives
in a **separate** package from `moss-voice-agent-manager`
(`moss-agent-cli`) - `uv sync` inside `voice-agent/` won't give you a
`moss-agent` binary, so install it as a user-level tool.

At runtime the worker holds a long-lived WebSocket out to the Moss
voice runtime (`MossConfig.from_platform()` → `platform_ws_url`), and
the browser widget meets it inside a LiveKit room hosted by Moss. No
inbound ports, no droplet, no container you have to host. The web
tier on Vercel mints the LiveKit access token; Moss runs the worker.

### Dockerfile

`moss-agent deploy` wraps `lk agent deploy`, which requires a local
`Dockerfile` + `.dockerignore` as the build recipe it ships to Moss's
remote builder. Both files are committed in `voice-agent/`. Two
deviations from the stock `lk agent dockerfile` template - do not
regenerate without re-applying these:

- **Base image is `trixie-slim`, not `bookworm-slim`.** `bookworm`
  ships glibc 2.36; `inferedge-moss-core==0.8.7` only publishes
  `manylinux_2_38` wheels, so the template fails at `uv sync` with
  "doesn't have a source distribution or wheel for the current
  platform". `trixie` (Debian 13, glibc 2.41) resolves it.
- **No `RUN uv run agent.py download-files` step.** The template
  pre-downloads ML models at build time, but `agent.py` calls
  `MossConfig.from_platform()` at module import, which requires
  runtime secrets that aren't available during the build. The
  step fails with `RuntimeError: Missing MOSS_PROJECT_ID or
  MOSS_PROJECT_KEY`. Models download on first cold start instead;
  the tradeoff is a slightly slower first invocation.

If you need to regenerate (e.g., after an `lk` upgrade ships a new
template), use `lk agent dockerfile --overwrite` and re-apply both
changes before deploying.

### Deploy

```bash
cd voice-agent

# 1. Populate .env with the four Moss values. This is the same file
#    `agent.py` loads via python-dotenv.
cp .env.example .env
$EDITOR .env
# MOSS_PROJECT_ID, MOSS_PROJECT_KEY, MOSS_INDEX_NAME, MOSS_VOICE_AGENT_ID

# 2. Install the CLI. `moss-agent-cli` is a separate dist from
#    `moss-voice-agent-manager` - this is the gotcha.
uv tool install moss-agent-cli

# 3. Make sure requirements.txt is current - this is what moss-agent
#    deploy feeds to its build step. It's committed in the repo and
#    regenerated from uv.lock.
uv export --format requirements-txt --no-hashes --no-emit-project \
  -o requirements.txt

# 4. Deploy. The CLI validates agent.py, uploads the directory to
#    Moss, builds the image on their side, and starts the worker.
./deploy.sh deploy
```

`voice-agent/deploy.sh` is a thin wrapper that sources `.env` into the
environment and execs `moss-agent "$@"` - it exists because the CLI
itself doesn't auto-load `voice-agent/.env`. If you'd rather skip the
wrapper, export the vars yourself:

```bash
set -a && source .env && set +a && moss-agent deploy
```

Either form works for any `moss-agent` subcommand (`deploy`, `logs`,
`status`, …).

The first deploy takes a minute or two for the image build. Follow-up
deploys are faster.

### Push runtime secrets

`moss-agent deploy` ships **code only**. The runtime worker reads env
vars from LiveKit's secret store, not from the local `.env` - that
file is consumed by the CLI on your machine, not by the deployed
agent. After the first deploy, and any time you add a new env var to
`agent.py`, push the secrets through `lk`:

```bash
# from voice-agent/
lk agent list                                    # note the agent ID (CA_...)
lk agent update-secrets \
  --id CA_xxxxxxxxxxxx \
  --secrets-file .env \
  --ignore-empty-secrets
```

`--ignore-empty-secrets` skips unset keys in `.env`. `--overwrite`
lets you update values that were already pushed. Without this step
the worker starts but crashes on the first live session with
`RuntimeError: <KEY> not set`.

The Moss platform auto-injects `MOSS_PROJECT_ID/KEY/VOICE_AGENT_ID`
for you. Everything else `agent.py` reads (`MOSS_INDEX_NAME`,
`DATABASE_URL`, provider keys like `DEEPGRAM_API_KEY` /
`CARTESIA_API_KEY`) has to be pushed explicitly.

### Verify

```bash
moss-agent logs
```

Tail should show:

```
Moss index '<name>' loaded - queries will be sub-10ms
registered worker ...
```

…then the worker sits idle waiting for room dispatches. That's the
steady state - same behavior as a LiveKit agent anywhere, just on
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
`agent.py start` is the production entry point that `moss-agent
deploy` invokes on Moss-managed infra. Both subcommands come from
the underlying `livekit-agents` CLI that `moss-voice-agent-manager`
re-exports - `MossAgentSession` resolves STT/LLM/TTS from the
platform either way. Hit Ctrl-C when you see `registered worker`;
the real deploy is `moss-agent deploy`, not this.

### Re-deploying (pushing a code change)

```bash
cd voice-agent
uv export --format requirements-txt --no-hashes --no-emit-project \
  -o requirements.txt    # only if deps changed
moss-agent deploy
```

`moss-agent deploy` replaces the running worker on Moss's side. There
is no separate restart or rolling-deploy step - the CLI handles it.

---

## Voice agent (LiveKit Cloud)

`voice-agent-livekit/` is the secondary voice-agent path. Same Moss
retrieval, same Neon logging schema, same data-channel payload as the
primary `voice-agent/`. What differs:

- Uses the raw LiveKit `AgentSession` instead of `MossAgentSession`.
- Speech-to-Text / Language Model / Text-to-Speech are explicit
  provider plugins (Deepgram, OpenAI, Cartesia) rather than resolved
  by the Moss platform.
- Deploys to LiveKit Cloud via `lk agent deploy` instead of
  `moss-agent deploy`.

Deploy:

```bash
cd voice-agent-livekit
cp .env.example .env       # populate every key
uv sync
./deploy.sh                # wraps lk agent deploy
```

Push runtime secrets to the LiveKit secret store the same way as the
primary path:

```bash
lk agent list                              # note the agent ID
lk agent update-secrets \
  --id CA_xxxxxxxxxxxx \
  --secrets-file .env \
  --ignore-empty-secrets
```

`lk agent update-secrets` triggers an automatic worker restart.

The primary and secondary paths must not be deployed against the same
web frontend simultaneously. To switch, redeploy the desired path and
flip the web token-mint route to point at the corresponding session
endpoint.

See [`../voice-agent-livekit/README.md`](../voice-agent-livekit/README.md)
for the per-component reference.

---

## Admin - with argus

`argus` is a Rust TUI for provisioning droplets and bootstrapping
services across clients. Register mossaic in
`~/.config/provision-do/openclaw-clients.json`:

```json
[
  {
    "name": "mossaic",
    "repo": "diabhey/mossaic",
    "bootstrap": "scripts/bootstrap.sh",
    "branch": "main"
  }
]
```

**Deploy topology on the droplet.** Mossaic follows the same pattern
as `diabhey/mosaic/deploy/bootstrap.sh` - OpenClaw runs as a host-level
npm-installed binary under a `mossaic-admin.service` systemd unit.
Admin and web ship with **no containers at all**; the voice agent
ships a `voice-agent/Dockerfile` that Moss's remote builder consumes,
but you never host or run that container yourself.

The full end-to-end flow:

1. **Open argus:** `argus` in a terminal. Press the create-droplet
   hotkey to open the wizard.
2. **Pick `mossaic` from the client list.** Argus pre-selects the
   `main` branch (via `default_branch`). Pick a droplet size, region,
   SSH key, and enabled packages - **Node 22** is load-bearing (for
   the host-level OpenClaw process). `gh`, `Starship`, and
   `shell-kit` are optional shell QoL. You can uncheck argus's
   **OpenClaw** package - that package just clones the client repo
   and runs its bootstrap, which mossaic does via
   `scripts/bootstrap.sh` anyway.
3. **Argus provisions** the droplet, runs its `setup-remote.sh` as
   root (system update, user `ab`, Node 22, age key into
   `~/.config/oc-secrets/age-key.txt`), then clones
   `git@github.com:diabhey/mossaic.git` into `/opt/openclaw/repo`.
4. **Argus invokes mossaic's bootstrap** as the `ab` user:

   ```bash
   cd /opt/openclaw/repo
   ./scripts/bootstrap.sh \
     --age-key ~/.config/oc-secrets/age-key.txt \
     --client mossaic
   ```

5. **`scripts/bootstrap.sh` runs the native deploy flow**:
   - Installs sops + age, resolves the age key, decrypts `.env.enc`
     into `.env` at the repo root (see the sops section below for
     details).
   - Sets up a user-local npm prefix at `~/.npm-global/` so global
     installs don't need sudo.
   - `npm install -g openclaw` - installs the OpenClaw CLI on the
     host at `/home/ab/.npm-global/bin/openclaw`.
   - `npm install -g pnpm@9.15.9` - pinned so every droplet uses the
     same resolver against the extension lockfiles.
   - Loops `admin/extensions/*/` and runs
     `pnpm install --prod --frozen-lockfile` in each - builds the
     extensions in place.
   - Copies `scripts/mossaic-admin.service` to
     `/etc/systemd/system/mossaic-admin.service`.
   - `systemctl daemon-reload && systemctl enable --now
     mossaic-admin.service` - starts the admin gateway.
   - Tails the journal for 3 seconds to confirm the unit is active.
6. **Verify** by posting `@Mossaic status` in your
   `#knowledge-mgmt` channel. If the concierge replies with the
   list of Moss indexes, the whole pipeline is live.

You can SSH into the droplet from argus directly (there's an SSH
hotkey in the TUI) and run `journalctl -u mossaic-admin -f` to watch
the gateway in real time.

### Re-deploying (pushing a code change)

Argus doesn't need to re-provision the droplet - just SSH in, pull,
and re-run bootstrap:

```bash
cd /opt/openclaw/repo
git pull
./scripts/bootstrap.sh \
  --age-key ~/.config/oc-secrets/age-key.txt \
  --client mossaic
```

`bootstrap.sh` is idempotent. On a re-run:

- OpenClaw, pnpm, sops, and age are all skipped if already
  installed.
- Extensions are reinstalled against the pulled lockfiles (no-op if
  nothing in `admin/extensions/*/` changed).
- The systemd unit file is re-copied and `systemctl enable --now`
  runs again, which restarts the service and picks up any changes to
  `admin/openclaw.config.json` or the extensions. This is the
  intended path for config-only changes: `git pull` →
  `./scripts/bootstrap.sh ...` → restart happens automatically.

For a config-only hotfix without a full bootstrap re-run, you can
just `sudo systemctl restart mossaic-admin` after editing the
config file in place. Not recommended unless you know the config
change is small and isolated.

---

## Admin - without argus

If you're deploying from a laptop, to a VM you already have, or to
any non-DigitalOcean host, the manual path is short. Same systemd
flow as the argus path, just with you doing the provisioning.

### 0. Target host requirements

- Ubuntu/Debian (the systemd unit assumes `/etc/systemd/system/` and
  `journalctl`; any systemd-based Linux should work)
- **Node.js 22** - `curl -fsSL https://deb.nodesource.com/setup_22.x
  | sudo -E bash - && sudo apt-get install -y nodejs`
- Git, plus an SSH key that can clone `diabhey/mossaic` (or HTTPS
  access, which `bootstrap.sh` prefers)
- `sudo` without a password for the bootstrap user (the script runs
  `sudo systemctl daemon-reload` and `sudo cp` to
  `/etc/systemd/system/`)
- Outbound network to Slack, Moss, Anthropic/OpenAI/Google/Groq
  (whichever provider you've picked for `ADMIN_LLM_MODEL`), Neon, and
  the npm registry
- No inbound ports need to be open - admin runs Slack Socket Mode

### 1. Clone the repo

```bash
sudo mkdir -p /opt/openclaw
sudo chown "$USER":"$USER" /opt/openclaw
git clone https://github.com/diabhey/mossaic.git /opt/openclaw/repo
cd /opt/openclaw/repo
```

The path `/opt/openclaw/repo` matches argus's convention. The admin
gateway runs with `HOME=/opt/openclaw/data` (see
`scripts/mossaic-admin.service`); `bootstrap.sh` materializes
`/opt/openclaw/data/.openclaw/openclaw.json` (copied from
`admin/openclaw.config.json`) plus a `workspace/` directory with
`extensions/` and `agents/` symlinked back to the repo. If you want a
different repo path, edit the unit file's `EnvironmentFile` line and
the symlink targets in `bootstrap.sh` before running it.

### 2. Populate `.env`

Copy the template and fill it in:

```bash
cp .env.example .env
$EDITOR .env
chmod 600 .env
```

Required values for the admin surface:

```bash
MOSS_PROJECT_ID=
MOSS_PROJECT_KEY=
MOSS_INDEX_NAME=
ADMIN_LLM_MODEL=openai/gpt-4o-mini
OPENAI_API_KEY=                    # or ANTHROPIC_API_KEY / GOOGLE_API_KEY / GROQ_API_KEY
DATABASE_URL=                      # Neon
SLACK_APP_TOKEN=xapp-...
SLACK_BOT_TOKEN=xoxb-...
SLACK_KNOWLEDGE_CHANNEL_ID=C0123456789
```

If you're setting this up on a fresh VM and want to keep secrets out
of shell history, `scp .env your-host:/opt/openclaw/repo/.env` from a
trusted machine is the tidiest path. Make sure the file ends up
`chmod 600`.

### 3. Boot

```bash
./scripts/bootstrap.sh --age-key /path/to/age-key.txt --client mossaic
```

The `--age-key` flag points at your age private key for sops
decryption. See the [Sops path](#sops-encrypted-env) below - it's the
canonical pattern used by `diabhey/mosaic` and
`diabhey/openclaw-deploy`, and argus is pre-wired for it. If you
don't want sops at all, you can put a pre-populated `.env` at
`/opt/openclaw/repo/.env` before running bootstrap and the script
will skip the decrypt step.

`bootstrap.sh` is the single source of truth for what runs on the
droplet. The admin gateway is host-level systemd - no containers,
no sidecars.

### 4. Verify

```bash
systemctl status mossaic-admin    # should show "active (running)"
journalctl -u mossaic-admin -n 50 --no-pager
```

The admin journal should show:

```text
[moss-knowledge] registered (project: proj_..., index: ..., searchMode: default, scoreThreshold: 0)
[moss-knowledge] service started (project: proj_..., index: ..., autoIndex: false)
Slack socket-mode connection established
```

Post `@Mossaic status` in your Slack knowledge channel. If the bot
replies with a Moss index listing, you're live.

### 5. Updating

```bash
cd /opt/openclaw/repo
git pull
./scripts/bootstrap.sh --age-key /path/to/age-key.txt --client mossaic
```

The `mossaic-admin.service` systemd unit gets re-enabled by
bootstrap, which restarts it and picks up config/extension changes.
Rate-limit state is in-process and resets across restarts - that's
fine for the per-minute sliding window.

### 6. Stopping / tearing down

```bash
sudo systemctl stop mossaic-admin        # stop admin gateway
sudo systemctl disable mossaic-admin     # prevent start on boot
sudo rm /etc/systemd/system/mossaic-admin.service
sudo systemctl daemon-reload

# Optional: remove the host-installed OpenClaw + pnpm
npm uninstall -g openclaw pnpm
```

---

## Sops-encrypted env

This is the canonical pattern used by every argus client - matches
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
other two client repos. The file is safe to commit - it contains only
the public key.

### One-time setup (on the machine that holds the age private key)

```bash
# Generate an age key pair if you don't already have one. The private
# key stays local - never commit it. The public key is the recipient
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

The resulting `.env.enc` looks like mosaic's - comments preserved as
`#ENC[...]` lines, each `KEY=ENC[...]` value encrypted individually, a
sops metadata block at the bottom pinning the version and recipient.

### On the target host - via argus

Argus's `setup-remote.sh` already writes the age private key to
`/home/ab/.config/oc-secrets/age-key.txt` on the freshly-provisioned
droplet before it invokes the bootstrap. You don't do anything
special - just pick `mossaic` in the argus wizard, and argus passes
the correct flag:

```
./scripts/bootstrap.sh \
  --age-key ~/.config/oc-secrets/age-key.txt \
  --client mossaic
```

### On the target host - manual path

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

The bootstrap installs `sops` (v3.9.4) and `age` (v1.2.1) itself - you
don't need to pre-install them on the host.

---

## Troubleshooting

### Voice agent

**Agent crashes mid-session with `RuntimeError: <KEY> not set`**
(e.g. `MOSS_INDEX_NAME not set`) - secrets aren't in LiveKit's
secret store. `moss-agent deploy` never pushes `.env`; you have to
do it separately. `lk agent secrets --id CA_xxx` lists what's
currently there; `lk agent update-secrets --id CA_xxx
--secrets-file .env --ignore-empty-secrets` pushes the rest. Add
`--overwrite` if you're rotating a value.

**Deploy fails with `unable to deploy agent: an error occurred while
building your agent`, no `[build N/M]` stages in output** -
`Dockerfile` or `.dockerignore` is missing from `voice-agent/`.
`lk agent deploy` aborts before reaching the remote builder when
the build context has no recipe. Regenerate with `lk agent
dockerfile` and re-apply the two mossaic-specific deviations (see
[Dockerfile](#dockerfile) above).

**Build fails at `uv sync --locked` with "Distribution
`inferedge-moss-core` ... doesn't have a source distribution or
wheel for the current platform"** - `Dockerfile` is on `bookworm-
slim` (glibc 2.36). `inferedge-moss-core==0.8.7` only ships
`manylinux_2_38` wheels. Switch the base image to `trixie-slim`.

**Build fails at `RUN uv run "agent.py" download-files` with
`RuntimeError: Missing MOSS_PROJECT_ID or MOSS_PROJECT_KEY`** -
`agent.py` calls `MossConfig.from_platform()` at module import, and
Moss secrets aren't available during the remote build. Delete the
`download-files` RUN step from the `Dockerfile`; models will
download on the first cold start instead.

**`no agent deployments found` when running `moss-agent logs`
immediately after a successful deploy** - LiveKit's logs API takes
~30–60s to catch up with a new deploy. Wait and retry. If it
persists for several minutes the deploy actually failed silently;
check `moss-agent logs --log-type build` for build-side errors.

### Admin

**`permission denied (publickey)` when cloning** - the host's SSH
key isn't registered with the `diabhey/mossaic` repo. On argus-
provisioned droplets this is automatic via `gh ssh-key add`. For
manual hosts, generate a key, register it with GitHub, and retry
the clone.

**`moss-knowledge` plugin crashes on start with a type error** -
you're on an older OpenClaw. The plugin pins `openclaw >=2026.4.14`;
upgrade with `npm install -g openclaw@latest` on the droplet, then
`pnpm install --prod --frozen-lockfile` inside
`admin/extensions/moss-knowledge/`, then
`sudo systemctl restart mossaic-admin`.

**Bot stays silent in Slack** - check the allowlist. The config
resolves `${SLACK_KNOWLEDGE_CHANNEL_ID}` at boot; if that env var is
unset or points at a different channel, the gateway ignores messages.

**Concierge says "I don't have access to the moss_index tool"** -
`moss-knowledge` didn't register. Check
`journalctl -u mossaic-admin -n 200` for the
`moss-knowledge: registered (project: ...)` line. Common causes:
wrong `MOSS_PROJECT_ID`/`MOSS_PROJECT_KEY`, or the plugin wasn't
installed on the host (`pnpm install --prod --frozen-lockfile` in
`admin/extensions/moss-knowledge/`).

**Out-of-memory on a small droplet** - the first-boot host-level
installs (`npm install -g openclaw`, `npm install -g pnpm`, and
`pnpm install` across every extension) peak around 800 MB. A 1 GB
droplet is tight and can OOM during `pnpm install` for the larger
extensions; use a **2 GB droplet** for the initial bootstrap. After
the first bootstrap completes, runtime memory is ~400 MB for the
mossaic-admin process itself - 1 GB is fine for ongoing operation if
you downgrade post-bootstrap.
