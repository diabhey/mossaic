# web

Next.js 16 client for Mossaic. Renders the voice widget that users
talk to.

## What's here

- **Voice widget** (`components/voice-agent/`) - the orb users tap to
  start a session. Connects to a LiveKit room hosted on the Moss
  platform via WebRTC; the Python worker in `../voice-agent/` is
  dispatched into the room on the other side. The chat transcript
  renders the agent's turns as they stream.
- **Token mint** (`app/api/connection-details/route.ts`) - mints a
  short-lived LiveKit participant token for the voice widget. Calls
  `@moss-tools/voice-server` server-side so the Moss project key
  never reaches the browser.

The web client holds no Moss credentials that can read or write the
index. Moss is only reached via the voice runtime, which the Moss
platform brokers for the session token minted here.

## Local development

```bash
cd web
pnpm install
cp .env.example .env.local         # populate Moss values
pnpm dev                           # http://localhost:3000
```

The voice widget tries to mint a token against the Moss platform on
load. If the platform credentials are blank you will see an error
banner; populate `.env.local` and reload.

## Environment

| Variable | Required | Purpose |
|----------|----------|---------|
| `MOSS_PROJECT_ID` | yes | Moss project identifier |
| `MOSS_PROJECT_KEY` | yes | Moss API key, used server-side only |
| `MOSS_VOICE_AGENT_ID` | yes | Voice agent identifier used when minting LiveKit tokens |
| `ALLOWED_ORIGINS` | no | Comma-separated origin allowlist for the token-mint POST. Leave unset in dev; set to your Vercel URL in production. |

The voice agent itself reads its own environment from the LiveKit
secret store, not from this directory.

## Deploy

```bash
vercel link                        # link to the mossaic project
vercel env add MOSS_PROJECT_ID production
vercel env add MOSS_PROJECT_KEY production
vercel env add MOSS_VOICE_AGENT_ID production
vercel --prod
```

After the first deploy the GitHub integration is the path of least
friction: pushes to `main` auto-deploy, preview deployments for
branches. The Vercel project's root directory must be set to `web/`
because the repository is a monorepo.

Full reference, including a note on why Cloudflare Workers via
OpenNext was deferred, lives in
[`../docs/deploy.md`](../docs/deploy.md).

## How it fits

- The voice widget talks to the Python worker in
  [`../voice-agent/`](../voice-agent/) (primary) or
  [`../voice-agent-livekit/`](../voice-agent-livekit/) (secondary).
- The voice agent queries the same Moss index the admin gateway in
  [`../admin/`](../admin/) writes to. Whatever the admin gateway
  writes is live here on the next voice turn.
- The corpus that backs the index lives at [`../corpus/`](../corpus/).
