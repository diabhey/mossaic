# Sequence Diagrams

Detailed traces for each of the paths in [`workflows.md`](./workflows.md). Each diagram shows the exact participants that touch the request, in order, with Moss as the load-bearing hop.

---

## 1. Voice query — full happy path

The end-to-end voice loop. Note that Moss is queried *before* the LLM is called on every turn — there is no function tool, no `should_search` decision. The design assumes Moss is fast enough to run unconditionally, and it is.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Browser (web/)
    participant MR as Moss voice runtime
    participant Agent as voice-agent/<br/>MossAgentSession
    participant Moss as Moss index
    participant LLM as Platform LLM
    participant TTS as Platform TTS

    User->>Browser: Click "Start conversation"
    Browser->>MR: Join room (with minted token)
    MR->>Agent: Dispatch job into room
    User->>Browser: Speaks question
    Browser->>MR: Publish audio track
    MR->>MR: Platform STT → transcript
    MR->>Agent: Forward transcript frames
    Note over Agent: Turn detector agrees<br/>turn is done
    Agent->>Agent: on_user_turn_completed(text)
    Agent->>Moss: query(index, text, alpha=0.8, top_k=5)
    Moss-->>Agent: Top-5 docs (<10ms)
    Agent->>Agent: Inject docs as system message
    Agent->>Browser: publish_data(mossaic_stats, reliable)
    Agent->>LLM: chat.completions(history + context)
    LLM-->>Agent: Streamed tokens
    Agent->>TTS: Stream tokens → speech
    TTS-->>MR: Audio frames
    MR->>Browser: Forward audio frames
    Browser->>User: Plays answer
```

**Key insight.** Moss sits *before* the LLM, not as a tool it calls. That is the whole trick: when retrieval is cheap enough to run on every turn, you stop asking the LLM to decide when to search, and every answer becomes grounded by construction.

---

## 2. Hybrid search playground (Alpha Slider)

The Alpha Slider component is the shortest possible round-trip that still touches Moss: browser → Next.js server action → Moss → browser. No LLM, no voice pipeline. It exists to let a developer *feel* the BM25-vs-vector tradeoff with their finger on the wheel.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Browser<br/>AlphaSlider
    participant Action as Next.js server action<br/>searchMoss()
    participant SDK as @moss-dev/moss
    participant Moss as Moss index

    User->>Browser: Drag slider to α
    Browser->>Browser: Debounce (~150ms)
    Browser->>Action: searchMoss(q, { alpha: α, topK: 10 })
    Action->>SDK: client.query(index, q, { alpha, topK })
    SDK->>Moss: Hybrid query (BM25 weight = 1-α, vector weight = α)
    Moss-->>SDK: Ranked results (<10ms)
    SDK-->>Action: Result rows
    Action-->>Browser: SearchResult[]
    Browser->>User: Re-ranked list animates in
```

**Key insight.** The Moss key never leaves the server. The browser only ever talks to a Next.js server action, which means the same playground runs unchanged on any Next.js-compatible host — Cloudflare Workers (via OpenNext), a Docker container, a plain Node runtime — with standard env-var plumbing, no token broker, no proxy service.

---

## 3. Admin index operation

An employee pastes a new document in Slack. The OpenClaw gateway, running in Socket Mode so it needs no inbound port, hands the message to the concierge agent. Claude chooses to call `moss_add_docs`, which the `moss-knowledge` plugin implements by chunking and writing to the same Moss index the public voice agent queries.

```mermaid
sequenceDiagram
    autonumber
    actor Employee
    participant Slack
    participant OC as OpenClaw gateway<br/>admin/
    participant Concierge as Concierge agent<br/>(Claude)
    participant MK as moss-knowledge<br/>plugin
    participant Moss as Moss index

    Employee->>Slack: Post doc in #knowledge-mgmt
    Slack->>OC: Socket Mode event
    OC->>Concierge: Route message
    Concierge->>MK: tool_call: moss_add_docs({ text, metadata })
    MK->>MK: Chunk (size=400, overlap=10%)
    MK->>Moss: add_docs(index, chunks)
    Moss-->>MK: Job id
    MK-->>Concierge: { job_id, chunk_count }
    Concierge-->>OC: "Indexed N chunks as job J"
    OC->>Slack: Thread reply
    Slack->>Employee: Confirmation
```

**Key insight.** The admin surface and the public surface share the same `MOSS_PROJECT_ID` and `MOSS_INDEX_NAME`. The document is queryable from the voice agent the instant the `add_docs` call returns — there is no second system to propagate to.

---

## 4. Admin analytics

The concierge agent can answer analytics questions by running SQL against a read-only Neon Postgres via the `neon-sql` extension. The employee never writes SQL themselves; Claude does, the plugin executes it against Neon, and the rows come back through the same Slack thread.

```mermaid
sequenceDiagram
    autonumber
    actor Employee
    participant Slack
    participant OC as OpenClaw gateway
    participant Concierge as Concierge agent<br/>(Claude)
    participant NSQL as neon-sql plugin
    participant Neon as Neon Postgres<br/>(read-only)

    Employee->>Slack: "Top 10 queries this week?"
    Slack->>OC: Socket Mode event
    OC->>Concierge: Route message
    Concierge->>Concierge: Draft SQL
    Concierge->>NSQL: tool_call: neon_sql({ query })
    NSQL->>Neon: SELECT ... FROM query_log ...
    Neon-->>NSQL: Rows
    NSQL-->>Concierge: JSON result set
    Concierge-->>OC: Markdown table
    OC->>Slack: Thread reply
    Slack->>Employee: Formatted answer
```

**Key insight.** There is no BI tool, no dashboard, no query builder. The LLM is the UI, the plugin is the driver, and Neon is the store. The whole analytics surface is three components and a Slack thread.

---

## 5. Token minting / Moss voice runtime join

This is the one path where a secret could leak and doesn't. The browser never gets the `MOSS_PROJECT_KEY`; instead, it POSTs to an internal API route that uses `@moss-tools/voice-server` to mint a short-lived participant token against the Moss platform and returns only the token plus the public WebSocket URL.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Browser as Browser (web/)
    participant API as Next.js API route<br/>/api/connection-details
    participant VS as @moss-tools/voice-server
    participant MR as Moss voice runtime

    User->>Browser: Click "Start conversation"
    Browser->>API: POST /api/connection-details
    Note over API: Reads MOSS_PROJECT_ID +<br/>MOSS_PROJECT_KEY +<br/>MOSS_VOICE_AGENT_ID
    API->>VS: MossVoiceServer.create({ projectId, projectKey, voiceAgentId })
    VS-->>API: Cached server handle
    API->>VS: createParticipantToken({ identity }, roomName, agentName)
    VS-->>API: Short-lived participant token
    API-->>Browser: { token, wsUrl, roomName, participantName }
    Browser->>MR: WebSocket connect(wsUrl, token)
    MR-->>Browser: Room joined
```

**Key insight.** `MOSS_PROJECT_KEY` is bound to the server process only. The browser receives a scoped, short-lived token for a single room against a single voice agent; even if that token is intercepted it cannot be used to mint more tokens or access other rooms. One Moss project key covers the index AND the voice runtime — there is no separate LiveKit/STT/LLM/TTS credential surface to protect.
