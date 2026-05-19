# voice-agent-livekit

Secondary deployment path for the Mossaic voice agent. Native LiveKit
Agents worker with in-process Moss retrieval.

The **primary** path is [`../voice-agent/`](../voice-agent/), which uses
Moss's managed wrapper (`MossAgentSession`) and deploys via
`moss-agent deploy`. Pick that one for the platform-managed footprint
the showcase has used to date.

Pick **this** path when you want:
- Explicit control over STT / LLM / TTS providers
- LiveKit Cloud Agents as the worker target (or self-hosted Docker)
- The same pattern Abhi uses for heartbyte-orb and his O'Reilly course
- A reference implementation for the Moss + LiveKit integration doc

Both paths target the same Moss index, the same Neon `voice_sessions`
table, and emit the same `mossaic_stats` data-channel payload the web
client renders. The trust boundary, retrieval logic, and conversation
behavior are identical. Only the wrapper, worker registration, and
deployment target differ.

## What changes from the primary path

| Concern | `../voice-agent/agent.py` | `agent.py` (this dir) |
|---------|---------------------------|----------------------|
| Session class | `MossAgentSession` | `AgentSession` |
| STT / LLM / TTS | Resolved by Moss platform | Explicit plugin strings (`deepgram/nova-3:en`, `openai/gpt-4o-mini`, `cartesia/sonic-3`) |
| Worker creds | `MossConfig.from_platform()` | `LIVEKIT_URL` / `LIVEKIT_API_KEY` / `LIVEKIT_API_SECRET` env |
| Prewarm | `MossAgentSession.prewarm` | `agent.py download-files` baked into the Docker image |
| Deploy command | `moss-agent deploy` | `lk agent deploy` |
| Observability | Moss platform reports | `conversation_item_added` + `session_usage_updated` hooks logging metrics and usage |

## Local run

```bash
cp .env.example .env   # populate every key
uv sync
uv run python agent.py dev
```

The worker registers against LiveKit Cloud and waits for a room. Open
the web client (`../web/`) in dev mode and it will dispatch.

## Deploy

```bash
./deploy.sh
```

Wraps `lk agent deploy`. The Dockerfile is the build recipe LiveKit
Cloud uses to produce the worker image.

## Switching between primary and secondary

There is no flag-flip switch. Each directory is independently
deployable. To run this path in production, point the web client's
token-mint route at LiveKit Cloud (instead of the Moss platform's
token endpoint) and deploy from this directory. To revert, redeploy
the primary path and switch the web token route back.

The two paths can coexist in CI but should not be deployed
simultaneously against the same web frontend.

## What is shared with the primary path

- The `MossaicAgent` class and `on_user_turn_completed` retrieval (Moss
  query with `top_k=5`, `alpha=0.8`, system-message context injection)
- The Neon `voice_sessions` logging schema (`turns` JSONB array)
- The `mossaic_stats` data-channel payload (`{ query, moss_ms, hits }`)
- The system prompt (research recall assistant for the Outlay corpus)

If the primary path changes the retrieval shape, the data-channel
payload, or the Neon schema, mirror the change here. The two are not
auto-synchronized.
