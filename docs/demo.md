# Mossaic Demo Guide

This document is both a script for someone presenting Mossaic live
and a walkthrough for someone reading it cold. Each act has two
sections: **On stage** (what to say and click) and **Behind the
scenes** (what is actually happening, with pointers into the
repository).

Two audiences are in the room at the same time:

- **Enterprise developers** evaluating Mossaic as a pattern. Could
  their team build this against their own corpus? Where does Moss
  plug in, and what does the integration code look like?
- **End-users** evaluating the product to adopt. Could a Product
  Manager, a User Experience Researcher, or a Customer Success
  Manager on their team trust the voice agent and the Slack admin?

The angle is that **Moss shows up twice in the same system**: once as
the retrieval engine grounding every voice-agent turn, and once as
the read-write substrate the OpenClaw admin bot curates from Slack.
One project, one index, two trust boundaries, no redeploy between
them.

Run time: fifteen to twenty minutes including questions.

---

## Setup

The deployed environments already point at the live `outlay-research`
index. To rebuild from scratch:

```bash
cd corpus
npm install
cp sample.env .env             # add MOSS_PROJECT_ID and MOSS_PROJECT_KEY
npm run import                 # builds the outlay-research index
node list-indexes.mjs          # verify: outlay-research, 207 docs
```

Both runtime surfaces already point at `MOSS_INDEX_NAME=outlay-research`:
Vercel for `web/`, the LiveKit secret store for `voice-agent/`,
sops-sealed `.env.enc` decrypted by `scripts/bootstrap.sh` on the
admin host.

---

## Act 1. The problem (one minute)

### On stage

Open with the framing:

> Most product teams sit on hundreds of pieces of user research that
> nobody can find when they need it. Interviews are in one folder.
> Survey results in another. Persona documents in Notion. Customer
> Success notes in Salesforce. Quarterly reports in a wiki.
>
> When a Product Manager is planning a release and wants to know
> what users actually said about a feature, the answer is somewhere
> in that pile. In practice it stays buried.
>
> Mossaic is what happens when you put all of it behind one Moss
> index and let people query it by voice. The corpus we are showing
> today is fictional, a business-spend product called Outlay, but
> the shape is what a real product team's research repository looks
> like. Two hundred and seven documents: fifty-five interviews, a
> one-hundred-forty-two-respondent survey, persona documents, an
> enterprise Customer Success snapshot, two quarterly reports, and
> an affinity map.

### Behind the scenes

The dataset is documented in `corpus/README.md`. The eight hero
queries the index is designed to answer well live at
`corpus/data/eval/golden-queries.json`. They are the reference set
for retrieval quality and the script for the next two acts.

---

## Act 2. Voice surface (six to eight minutes)

### On stage

Open <https://mossaic.vercel.app/>. Tap the orb. The agent greets
the user. Walk through the questions below in order. The point of
the order is that each query reveals a different Moss capability.

1. **"Did users ever complain about scanning receipts being wrong?"**

   The corpus deliberately never uses the term "OCR". The agent
   surfaces three near-verbatim complaints from three separate
   interviews. The technical term for the feature is absent in
   every excerpt the agent reads. Say so out loud. This is the
   semantic-retrieval moment.

2. **"What slows down approvals?"**

   Two distinct mechanisms come back. Before mobile version two,
   manager indifference. After mobile version two, push
   notifications that feel like action without being action. Same
   pain, different causes, different time periods. The agent
   surfaces both because Moss retrieves across artifact types, not
   within a folder.

3. **"What do customers who came from Ramp miss?"**

   Segmented retrieval. The `prior_tool` field in the document
   metadata is what makes this work. The agent surfaces three
   different "I miss the Ramp X" complaints from three former-Ramp
   customers, none of whom appear in the corpus the same way.

4. **"What's going wrong at Northwind Logistics?"**

   Triangulation. Northwind shows up in interview transcripts, in
   the Customer Success snapshot, and in a quarterly report. The
   agent stitches the three together into a coherent churn arc.
   None of the three documents alone tells the full story.

5. **"Is there a feature people keep almost asking for?"**

   Latent-need synthesis. Five separate interviewees describe the
   same need without ever naming the feature. The corpus never
   contains the words "per diem" or "daily allowance". The agent
   surfaces the cluster anyway.

Pause here and ask the audience for a question of their own. If
nothing comes, run one of:

- "Do executives ever submit their own expenses?"
  Persona contradiction. Executive Assistant interviews say no. The
  Chief Financial Officer persona document is written as if yes.
- "Is anyone giving up and paying out of pocket?"
  Pattern recognition. Three near-verbatim quotes across three
  studies.

Then run the negative-query check:

6. **"What does Outlay charge?"**

   The corpus has no pricing information by design. The agent
   should decline rather than confabulate. Say so out loud. The
   honesty is the demo.

If you have time, two more negative queries that should also return
nothing useful:

- "Does Outlay support Xero?"
- "What's the AI assistant like?"

### Behind the scenes

Every voice turn runs the same retrieval hook. It lives at
`voice-agent/agent.py:119` (`on_user_turn_completed`). The shape:

- The user speaks. Speech-to-Text returns a transcript.
- The hook fires before the Language Model is called.
- The hook runs one Moss query with `top_k=5` and `alpha=0.8` and a
  metadata filter suppressing the one hundred forty-two short
  survey-row documents.
- The top excerpts are injected as a system message into the chat
  context.
- The Language Model answers, grounded in the excerpts.
- Per-turn latency is published to the browser over the LiveKit
  data channel so the live timer in the page footer updates as the
  agent talks.

Moss's role here is **retrieval**. The Language Model never speaks
something Moss did not retrieve. Latency is sub-ten-millisecond on
warm queries because the worker called `load_index` at boot
(`voice-agent/agent.py:241`), pulling the embeddings into local
memory.

The web client's role is purely a token mint plus a WebRTC
participant. The Moss project key never reaches the browser. See
`web/app/api/connection-details/route.ts` for the token endpoint and
`web/app/actions.ts` for the parallel hybrid-search server action
that backs the page's text-search panel.

---

## Act 3. Admin surface (four to five minutes)

### On stage

The voice agent is read-only. The other half of the system is the
admin path: how new research gets into the index in the first place.
This is where the demo shows the live-update flow with no redeploy.

Switch to a Slack workspace where the Mossaic bot lives.

1. Open the channel `SLACK_KNOWLEDGE_CHANNEL_ID` points at (defaults
   to `#knowledge-mgmt`). The bot is a user named Mossaic.
2. Drag in a research document. PDF, DOCX, PPTX, XLSX, ODT, RTF,
   CSV, HTML, MD, TXT, or pre-shaped JSON in the shape
   `{ id, text, metadata }[]`. For the live demo, use a short new
   interview or affinity map snippet so the ingest finishes in
   seconds.
3. Reply to the upload with `@Mossaic please read and index this`.
4. The bot calls a reader (`read_pdf` or `read_document`), then
   picks an indexer based on the content shape. Pre-shaped JSON
   goes through the fast path (`moss_index_docs`). Frequently-asked
   prose goes through the segmenting path (`moss_index_structured`).
   Unstructured prose goes through the chunked path (`moss_index`).
5. The bot replies in thread with the document identifier range,
   the number of entries indexed, and the Moss job identifier.

Now switch back to the voice agent in the browser, ask a question
that only the new document can answer, and listen for it in the
excerpts. The next turn already sees the new content. No redeploy.
No cache bust. No CI run.

Useful Slack inspection commands worth showing:

- `@Mossaic status` runs `moss_status`. Lists every index in the
  Moss project with document counts.
- `@Mossaic search "phantom feature"` runs `moss_query`. Shows the
  top results with similarity scores.
- `@Mossaic what's in the index?` runs `moss_get_index`. Returns
  document count, embedding model, and last update timestamp.
- `@Mossaic how many voice sessions yesterday?` runs `neon_sql`.
  Read-only analytics against the Neon `voice_sessions` table the
  voice agent writes to.

### Behind the scenes

The Slack bot is an OpenClaw gateway running on a virtual machine.
The bot's reasoning is in `admin/agents/concierge/SOUL.md`, the
system prompt that tells the agent what tools it has and how to
behave with file uploads.

Moss enters the system again through the in-process plugin at
`admin/extensions/moss-knowledge/`. It registers the tools the
concierge uses:

- `moss_index_structured` (`admin/extensions/moss-knowledge/index.ts:816`)
  segments text, classifies each entry against a caller-supplied
  taxonomy, indexes with sequential identifiers.
- `moss_index_docs` (`admin/extensions/moss-knowledge/index.ts:738`)
  upserts pre-shaped documents directly.
- `moss_index` (`admin/extensions/moss-knowledge/index.ts:431`)
  chunks raw prose.
- `moss_query`, `moss_get_index`, `moss_get_docs`, `moss_delete`,
  `moss_status`, `moss_job_status` for inspection and curation.

The same Moss project that the voice agent reads from is what these
tools write to. The boundary between the public voice agent and the
internal Slack bot is not at the data layer. It is at the capability
layer: the public surface holds a read-only credential, the admin
surface holds a read-and-write credential. One index, two trust
boundaries.

The bot also has `neon_sql` for read-only analytics against the
Neon `voice_sessions` table that the voice agent writes to
(`voice-agent/agent.py:92`). Useful for "how many sessions
yesterday" and similar one-shot questions during the demo.

---

## Closing (one minute)

> One Moss index. Two surfaces. The voice agent and the Slack bot
> share the same data and differ only in what they are allowed to
> do with it. New research lands in Slack and is queryable on the
> next voice turn without a redeploy. That is the pattern.
>
> If you are an enterprise developer, the relevant files are
> `voice-agent/agent.py` for the retrieval hook,
> `admin/extensions/moss-knowledge/` for the write-side plugin, and
> `corpus/import.mjs` for the initial dataset shape. The Moss SDK
> methods used across the whole system are `loadIndex`, `query`,
> `addDocs`, `createIndex`, `getIndex`, `getDocs`, `deleteDocs`.
> That is the entire surface.
>
> If you are evaluating Mossaic to adopt, swap the corpus for your
> team's research. The interview shape, the persona shape, and the
> affinity-map shape are not Outlay-specific. They are how Mossaic
> structures any research collection. The system is built to be
> repointed at your data without changing any code.

End with one question that requires every layer of the system to
answer:

> "Across all our research, what is the single biggest pain point
> our customers describe, and what is the evidence for it?"

The agent will stitch excerpts across interviews, the Customer
Success snapshot, the survey summary, and the quarterly reports.
The phrase "biggest pain point" appears in none of those documents.
That cross-artifact, cross-study, cross-author semantic aggregation
is what nothing else can answer in under a second.

---

## Likely audience questions

- **How does this scale beyond a small research repository?**
  Moss is a managed retrieval service. The index used here is two
  hundred seven documents because the dataset is two hundred seven
  documents. Larger corpora work the same way. Latency is sub-ten-
  millisecond on warm queries because embeddings are loaded into
  local memory at worker boot.

- **What if our domain is healthcare or legal, not business spend?**
  Swap the corpus. The system is corpus-agnostic. The structure
  that works for interviews and survey results works for any
  research shape with prose and metadata.

- **Why a voice agent specifically?**
  Voice is the most natural query interface for synthesis questions
  that span artifact types. Typing forces you to think in keywords.
  Voice lets you ask the question you actually have. The
  sub-ten-millisecond Moss latency is what makes the loop feel real
  time.

- **Is the Language Model fabricating?**
  Every reply is grounded in the excerpts retrieved that turn. The
  system prompt tells the agent to decline when the corpus does not
  answer. The negative queries in Act 2 are the on-the-spot way to
  demonstrate this.

- **How does new research get in?**
  Drop the file in the Slack channel and ask the bot to index it.
  The next voice turn sees it. The demo in Act 3 is the answer.

- **Can we run the admin bot somewhere other than a virtual machine?**
  The bot is an OpenClaw gateway and Socket Mode-only. No inbound
  ports, no public HTTP endpoint, no container required. It runs
  as a systemd unit on whatever Linux host you provision. The
  `scripts/bootstrap.sh` script is the source of truth for the
  install steps. See `docs/deploy.md`.

- **Where does the Language Model run?**
  The voice agent uses whatever Speech-to-Text, Language Model, and
  Text-to-Speech the Moss platform resolves (Deepgram, OpenAI,
  Cartesia by default). The admin bot picks its Language Model
  through one environment variable, `ADMIN_LLM_MODEL`, which
  accepts OpenAI, Anthropic, Google, Groq, or local models via
  Ollama. See `docs/slack-setup.md` for the provider matrix.
