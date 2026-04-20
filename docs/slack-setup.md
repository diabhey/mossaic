# Slack Setup

Step-by-step to get the Mossaic admin surface talking to your Slack
workspace over Socket Mode. Total time: about five minutes.

You will end the walkthrough with three new env values — drop them
into the repo-root `.env` (picked up by `bootstrap.sh` and sops) or
`admin/.env` if you're running OpenClaw directly for local dev:

```bash
SLACK_APP_TOKEN=xapp-...
SLACK_BOT_TOKEN=xoxb-...
SLACK_KNOWLEDGE_CHANNEL_ID=C0123456789
```

---

## 1. Create the app from the manifest

1. Go to <https://api.slack.com/apps> and click **Create New App**.
2. Choose **From a manifest**.
3. Pick the workspace you want Mossaic Admin to live in.
4. Select **YAML** and paste the entire contents of
   [`admin/slack-app-manifest.yml`](../admin/slack-app-manifest.yml).
5. Click **Next** → **Create**. Slack validates the manifest and shows
   you the configured scopes, events, and features.

The manifest pre-configures:

- Bot user `Mossaic`
- Scopes: `app_mentions:read`, `channels:history`, `chat:write`,
  `groups:history`, `im:history`, `im:write`, `users:read`
- Event subscriptions: `app_mention`, `message.channels`,
  `message.groups`, `message.im`
- Socket Mode enabled (no public HTTP endpoint needed)
- Interactivity enabled (for future slash-command or button use)

If you ever need to change any of this, edit the manifest YAML in the
app's **App Manifest** settings page — Slack applies the diff live.

## 2. Install the app to your workspace

From the newly-created app's page, open **Install App** in the left
sidebar and click **Install to Workspace**. Approve the scopes Slack
shows you.

After install, the same page displays your **Bot User OAuth Token**.
It starts with `xoxb-`. Copy it into `.env` as `SLACK_BOT_TOKEN`.

## 3. Generate the App-Level Token for Socket Mode

Socket Mode needs an *App-Level Token* in addition to the bot token.

1. Open **Basic Information** in the left sidebar.
2. Scroll to **App-Level Tokens** and click **Generate Token and Scopes**.
3. Name it `socket-mode` (or whatever you like).
4. Add the `connections:write` scope.
5. Click **Generate** and copy the token. It starts with `xapp-`.
6. Drop it into `.env` as `SLACK_APP_TOKEN`.

This is the token `openclaw.config.json` reads as `${SLACK_APP_TOKEN}`
to open the Socket Mode connection.

## 4. Create / pick the knowledge channel and grab its ID

Mossaic's admin gateway only answers in channels listed in
`openclaw.config.json` → `channels.slack.channels`. By default that
list is keyed off `${SLACK_KNOWLEDGE_CHANNEL_ID}`, which means *one*
channel until you add more.

1. In Slack, create (or pick) a channel — we suggest `#knowledge-mgmt`.
2. Invite the bot: type `/invite @Mossaic` in the channel.
3. Click the channel name at the top → **About** → scroll to the bottom.
   The channel ID is under "Channel ID" and looks like `C0123456789`.
4. Copy that ID into `.env` as `SLACK_KNOWLEDGE_CHANNEL_ID`.

If you want to allowlist more channels later, copy the `"${SLACK_...}"`
entry in `admin/openclaw.config.json` → `channels.slack.channels`
and add them as additional keys. The gateway reloads the config on
restart.

## 5. Boot the admin surface

With all three Slack values plus the Moss + LLM + Neon values in
`.env`, the admin surface is ready to run. OpenClaw reads
its config from `$HOME/.openclaw/openclaw.json` (no `--config` flag),
and the committed `admin/openclaw.config.json` hard-codes production
paths under `/opt/openclaw/repo/...`, so the supported way to run it
is via `./scripts/bootstrap.sh` on a droplet (see
[`docs/deploy.md`](./deploy.md) for the manual and argus paths). The
bootstrap materializes the `$HOME/.openclaw/` layout and starts the
systemd unit.

Or, if you've already run `scripts/bootstrap.sh` on a droplet, the
admin gateway is already live as the `mossaic-admin` systemd service:

```bash
sudo systemctl restart mossaic-admin
journalctl -u mossaic-admin -f
```

OpenClaw logs should show:

```
[moss-knowledge] registered (project: proj_..., index: ..., searchMode: default, scoreThreshold: 0)
[moss-knowledge] service started (project: proj_..., index: ..., autoIndex: true)
[moss-knowledge] index "..." loaded into memory
Slack socket-mode connection established
```

If you see all three lines, the admin surface is live. Post a message
in `#knowledge-mgmt` that mentions the bot (e.g. `@Mossaic status`) —
Claude will call `moss_status` and reply in thread.

## 6. Sanity check the tool surface

A quick tour of what the concierge can do from Slack:

| Prompt | Tool called | What happens |
|---|---|---|
| `@Mossaic status` | `moss_status` | Lists every Moss index in the project, with doc counts |
| `@Mossaic search "alpha parameter"` | `moss_query` | Runs a hybrid search and shows top results with scores |
| `@Mossaic index this: <paste text>` | `moss_index` | Chunks, upserts into the shared index, returns job id |
| `@Mossaic how many queries this week?` | `neon_sql` | Runs read-only SQL against Neon |
| `@Mossaic what's in index mossaic?` | `moss_get_index` | Shows doc count, model, timestamps |

The full list of allowed tools lives in `admin/openclaw.config.json`
→ `agents.list[0].tools.allow`.

---

## Swapping the concierge LLM

The concierge agent is an LLM tool-use loop — the Moss tools, the
Slack wiring, and the `moss-knowledge` extension are identical no
matter which provider you point it at. You swap providers by editing
**one** env var: `ADMIN_LLM_MODEL` in `.env`.

```bash
# Default — OpenAI
ADMIN_LLM_MODEL=openai/gpt-4o-mini
OPENAI_API_KEY=sk-...

# Anthropic Claude Sonnet
ADMIN_LLM_MODEL=anthropic/claude-sonnet-4-20250514
ANTHROPIC_API_KEY=sk-ant-...

# Google Gemini
ADMIN_LLM_MODEL=google/gemini-2.5-flash
GOOGLE_API_KEY=...

# Groq (fast Llama 3.1)
ADMIN_LLM_MODEL=groq/llama-3.1-70b-versatile
GROQ_API_KEY=...

# Local model via Ollama (no cloud API key needed)
ADMIN_LLM_MODEL=ollama/llama3.1:70b
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

The config line in `admin/openclaw.config.json` is
`model: { primary: "${ADMIN_LLM_MODEL}" }` — no other admin file
mentions a specific provider. Restart the gateway
(`sudo systemctl restart mossaic-admin` on the droplet, or re-run
`openclaw` if you're iterating locally) to pick up the change.

Two things to keep in mind when choosing:

- **Tool-use quality matters more than raw speed.** The concierge has
  to pick between `moss_index`, `moss_query`, `moss_delete`,
  `web_fetch`, `read_pdf`, and `neon_sql` on every turn. Models that
  are weak at tool dispatch will call the wrong thing or hallucinate
  parameters. Sonnet-class, GPT-4-class, and larger local models
  (≥70B) are the safe choices here.
- **Local models via Ollama are fine for dev but expect latency.**
  A Slack thread reply that takes 20 seconds because the model is
  doing tool-use on CPU is a worse demo than Claude doing it in 2.
  Reserve Ollama for private-data scenarios where the Anthropic or
  OpenAI SaaS endpoints are a deal-breaker.

---

## Troubleshooting

**`missing_scope` error on boot.** You probably removed a scope from
the manifest before creating the app. Re-paste the manifest at the
app's **App Manifest** page — Slack will prompt for reinstall to apply
new scopes.

**Bot doesn't respond in the channel.** Check that the channel ID is
correct (right-click the channel → **Copy link**; the ID is the last
segment). Check that the bot was actually invited (`/invite @Mossaic`).

**`not_authed` on Socket Mode.** The app-level token
(`SLACK_APP_TOKEN`) needs the `connections:write` scope — a common
miss. Regenerate the token with the right scope in **Basic
Information**.

**Rate limit errors.** OpenClaw's `rate-limiter` extension is on by
default (`maxRequestsPerMinute: 30`). Bump it in
`openclaw.config.json` if your workspace is busy.

**I want the bot to also answer DMs.** It already does — the
manifest includes `message.im` and the config's `dmPolicy: "open"`
allows it. Send it a direct message and it will reply.
