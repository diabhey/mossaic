# Deployment

Mossaic has three surfaces and each one deploys independently. This
doc covers all three, with **two paths for the admin surface**: the
automated argus TUI flow and the fully manual Docker-Compose-on-a-VM
flow.

| Surface | Deploy target | Path |
|---|---|---|
| `web/` | Cloudflare Workers (via OpenNext) — blocked, see below | [§ Web](#web--cloudflare-workers-via-opennext) |
| `voice-agent/` | Moss platform | [§ Voice agent](#voice-agent--moss-platform) |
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

## Web — Cloudflare Workers (via OpenNext)

Target: Cloudflare Workers using
[`@opennextjs/cloudflare`](https://www.npmjs.com/package/@opennextjs/cloudflare),
matching the pattern used by `diabhey/diabhey.com` (see
`diabhey.com/wrangler.toml` + `diabhey.com/open-next.config.ts`).

### The blocker (read before deploying)

`web/app/actions.ts` currently imports `@moss-dev/moss` for the Alpha
Slider hybrid-search server action. That package pulls in
`@moss-dev/moss-core@0.8.7`, which ships **napi-rs native Node
addons** (`js-binding.darwin-arm64.node`, `.linux-x64-gnu.node`, etc.)
and has no functional WASI fallback (`@moss-dev/moss-core-wasm32-wasi`
is referenced in the loader but not published to npm).

Cloudflare Workers is a V8 isolate runtime and **cannot load `.node`
files even with `nodejs_compat`** — that flag polyfills Node built-ins
like `fs`/`path`, not native addons. So importing `@moss-dev/moss` at
all from a Worker throws at module-load time, because moss-core's
`index.js` unconditionally throws if no binding loads, and the SDK's
`MossClient` constructor instantiates `new IndexManager(...)` +
`new ManageClient(...)` (both native) on every instance.

`@moss-tools/voice-server` (used by the token-mint route at
`web/app/api/connection-details/route.ts`) is **pure JS — no native
bindings** — so that route is safe on Workers today. Only the Alpha
Slider server action is blocked.

### The path forward (Option 1 — recommended)

Bypass the SDK for the query path and call Moss's cloud endpoint
directly via `fetch()`:

```ts
// web/app/actions.ts (sketch)
"use server";

const MOSS_QUERY_URL = process.env.MOSS_QUERY_URL!;   // e.g. https://api.moss.dev/query

export async function searchMoss(query: string, opts: { topK?: number; alpha?: number } = {}) {
  const res = await fetch(MOSS_QUERY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query,
      indexName: process.env.MOSS_INDEX_NAME,
      projectId: process.env.MOSS_PROJECT_ID,
      projectKey: process.env.MOSS_PROJECT_KEY,
      topK: opts.topK ?? 10,
      // alpha: opts.alpha,   // TODO: confirm field name with Moss team
    }),
  });
  if (!res.ok) throw new Error(`moss query failed: ${res.status}`);
  return (await res.json()) as { docs: Array<{ id: string; score: number; text: string; metadata?: Record<string, string> }>; timeTakenInMs: number; query: string };
}
```

The field shape is derived from reading the obfuscated SDK dist
(`web/node_modules/.pnpm/@moss-dev+moss@1.0.0/.../dist/index.esm.js`).
The cloud path in the SDK already uses plain `fetch()` with
`Content-Type: application/json` and a body containing
`{ query, indexName, projectId, projectKey, topK, queryEmbedding? }`.
The field for hybrid weighting (`alpha`) isn't visible in the cloud
request, only in the local-index path — that's an open question for
the Moss team: does the cloud endpoint support `alpha`, or is it a
local-index-only knob in v1?

**Two things needed before this can land:**

1. The production value of `CLOUD_API_MANAGE_URL` (a constant baked
   into the native moss-core binding). Either ask Moss for the public
   HTTP endpoint, or run `node -e "console.log(require('@moss-dev/moss-core').CLOUD_API_MANAGE_URL)"`
   on any Node-capable host and commit the result as `MOSS_QUERY_URL`
   in `.env`.
2. Confirmation from the Moss team that the cloud `/query` endpoint
   accepts an `alpha` parameter — otherwise the slider has to stay on
   the default BM25/vector mix and the "drag between keyword and
   semantic" UX has to be rethought.

Alternative options if Option 1 doesn't fly:

- **Option 2** — deploy web/ to a Node-capable runtime (Vercel, Fly,
  a VM) instead of CF Workers. Simplest, contradicts the CF directive.
- **Option 3** — split web/: voice widget on Workers, slider server
  action on a tiny Node backend. Adds a hop.
- **Option 4** — wait for Moss to ship a pure-JS or WASI build of
  moss-core. Right answer long-term; blocks today.

### When the blocker clears — the actual deploy

Mirror the diabhey.com OpenNext pattern. The three files web/ needs:

**`web/wrangler.toml`** (worker manifest):

```toml
name = "mossaic-web"
main = ".open-next/worker.js"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

[assets]
directory = ".open-next/assets"
binding = "ASSETS"
```

**`web/open-next.config.ts`** (minimal):

```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare/config";
export default defineCloudflareConfig({});
```

**`web/package.json` additions:**

```jsonc
{
  "scripts": {
    "pages:build": "opennextjs-cloudflare build",
    "preview": "pnpm pages:build && wrangler dev",
    "deploy": "pnpm pages:build && opennextjs-cloudflare deploy"
  },
  "devDependencies": {
    "@opennextjs/cloudflare": "^1.17.1",
    "wrangler": "^3"
  }
}
```

Then:

```bash
cd web
pnpm install
wrangler login
pnpm deploy
```

Secrets go in as Worker secrets, not plaintext vars:

```bash
wrangler secret put MOSS_PROJECT_ID
wrangler secret put MOSS_PROJECT_KEY
wrangler secret put MOSS_INDEX_NAME
wrangler secret put MOSS_VOICE_AGENT_ID
wrangler secret put MOSS_QUERY_URL
```

The included `web/Dockerfile` stays in the tree as a self-hosting
fallback — useful for Option 2, or for running web/ alongside the
admin stack on the same droplet during development.

---

## Voice agent — Moss platform

The voice agent is a `MossAgentSession` worker. It registers with the
Moss platform at boot and picks up jobs as rooms are created. Deploy
is a one-liner via the `moss-agent` CLI that ships with the
`moss-voice-agent-manager` package:

```bash
cd voice-agent
uv sync                  # first time: resolve deps
uv run moss-agent deploy
```

Stream logs:

```bash
uv run moss-agent logs
uv run moss-agent logs --log-type build
```

Inspect transcripts:

```bash
uv run moss-agent transcripts list --period 3d
uv run moss-agent transcripts download --session-id <id>
```

The `voice-agent/Dockerfile` is, again, a self-hosting fallback. The
first-class path is the Moss-managed runtime.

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
