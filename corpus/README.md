# corpus

Outlay research dataset and the import script that lands it in a Moss
index. The dataset itself (artifact types, embedded patterns, hero
queries, filtering examples) is documented in
[`DATASET.md`](./DATASET.md).

---

## Project layout

```
.
├── README.md           ← this file (running the importer)
├── DATASET.md          ← what's in the corpus
├── package.json        ← npm dependencies + scripts
├── sample.env          ← template — copy to .env and fill in credentials
├── import.mjs          ← npm start — imports the dataset into a Moss index
├── query.mjs           ← npm run query — sanity-check sample query
├── reset.mjs           ← npm run reset — deletes any outlay-* indexes
├── diagnose-single-doc.mjs ← bare-SDK diagnostic — does the SDK work at all?
├── diagnose-real-doc.mjs   ← bare-SDK diagnostic — do real interview docs work?
├── generate-demo-doc.mjs   ← live-demo helper (see "Demo drops" below)
├── env.mjs             ← shared helpers — credential validator
├── indexer.mjs         ← shared helpers — batched addDocs-first upsert + job polling
├── metadata.mjs        ← shared helpers — frontmatter cleaning
├── progress.mjs        ← shared helpers — state-change logger
├── retry.mjs           ← shared helpers — retry-with-backoff
├── *.test.mjs          ← unit tests for each helper (npm test)
└── data/
    ├── interviews/         55 .md files
    ├── survey/             questions.md + responses.csv + summary.md
    ├── personas/           4 .md files
    ├── customer-success/   cs-snapshot-2026-q1.md
    ├── reports/            quarterly-2026-q1.md + quarterly-2025-q4.md
    ├── affinity-maps/      mobile-friction-2026-04.md
    └── eval/               golden-queries.json
```

All prose artifacts use markdown with YAML frontmatter. Survey
responses use CSV. The eval set uses JSON.

---

## Quick start

### Prerequisites

- **Node.js 20.12+** (the npm scripts use Node's built-in `--env-file-if-exists` flag)
- A **Moss account** with a project provisioned. Grab `MOSS_PROJECT_ID` and `MOSS_PROJECT_KEY` from your Moss portal.

### Steps

```bash
# 1. Install dependencies (one-time)
npm install

# 2. Set Moss credentials — pick ONE of the two options below.

#    Option A (recommended): copy the template and fill it in.
#    The npm scripts auto-load .env via `node --env-file-if-exists=.env`.
cp sample.env .env
$EDITOR .env

#    Option B: export them in your shell instead.
export MOSS_PROJECT_ID="proj_..."
export MOSS_PROJECT_KEY="..."

# 3. Import the dataset — prompts for layout (single / two / three indexes)
npm start

# 4. Verify with a sample query (auto-detects which layout you used)
npm run query
```

If credentials are missing or empty, the scripts exit early with a
tailored error.

Expected output from `npm run query`: five top results for the query
*"did users ever complain about scanning receipts being wrong?"* — at
least 3 of which should be `INT-006`, `INT-013`, `INT-016`, `INT-019`,
`INT-024`, or `INT-046`. **None of the matched documents should
contain the technical term for the feature** — that's the
semantic-retrieval point of this query (see
[`DATASET.md` §7](./DATASET.md#7-hero-queries-the-corpus-is-designed-to-answer)).

Re-running the import is safe and idempotent. Document IDs are stable
(`INT-027`, `SURVEY#row-84`, etc.); changed documents get upserted by
`id`, new ones added, unchanged ones no-ops.

---

## Layouts

The import prompts you to choose how the same 207 documents are split
across indexes. Pick whichever fits the demo you're showing.

```
Choose a Moss index layout:

  1) Single index — outlay-research
  2) Two indexes — outlay-primary + outlay-synthesized
  3) Three indexes — outlay-voice + outlay-analysis + outlay-account

Choice [1]:
```

| Layout | Indexes | Holds | Demo narrative |
|---|---|---|---|
| 1 (single, default) | `outlay-research` (207 docs) | everything | "ask one question, retrieve across every artifact type" |
| 2 (split by source) | `outlay-primary` (197) + `outlay-synthesized` (10) | interviews + survey rows / personas + reports + CS + affinity + survey meta | "what users said" vs "what the team made of it" |
| 3 (router-friendly) | `outlay-voice` (197) + `outlay-analysis` (9) + `outlay-account` (1) | as layout 2, but CS broken out | intent classifier picks the index by question type |

To skip the prompt (CI, scripted runs):

```bash
node import.mjs --layout=2
OUTLAY_LAYOUT=2 npm start
```

**Triangulation caveat.** Hero queries #3 (mobile-v2 flip), #6
(Northwind churn arc), and #7 (EA blind spot vs CFO persona) span
artifact types. Under layouts 2 and 3, answering them well requires
querying multiple indexes and merging client-side. Plan for that if
the demo needs those queries to land.

---

## Free-tier index cap

Before any API calls, the import runs a pre-flight `listIndexes()`
check. Moss's free tier caps at **3 indexes per project**, and any
unrelated indexes already on the account count against that. If the
chosen layout would exceed the limit, the script bails with a list of
what's occupying slots and what to do.

```bash
OUTLAY_INDEX_LIMIT=10 npm start    # paid tier with higher cap
```

| Layout | Index count | Free-tier viable |
|---|---|---|
| 1 (single) | 1 | ✓ always |
| 2 (primary / synthesized) | 2 | ✓ unless 2+ unrelated indexes already exist |
| 3 (voice / analysis / account) | 3 | ✓ only if the account is otherwise empty |

---

## Embedding model and batching

The script uses **`moss-minilm`** by default — faster and cheaper, the
right default for development and demo iteration. To switch to
`moss-mediumlm` for higher retrieval accuracy (matters most for the
dataset's semantic-retrieval queries — hero queries #1 and #8 in
particular), edit `MODEL_ID` near the top of `import.mjs` and drop and
recreate the index via `npm run reset && npm start`. The model is
fixed at index-creation time.

Each `createIndex` / `addDocs` call carries at most `batchSize` docs
(default **20**, overridable via `--batch-size=N` or
`OUTLAY_BATCH_SIZE=N`). Sending all 207 docs in a single `createIndex`
call has produced server-side timeouts and wedged builds in practice;
batched calls reliably complete in seconds each.

```bash
node import.mjs --batch-size=10
OUTLAY_BATCH_SIZE=10 npm start
```

---

## Updating the index

Re-run `npm start` with the same layout choice. Document IDs are
stable, so the upsert path updates changed documents in place, adds
new ones, and leaves unchanged ones alone.

To **delete** documents:

```js
await client.deleteDocs('outlay-research', ['INT-027', 'INT-028'])
```

To **drop and recreate** (e.g., to switch embedding models):

```bash
npm run reset    # deletes every outlay-* index this script knows about
npm start
```

`reset.mjs` also honors `OUTLAY_NAME_SUFFIX` (see Troubleshooting).

---

## Troubleshooting

**"Index already exists" on first run.** The script catches this and
falls back to `addDocs` with upsert. For a clean re-import, run
`npm run reset` first.

**Stuck on "build in progress — waiting" for many minutes.** A prior
import was interrupted while Moss was building the index, OR
`createIndex` succeeded server-side but the response timed out
client-side. The script polls `addDocs` for up to 15 minutes hoping
the build settles. First try: `npm run reset && npm start`. If that
doesn't help, use the name-suffix bypass below.

**`createIndex` returns HTTP 409 "build in progress" even after `npm
run reset`.** Moss sometimes leaves a server-side build wedged for an
index name even when `listIndexes()` doesn't show the index and
`deleteIndex()` returns 404. The SDK has no way to cancel an in-flight
build. Bypass by giving every index a suffix:

```bash
# In .env (recommended):
OUTLAY_NAME_SUFFIX=v2

# Or one-off:
node import.mjs --name-suffix=v2
```

Indexes become `outlay-research-v2`, etc. `npm run query` and
`npm run reset` honor the same env var.

**Pre-flight fails with "this run would result in N total indexes,
exceeding the limit of 3."** Moss free-tier cap. The script lists
what's occupying each slot. Delete unrelated indexes from the Moss
portal, pick a smaller layout, or raise the cap with
`OUTLAY_INDEX_LIMIT=N` for paid tiers.

**Diagnosing a failure the above doesn't cover.** Two bare-SDK
diagnostic scripts bypass the import wrapper:

- `node --env-file-if-exists=.env diagnose-single-doc.mjs` — creates one tiny test index. Confirms credentials, SDK, and one-doc lifecycle.
- `node --env-file-if-exists=.env diagnose-real-doc.mjs` — runs a 2×2 matrix (real-vs-ASCII text × full-vs-minimal metadata) with one real interview doc, serialized so the free-tier 3-index cap doesn't trip the run.

**`MOSS_PROJECT_KEY` not loading.** The npm scripts auto-load `.env`
via Node's `--env-file-if-exists` flag — no `dotenv` package needed.
If the script reports the key as missing, either the `.env` file isn't
in this directory, the key isn't declared in it, or its value is
blank. Running `node import.mjs` directly (without `npm start`) skips
the env-file load.

**Hero query #1 returns weak results.** Default `moss-minilm` is not
generalizing well enough. Switch to `moss-mediumlm` (see "Embedding
model" above).

**Tag filtering doesn't work as expected.** Tags are stored as a
comma-joined string (Moss metadata does not support arrays). Use
`$contains` rather than `$eq` to match a single tag.

---

## Demo drops (live ingest)

For the Slack-ingest portion of a live demo, drop a new document into
the knowledge channel and watch the voice agent surface it on the next
turn. `generate-demo-doc.mjs` produces sample artifacts in the right
shape:

```bash
node generate-demo-doc.mjs --list                          # see template catalog
node generate-demo-doc.mjs --type=interview                # default
node generate-demo-doc.mjs --type=cs-note --format=both    # md + json
```

Five templates ship with the script, each containing one unique
findable detail the existing 207 documents do not cover:

| Template | What it adds | Question to ask the voice agent after indexing |
|---|---|---|
| `interview` | New interview with Yara Ramirez of Sundrop Bakery Group | "Did anyone mention the QuickBooks tax identifier being dropped on export?" |
| `cs-note` | Customer Success watch note on Meridian Pediatrics | "Is Meridian Pediatrics at risk over patient-billing routing?" |
| `persona` | Draft "Bootstrapped Founder Eitan" persona | "Is there a bootstrapped founder persona, and what do they need from Outlay?" |
| `affinity` | International transactions affinity cluster | "What did the research show about international transactions or foreign currency on Outlay cards?" |
| `quarterly` | Q2 2026 quarterly insights teaser | "What is the Q2 2026 insight about manager approval streaks?" |

Output lands in `corpus/demo-drops/` (gitignored). The Markdown file
is what the admin Slack bot accepts directly. The JSON variant uses
the `{ id, text, metadata }[]` shape that `moss_index_docs` takes
through its fast path.

Templates are deterministic: re-running with the same `--type` on the
same day produces the same file.

---

## Document granularity

For interviews, personas, reports, CS snapshot, and affinity map we
use **one document per file**. Each interview is 600–900 words; a
persona is ~400 words; reports are 1,500–3,500 words. All are well
within Moss's per-document size and embed comfortably.

**The exception is the survey CSV.** The script expands
`responses.csv` into 142 documents — one per respondent — because the
survey's value is precisely in row-level segment cuts (e.g., "what do
enterprise controllers post-Jan-2026 say"). Indexing it as a single
file would erase that signal. Each row is synthesized into a short
prose document carrying the open-end verbatims, with structured
Likert/demographic data attached as metadata.

`data/eval/golden-queries.json` and this README are **not** indexed.
Indexing the eval set would let retrieval cheat by matching queries
against the expected-answer rationale fields.

---

## Document type breakdown

207 documents total, distributed across one, two, or three indexes
depending on layout choice:

| Document type | Count | One doc per | Layout 2 | Layout 3 |
|---|---|---|---|---|
| `interview` | 55 | interview file | primary | voice |
| `persona` | 4 | persona file | synthesized | analysis |
| `quarterly-report` | 2 | report file | synthesized | analysis |
| `cs-snapshot` | 1 | CS snapshot | synthesized | account |
| `affinity-map` | 1 | affinity map | synthesized | analysis |
| `survey-questions` | 1 | questions file | synthesized | analysis |
| `survey-summary` | 1 | summary file | synthesized | analysis |
| `survey-response` | 142 | CSV row | primary | voice |

For frontmatter schema, metadata fields, filtering examples, and the
hero queries the dataset is designed to answer, see
[`DATASET.md`](./DATASET.md).
