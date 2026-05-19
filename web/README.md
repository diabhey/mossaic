# web

Next.js 16 client for Mossaic. Renders the voice widget that users
talk to, plus a small text-search panel that hits the same Moss index
the voice agent grounds against.

## What's here

- **Voice widget** (`components/voice-agent/`) - the orb users tap to
  start a session. Connects to a LiveKit room hosted on the Moss
  platform via WebRTC; the Python worker in `../voice-agent/` is
  dispatched into the room on the other side. The chat transcript
  renders the agent's turns as they stream.
- **Hybrid-search panel** (`components/demos/alpha-slider.tsx`) - text
  search against the same index. Useful for showing how Moss's
  hybrid retrieval ranks results without the voice loop.
- **Token mint** (`app/api/connection-details/route.ts`) - mints a
  short-lived LiveKit participant token for the voice widget. Calls
  `@moss-tools/voice-server` server-side so the Moss project key
  never reaches the browser.
- **Server action** (`app/actions.ts`) - the `searchMoss` action that
  backs the hybrid-search panel. Runs in a Vercel serverless function,
  reads `MOSS_INDEX_NAME` from the environment.

The web client has read-only access to Moss. It cannot write to the
index. The trust boundary is enforced at the SDK method level, not at
the data layer.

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
| `MOSS_PROJECT_KEY` | yes | Moss API key, read scope is enough |
| `MOSS_INDEX_NAME` | yes | Index the search panel queries (currently `outlay-research`) |
| `MOSS_VOICE_AGENT_ID` | yes | Voice agent identifier used when minting LiveKit tokens |

The voice agent itself reads its own environment from the LiveKit
secret store, not from this directory.

## Deploy

```bash
vercel link                        # link to the mossaic project
vercel env add MOSS_PROJECT_ID production
vercel env add MOSS_PROJECT_KEY production
vercel env add MOSS_INDEX_NAME production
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
- The hybrid-search panel and the voice agent both query the same
  Moss index. Whatever the admin gateway in
  [`../admin/`](../admin/) writes to that index is live here on the
  next request.
- The corpus that backs the index lives at [`../corpus/`](../corpus/).
