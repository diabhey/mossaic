# Workflows

Five workflows, one shared Moss index. Each is a thin slice of the Mossaic system — together they cover every path the customer and the employee will ever take.

---

## 1. Customer voice query

A customer clicks *Start conversation* on the landing page and asks a question out loud. The Moss voice runtime handles STT, turn detection, LLM, and TTS — all resolved from the Moss platform at agent boot — while our `MossaicAgent` (a `MossAgentSession`-hosted `Agent` subclass) intercepts every finalized turn and runs a Moss query unconditionally, injecting the top-k documents as a system message before the LLM responds. The whole pipeline is one Moss project end-to-end: no separate LiveKit, Deepgram, OpenAI, or Cartesia accounts.

```mermaid
flowchart LR
    A([Customer speaks]) --> B[Moss voice runtime<br/>WebRTC + platform STT]
    B --> C{Turn complete?<br/>platform turn detector}
    C -->|no| B
    C -->|yes| D[on_user_turn_completed]
    D --> E[Moss.query<br/>alpha=0.8, top_k=5]
    E --> F[Inject top-k<br/>as system message]
    F --> G[Platform LLM]
    G --> H[Platform TTS]
    H --> I([Customer hears answer])

    classDef moss fill:#0f3d2e,color:#fff,stroke:#2bbc8a,stroke-width:2px
    class B,E,G,H moss
```

---

## 2. Customer hybrid-search playground (Alpha Slider)

Every Moss index supports a hybrid mix of BM25 keyword and vector semantic scoring, controlled by a single `alpha` in `[0, 1]`. The Alpha Slider component makes that dial real: drag it, and a debounced server action re-queries Moss with the new alpha. Because Moss re-ranks in under ten milliseconds, the results move as fast as the user's finger.

```mermaid
flowchart LR
    A([Customer drags slider]) --> B[Alpha Slider<br/>React component]
    B --> C[Debounce<br/>~150ms]
    C --> D[searchMoss server action<br/>web/app/actions.ts]
    D --> E[MossClient.query<br/>alpha=α, top_k=10]
    E --> F[Top-k results<br/>streamed back]
    F --> G([Results re-rank<br/>live in the UI])
```

---

## 3. Employee indexes a new doc

An employee drops a document into the Slack `#knowledge-mgmt` channel. The OpenClaw gateway receives the Slack event over Socket Mode, routes it to the concierge agent, and Claude decides to call the `moss_index` tool exposed by the `moss-knowledge` extension. The extension chunks the document with the configured chunk size and overlap, writes the chunks into the shared Moss index via `addDocs` (or `createIndex` on first run), and reports the job id back into the thread. The new knowledge is queryable by the public voice agent on the *very next* turn — no redeploy, no cache invalidation.

```mermaid
flowchart LR
    A([Employee posts doc]) --> B[Slack Socket Mode]
    B --> C[OpenClaw gateway]
    C --> D[Concierge agent<br/>Claude sonnet]
    D --> E[moss_index tool<br/>moss-knowledge extension]
    E --> F[Chunker<br/>400 tok, 10% overlap]
    F --> G[MossClient.addDocs<br/>upsert into shared index]
    G --> H[Job id + confirmation]
    H --> I([Slack thread reply])
```

---

## 4. Employee runs analytics

An employee asks the concierge *"what were the top 10 customer queries this week?"* in Slack. The concierge routes to the `neon-sql` plugin, which holds a read-only Neon Postgres connection. The plugin runs the query against the analytics tables, streams the rows back to Claude, Claude formats them into a Slack-friendly table, and posts the result in the thread. No custom dashboard, no BI tool — the LLM *is* the UI.

```mermaid
flowchart LR
    A([Employee asks question]) --> B[Slack]
    B --> C[OpenClaw gateway]
    C --> D[Concierge agent]
    D --> E[neon-sql plugin]
    E --> F[(Neon Postgres<br/>read-only)]
    F --> G[Rows]
    G --> D
    D --> H[Formatted answer]
    H --> I([Slack thread])
```

---

## 5. Knowledge lifecycle (admin → Moss → public)

This is the workflow that *connects* the two surfaces. A new document enters the system from admin; the same document leaves the system through a customer's voice turn seconds later. The Moss index is the single hinge — no queue, no ETL, no redeploy. One index, two audiences.

```mermaid
flowchart LR
    A([New doc arrives<br/>Slack]) --> B[admin/<br/>OpenClaw + moss-knowledge]
    B --> C[(Moss index<br/>shared)]
    C --> D[voice-agent/<br/>on_user_turn_completed]
    D --> E([Customer hears<br/>grounded answer])

    classDef moss fill:#0f3d2e,color:#fff,stroke:#2bbc8a,stroke-width:2px
    class C moss
```

The point of this diagram is the short arrow from the Moss index to the voice agent: it is the only thing that needs to be fast, and Moss makes it fast enough to run on every turn. That is why Mossaic uses the *always-retrieve* pattern instead of the standard LLM-tool-call pattern — when retrieval costs nothing, you should just do it.
