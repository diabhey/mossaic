# Maintenance & tuning

Everything in this doc assumes the droplet is already live via
`scripts/bootstrap.sh` and the steady-state checks in
[`docs/deploy.md § Verify`](./deploy.md#4-verify) all pass. Use this
when you're tuning Mossaic for real traffic, hardening the attack
surface, or diagnosing something after a quiet week.

For per-component operations (rebuilding the Moss index, configuring
the Slack manifest, swapping the concierge language model) see the
README in each component directory: [`../web/README.md`](../web/README.md),
[`../voice-agent/README.md`](../voice-agent/README.md),
[`../admin/README.md`](../admin/README.md), and
[`../corpus/README.md`](../corpus/README.md).

## Routine ops

### Tail the gateway

```bash
journalctl -u mossaic-admin -f                 # follow live
journalctl -u mossaic-admin -n 200 --no-pager  # last 200 lines
journalctl -u mossaic-admin --since "1h ago"   # time-bounded
```

The admin service pipes stdout/stderr to the journal
(`scripts/mossaic-admin.service:36-37`), so `journalctl` is the only
log source.

### Redeploy a code change

```bash
cd /opt/openclaw/repo
git pull
./scripts/bootstrap.sh \
  --age-key ~/.config/oc-secrets/age-key.txt \
  --client mossaic                      # idempotent; re-renders ~/.openclaw/openclaw.json
sudo systemctl restart mossaic-admin
journalctl -u mossaic-admin -f --since "1 minute ago"
```

The `--age-key` path is argus's default; swap it for wherever your
age private key actually lives. If you have a pre-populated `.env`
at the repo root (no sops), bootstrap skips decryption and the flag
is still required but unused.

`bootstrap.sh` is idempotent - re-running it reseeds the OpenClaw
config and re-sed-substitutes `${SLACK_KNOWLEDGE_CHANNEL_ID}`. It
does not touch Neon or Moss.

**Restart semantics.** Session state lives in-process, not in Redis
(the admin surface is a single systemd unit with no external
session store by design). A `systemctl restart mossaic-admin`
therefore drops every in-flight Slack thread - users mid-turn get
no reply and have to re-ask. The per-user rate-limiter counter
resets on restart for the same reason. Prefer redeploying during
quiet hours and post a heads-up in the knowledge channel if you're
restarting during the workday.

### Healthy-boot log markers

A clean start shows all of these within the first ~10s:

```text
[moss-knowledge] registered (project: proj_..., index: ...)
[moss-knowledge] service started (...)
embedded acpx runtime backend ready
Slack socket-mode connection established
```

"embedded acpx runtime backend ready" means the concierge's in-process
agent executor passed its readiness probe - this is the line that
tells you the agent is actually ready to accept sessions, not just
that the process started.

## Hardening

### Bind mode (ACP endpoint exposure)

Current setting (`admin/openclaw.config.json:4` and
`scripts/mossaic-admin.service:30`):

```json
"bind": "lan"   // → 0.0.0.0 on all interfaces, port 18789
```

On first boot OpenClaw warns:

```text
[gateway] ⚠️ Gateway is binding to a non-loopback address.
Ensure authentication is configured before exposing to public networks.
```

Slack does not need this - Socket Mode is outbound-only. The LAN bind
only matters if something else (argus TUI, another host service, a
laptop on a VPN) calls ACP on 18789. Three ways to resolve, from most
to least hardening:

1. **Loopback-only** (recommended if nothing external calls ACP):

   ```json
   // admin/openclaw.config.json
   "bind": "loopback"
   ```
   …and update the systemd `ExecStart`:

   ```
   ExecStart=/home/ab/.npm-global/bin/openclaw gateway --bind loopback --port 18789
   ```

   Warning goes away; port 18789 is only reachable from the droplet
   itself.

2. **Tailnet** - OpenClaw has first-class `"bind": "tailnet"`
   support. Installs Tailscale on the droplet, binds to the Tailnet
   IPv4, and you reach ACP over the private mesh. No public exposure,
   identity per device.

3. **Keep LAN + firewall** - cheapest, least safe. Lock 18789 at the
   DigitalOcean cloud firewall (or `ufw`) to a single source IP/VPC.
   OpenClaw will still log the warning on every boot.

### Secrets

`.env` on the droplet is decrypted by sops at bootstrap time (see
[`deploy.md § Sops-encrypted env`](./deploy.md#sops-encrypted-env)).
Rotation steps:

- Rotate a single key: edit `.env.enc` at the repo root locally with
  `sops`, commit, `git pull` on the droplet, re-run `bootstrap.sh`,
  `systemctl restart mossaic-admin`.
- Rotate sops/age keys themselves: update `.sops.yaml`, re-encrypt,
  argus will pick up the new public key on next provision.

Never `sudo cat /opt/openclaw/repo/.env` into a chat - `journalctl`
redacts known env vars in service logs, but `cat` does not.

## Concurrency & throughput

These knobs live in `admin/openclaw.config.json`. Defaults are tuned
for a small team (≤20 active employees); bump them for larger rollouts.

| Key                                      | Current | What it does                                                                 | When to raise / lower                                  |
| ---------------------------------------- | ------- | ---------------------------------------------------------------------------- | ------------------------------------------------------ |
| `acp.maxConcurrentSessions`              | `50`    | Max sessions open gateway-wide. Above this, new sessions are rejected.       | Raise if you see "session refused" errors in logs.     |
| `agents.defaults.maxConcurrent`          | `4`     | Max concierge LLM turns running at once. Extras queue (fast, no error).      | Raise to 8–12 on a larger droplet; watch CPU + LLM $$. |
| `acp.runtime.ttlMinutes`                 | `5`     | Idle runtime TTL before the embedded executor is reaped.                     | Raise if long "think" turns get cut short.             |
| `rate-limiter.maxRequestsPerMinute`      | `30`    | Per-sender request ceiling. Above this, user sees a cooldown reply.          | Lower for public-ish channels; raise for power users.  |
| `session.dmScope`                        | `per-channel-peer` | One session per (channel, user). Alice and Bob get independent contexts.     | Don't change - shared sessions leak context.           |

### How parallel Slack traffic actually flows

Multiple employees pinging the bot at the same time:

- Each (channel, peer) gets its own session; contexts never mix.
- Up to `maxConcurrent` (4) concierge turns run truly in parallel.
- Requests 5–50 queue and get the ack reaction
  (`messages.ackReactionScope: "group-mentions"`) meaning "received,
  working on it".
- >50 active sessions → new requests refused until one drains.
- >30 requests/min from one user → rate-limited with a cooldown reply.

Within a single session, messages are serialized
(`async-lock` / `keyed-async-queue` in the OpenClaw runtime) so the
LLM never sees half-finished turns interleaved.

## moss-knowledge tuning

Config lives under `plugins.entries.moss-knowledge.config` in
`admin/openclaw.config.json`. Schema:
`admin/extensions/moss-knowledge/openclaw.plugin.json`.

| Key                   | Current        | What it does                                                        |
| --------------------- | -------------- | ------------------------------------------------------------------- |
| `searchMode`          | `default`      | `default` blends keyword + semantic; `keyword` or `semantic` force one. |
| `scoreThreshold`      | `0.3`          | Minimum similarity score. Lower → more recall, more noise.          |
| `adaptiveThreshold`   | `true`         | Loosen the threshold automatically when top results are weak.       |
| `alwaysRetrieve`      | `false`        | If true, every turn retrieves - even chit-chat. Expensive.          |
| `autoIndex`           | `false`        | Auto-index new files on disk. Off for admin - indexing is explicit. |
| `autoLoadIndex`       | `true`         | Warm the index on boot so the first query isn't cold.               |
| `chunkSize`           | `400`          | Tokens per chunk. Larger → more context per hit, fewer hits.        |
| `chunkOverlap`        | `0.1`          | 10% overlap between adjacent chunks; helps sentence-boundary hits.  |
| `cachePath`           | `/opt/openclaw/data/.moss-cache` | On-disk cache dir. Safe to delete; will be rebuilt. |

Tuning notes:

- If the concierge is returning too many irrelevant hits, raise
  `scoreThreshold` to `0.4`–`0.5` before touching anything else.
- If it's *missing* obvious matches, try `searchMode: "semantic"` or
  lower `scoreThreshold` to `0.2`.
- The cache at `cachePath` survives redeploys (it's on the host
  filesystem, not in the service working dir). Wipe it after a large
  index rebuild to avoid stale embeddings.

## Observability (when ready to turn it on)

The `opik-openclaw` plugin is currently disabled
(`admin/openclaw.config.json:147-149`). Re-enable once the sealed
`.env` has `OPIK_API_KEY` and `OPIK_BASE_URL`:

```json
"opik-openclaw": {
  "enabled": true,
  "config": {
    "apiKey": "${OPIK_API_KEY}",
    "baseUrl": "${OPIK_BASE_URL}"
  }
}
```

Opik traces every LLM call, tool call, and retrieval - useful for
debugging concierge behavior and keeping costs honest. Without it,
your only window into tool invocations is the journal.

## Neon (admin DB)

The `neon-sql` extension connects via `DATABASE_URL` in `.env`. There
is no migration system checked in - schema is seeded once via
`scripts/seed-neon.sh` and evolved ad-hoc through the concierge's
`neon_sql` tool. Before any schema change of consequence:

```bash
# on the droplet
pg_dump "$DATABASE_URL" > /opt/openclaw/data/backups/neon-$(date +%F).sql
```

Neon also snapshots automatically - recovery via the Neon console is
the faster path for accidental data loss.

## Troubleshooting checklist

Ordered by how often each one actually hits:

1. **Bot silent in Slack** → `journalctl -u mossaic-admin -n 100` and
   look for the Socket Mode line. Missing = Slack tokens wrong or
   network-blocked.
2. **`moss-knowledge` not registered** → wrong `MOSS_PROJECT_ID` /
   `MOSS_PROJECT_KEY`, or the plugin path in
   `plugins.load.paths` doesn't match what's on disk.
3. **"rate limited" replies in Slack for normal use** → lower
   traffic than expected or `maxRequestsPerMinute` too strict.
4. **Concierge "I don't have access to `<tool>`"** → missing from
   `agents.list[0].tools.allow` in the config.
5. **Schema validation errors on boot** → re-read
   [`deploy.md § Troubleshooting`](./deploy.md#troubleshooting);
   config keys and plugin manifest schemas must agree.
