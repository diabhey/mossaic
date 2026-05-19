# Mossaic Demo Guide

A hands-on script for showing Mossaic end to end. Two surfaces (voice
on the web, Slack admin), one shared Moss index, fifteen to twenty
minutes top to bottom. Read sequentially.

## What the audience is about to see

A voice-first research recall system. The fictional product the
research is about is **Outlay**, a business spend management product
(corporate cards, expense approvals). The Moss index holds 207
research artifacts: 55 user interviews, a 142-respondent onboarding
survey, four persona documents, an enterprise customer success
snapshot, two quarterly reports, and an affinity map. None of it is
real. All of it is internally consistent.

Anyone on the product team queries the corpus by voice. Researchers
add new artifacts by uploading them in a private Slack channel where
an OpenClaw bot reads and indexes them. New content is queryable on
the voice agent's very next turn.

## Setup

The local repository is already pointed at the live index. To rebuild
from scratch:

```bash
cd corpus
npm install
cp sample.env .env             # add MOSS_PROJECT_ID and MOSS_PROJECT_KEY
npm run import                 # builds the outlay-research index
```

Verify the live state:

```bash
node list-indexes.mjs          # should list outlay-research with 207 docs
```

Both runtime surfaces are already pointed at `MOSS_INDEX_NAME=outlay-research`
in their deployed environments (Vercel for web, LiveKit secret store
for voice-agent, sops-sealed `.env.enc` for the admin gateway).

## Surface 1: Voice on the web (public)

Open <https://mossaic.vercel.app/>, click the orb, and walk through
the audience personas below. Every reply is grounded in fresh Moss
retrieval, so cross-study clips will surface even when they share no
keywords with the question.

### Persona A. Product Manager planning the next mobile release

Goal: understand what users actually said about mobile capture.

1. **"Did users ever complain about scanning receipts being wrong?"**
   The corpus never uses the term "OCR". Three near-verbatim
   complaints surface from three separate studies. This is the
   semantic-retrieval demonstration moment.
2. **"What slows down approvals?"**
   Two distinct mechanisms surface. Pre-mobile-version-two: manager
   indifference. Post-mobile-version-two: push notifications that
   feel like action without being action.
3. **"Did mobile version two actually help?"**
   Temporal pattern. The same product change shows opposite reactions
   depending on date and persona.

### Persona B. Designer looking at approval ergonomics

1. **"What's most painful for managers when approving expenses?"**
   Triangulates across interviews, customer success notes, and one
   persona document.
2. **"Do executives ever submit their own expenses?"**
   Persona contradiction. Executive Assistant interviews say no.
   The Chief Financial Officer persona document is written as if
   yes.

### Persona C. User Experience Researcher synthesizing across studies

1. **"What do customers who came from Ramp miss?"**
   Segmented retrieval by `prior_tool` metadata.
2. **"What's going wrong at Northwind Logistics?"**
   Cross-artifact triangulation. The account shows up in interviews,
   in the customer success snapshot, and in a quarterly report.
3. **"Is anyone giving up and paying out of pocket?"**
   Pattern recognition. Three near-verbatim quotes across three
   distinct studies.

### Persona D. Customer Success Manager checking themes before a call

1. **"Did Meridian Pediatrics raise compliance concerns?"**
   Sole-mention finding. One healthcare account raises it. No other
   healthcare account does, including much larger ones.
2. **"Is there a feature people keep almost asking for?"**
   Latent-need synthesis. Five separate interviewees describe the
   same need without ever naming the feature (per diem / daily
   allowance). The agent surfaces the cluster.

### Persona E. Executive or Leadership

1. **"If we could fix one thing tomorrow, what would users want?"**
   Cross-artifact aggregation. The agent stitches the magic-wand
   answers across the corpus.

### Negative queries (the right answer is no answer)

These probe topics the corpus deliberately does not cover. A correct
response is "the research does not address this," not a confabulation.

- "What does Outlay charge?" (pricing absent by design)
- "Does Outlay support Xero?"
- "What's the AI assistant like?"
- "How does Outlay handle travel booking?"

Confident hallucinated answers to any of these are a red flag worth
flagging on the spot. Showing the agent decline to invent is half the
demonstration.

## Surface 2: Slack admin (internal)

The admin path demonstrates the live-update flow. Drop a document into
the knowledge channel, watch the bot index it, then ask the voice
agent about its contents. No redeploy, no cache bust.

### Drop a new artifact

1. Open the Slack workspace, navigate to the channel that
   `SLACK_KNOWLEDGE_CHANNEL_ID` points at (defaults to `#knowledge-mgmt`).
2. Drag a research document in. The bot accepts PDF, DOCX, PPTX, XLSX,
   ODT, RTF, CSV, HTML, MD, TXT, or pre-shaped JSON (`{id, text, metadata}[]`).
3. Reply to the upload with `@Mossaic please read and index this`.
4. The bot calls `read_pdf` (or `read_document`), then routes the
   parsed content to the right indexer:
   - JSON arrays already in `{id, text, metadata}[]` shape go through
     `moss_index_docs` (fastest, no language model classification).
   - Frequently-asked-question or paragraph-structured prose goes
     through `moss_index_structured`.
   - Unstructured prose goes through `moss_index` (chunked).
5. The bot replies with the number of entries indexed, the document
   identifier range, and the job identifier.

### Verify the live-update path

Immediately after the bot confirms, re-open the voice agent in the
browser and ask a question only the new document can answer. The
excerpts will include the new content. No deploy, no cache bust.

### Inspection commands worth showing

| Slack prompt | Tool called | What it shows |
|--------------|-------------|---------------|
| `@Mossaic status` | `moss_status` | Every index in the Moss project with document counts |
| `@Mossaic search "phantom feature"` | `moss_query` | Top results with similarity scores |
| `@Mossaic what's in the index?` | `moss_get_index` | Document count, embedding model, last update |
| `@Mossaic how many voice sessions yesterday?` | `neon_sql` | Read-only analytics against the Neon `voice_sessions` table |

## The closing question

End the voice portion with:

> "Across all our research, what is the single biggest pain point our
> customers describe, and what is the evidence for it?"

The agent will stitch excerpts across interviews, the customer
success snapshot, the survey summary, and the quarterly reports. The
phrase "biggest pain point" appears in none of those documents. That
cross-artifact, cross-study, cross-author semantic aggregation is the
point: it is the question shape that nothing else answers under a
second.

## Common questions during the demo

**"Why is the voice latency so low?"** Moss returns sub-10ms on every
query. The voice agent calls Moss in parallel with the language model,
not before it, so retrieval is effectively free in the user's
perceived response time.

**"Are the responses being fabricated?"** Every reply is grounded in
the excerpts retrieved that turn. The system prompt tells the agent to
say so plainly when the corpus does not answer the question. The
negative queries above are the on-the-spot way to demonstrate this.

**"Can the index hold real research?"** Yes. The shape is meant to be
representative of a small product team's research repository. The
import script is in `corpus/import.mjs` and handles upserts (running
it twice is safe).

**"What happens when a researcher adds a new artifact?"** Drop the
file in Slack, ask the bot to index it, and the next voice turn sees
it. The demo above shows this end to end.
