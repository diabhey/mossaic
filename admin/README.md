# admin

OpenClaw gateway for Mossaic. Runs as a host-level systemd unit on a
provisioned virtual machine. Concierge agent that operates the Moss
index from a private Slack channel.

## What's here

- **`openclaw.config.json`** - gateway configuration. Channels,
  agents, plugin allowlist, rate limiting, runtime concurrency.
- **`slack-app-manifest.yml`** - the manifest you paste into Slack to
  create the bot user. Pre-configures scopes, event subscriptions,
  and Socket Mode.
- **`agents/concierge/`** - the concierge agent. Reads `SOUL.md` as
  its system prompt. Its only job is knowledge operations against
  the Moss index plus read-only analytics from Neon.
- **`extensions/`** - in-process OpenClaw plugins:
  - **`moss-knowledge`** - all the Moss tools the concierge calls.
    Index, query, get, delete, structured-index, document-index,
    and read-document helpers. Auto-authenticates Slack file URLs
    so dropped attachments index without manual auth.
  - **`neon-sql`** - read-only SQL against the Neon `voice_sessions`
    table, with a 2-second statement timeout.
  - **`rate-limiter`** - per-sender sliding-window throttle.
  - **`opik-openclaw`** - traces for every language model call,
    tool invocation, and retrieval. Currently disabled in config
    pending OPIK credentials.

The admin gateway has **read and write access** to the same Moss
index the public voice agent reads from. That is the trust split:
employees can curate; visitors can only query.

## How a Slack turn flows

1. Employee mentions `@Mossaic` in the knowledge channel (or DMs the
   bot, or replies in a thread the bot is in).
2. OpenClaw routes the message to the concierge agent after the
   rate-limiter clears it.
3. The concierge reads `SOUL.md`, picks tools from the allowed list,
   and executes them. Typical sequences:
   - File upload + `please index this` -> `read_pdf` or
     `read_document` -> `moss_index_structured` or `moss_index_docs`
     or `moss_index`.
   - Question -> `moss_query` -> reply with the top excerpts.
   - Analytics question -> `neon_sql` -> reply with the row(s).
4. The reply lands in the original thread.

## Local development

The committed `openclaw.config.json` hard-codes production paths
(`/opt/openclaw/repo/...`), so OpenClaw expects to run on the
deployment host. For local iteration:

```bash
cd admin/extensions/moss-knowledge
pnpm install
pnpm dev                 # runs the plugin's CLI without booting the full gateway
```

For a full local gateway, see the OpenClaw documentation - the
upstream `openclaw dev` flow works against a relaxed copy of the
config.

## Environment

The admin surface reads the same `.env` the voice agent does, plus
Slack credentials and the Neon connection string. Required values:

| Variable | Purpose |
|----------|---------|
| `MOSS_PROJECT_ID`, `MOSS_PROJECT_KEY`, `MOSS_INDEX_NAME` | Shared Moss credentials. Same index the voice agent queries. |
| `ADMIN_LLM_MODEL` | Concierge language model. Examples: `openai/gpt-4o-mini`, `anthropic/claude-sonnet-4-20250514`, `google/gemini-2.5-flash`. |
| `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` or `GOOGLE_API_KEY` or `GROQ_API_KEY` or `OLLAMA_BASE_URL` | Whichever provider the language model variable selects. |
| `DATABASE_URL` | Neon Postgres connection string, scoped to a read-only role. |
| `SLACK_APP_TOKEN` | `xapp-...` token for Socket Mode. |
| `SLACK_BOT_TOKEN` | `xoxb-...` bot user token. |
| `SLACK_KNOWLEDGE_CHANNEL_ID` | The channel the bot listens in. |

On the deployment host the canonical pattern is sops-sealed: the
repository contains `.env.enc`, decrypted at boot by
`scripts/bootstrap.sh`. See
[`../docs/deploy.md#sops-encrypted-env`](../docs/deploy.md#sops-encrypted-env).

## Deploy

The admin gateway runs as a systemd unit on a virtual machine.

```bash
ssh you@your-host
cd /opt/openclaw/repo
git pull
./scripts/bootstrap.sh --age-key ~/.config/oc-secrets/age-key.txt --client mossaic
sudo systemctl status mossaic-admin
sudo journalctl -u mossaic-admin -n 100 --no-pager
```

`bootstrap.sh` is idempotent. It decrypts `.env.enc`, installs the
plugins under `extensions/`, materializes `~/.openclaw/openclaw.json`,
and restarts the service. Both an automated argus-driven flow and a
fully manual flow are documented in
[`../docs/deploy.md#admin--with-argus`](../docs/deploy.md#admin--with-argus).

## Slack setup

[`../docs/slack-setup.md`](../docs/slack-setup.md) is the
step-by-step. The short version:

1. Paste `slack-app-manifest.yml` into <https://api.slack.com/apps>.
2. Install the app to the workspace, copy the bot token as
   `SLACK_BOT_TOKEN`.
3. Generate an app-level token with `connections:write`, copy as
   `SLACK_APP_TOKEN`.
4. Invite the bot into a channel, copy that channel identifier as
   `SLACK_KNOWLEDGE_CHANNEL_ID`.

The manifest pre-configures the scopes and Socket Mode connection.

## Switching the concierge language model

One environment variable: `ADMIN_LLM_MODEL`. Restart the service to
pick up the change. The Moss tools, the Slack wiring, and every
plugin are provider-agnostic. The full list of provider-and-key
pairings lives in
[`../docs/slack-setup.md#swapping-the-concierge-llm`](../docs/slack-setup.md#swapping-the-concierge-llm).

## Operations runbook

Routine maintenance, hardening choices (bind mode, secret rotation),
concurrency knobs, and `moss-knowledge` tuning all live in
[`../docs/maintenance.md`](../docs/maintenance.md).
