# Outlay Research Recall — Moss Demo Dataset

**A self-contained mock research corpus and import script for a voice-first research-recall demo on Moss.** The dataset stands in for the body of research a real product team would accumulate over 12 months of customer research, and the included script imports it into a Moss index in one command.

Everything in the corpus is fictional — companies, people, transcripts, survey responses, account records, and findings are all invented for demo purposes. Any resemblance to real entities is coincidental.

- **Dataset "today":** 2026-05-18 (the corpus is self-consistent as of this date)
- **Total volume:** 65 files, ~73,000 words of prose + a 142-row CSV
- **Time span covered:** April 2025 through May 2026

---

## Contents

- [1. Project layout](#1-project-layout)
- [2. Quick start — run the import](#2-quick-start--run-the-import)
- [3. The fictional company (Outlay)](#3-the-fictional-company-outlay)
- [4. Dataset artifact types](#4-dataset-artifact-types)
  - [4.1 Interviews](#41-interviews)
  - [4.2 Survey](#42-survey)
  - [4.3 Personas](#43-personas)
  - [4.4 Customer Success snapshot](#44-customer-success-snapshot)
  - [4.5 Quarterly reports](#45-quarterly-reports)
  - [4.6 Affinity map](#46-affinity-map)
  - [4.7 Eval set](#47-eval-set)
- [5. Embedded patterns ("hidden gems")](#5-embedded-patterns-hidden-gems)
- [6. Frontmatter and citation conventions](#6-frontmatter-and-citation-conventions)
- [7. What the import script does](#7-what-the-import-script-does)
- [8. Metadata fields available for filtering](#8-metadata-fields-available-for-filtering)
- [9. Filtering examples](#9-filtering-examples)
- [10. Sample queries the corpus is designed to answer](#10-sample-queries-the-corpus-is-designed-to-answer)
- [11. What's deliberately absent](#11-whats-deliberately-absent)
- [12. Updating the index](#12-updating-the-index)
- [13. Troubleshooting](#13-troubleshooting)
- [14. Quick stats](#14-quick-stats)

---

## 1. Project layout

```
.
├── README.md           ← this file
├── package.json        ← npm dependencies + scripts
├── sample.env          ← template — copy to .env and fill in credentials
├── import.mjs          ← npm start — imports the dataset into a Moss index
├── query.mjs           ← npm run query — sanity-check sample query
├── reset.mjs           ← npm run reset — deletes any outlay-* indexes
├── diagnose-single-doc.mjs ← bare-SDK diagnostic — does the SDK work at all?
├── diagnose-real-doc.mjs   ← bare-SDK diagnostic — do real interview docs work?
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

All prose artifacts use markdown with YAML frontmatter. Survey responses use CSV. The eval set uses JSON.

---

## 2. Quick start — run the import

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

If credentials are missing or empty, the scripts exit early with a tailored error — telling you whether to populate `.env` or export the vars in your shell.

The import prompts you to choose an index layout:

```
Choose a Moss index layout:

  1) Single index — outlay-research
  2) Two indexes — outlay-primary + outlay-synthesized
  3) Three indexes — outlay-voice + outlay-analysis + outlay-account

Choice [1]:
```

Layout 1 is the default; the others split the same ~207 documents across multiple indexes for different demo narratives. See [§7](#7-what-the-import-script-does) for what each layout means.

To skip the prompt (CI, scripted runs), pass a flag or env var:

```bash
node import.mjs --layout=2
OUTLAY_LAYOUT=2 npm start
```

The import chunks docs into batches of 20 by default (one `createIndex` / `addDocs` call per batch, jobs polled sequentially). If you hit Moss-side payload-size or timeout limits, drop the batch size:

```bash
node import.mjs --batch-size=10
OUTLAY_BATCH_SIZE=10 npm start
```

Before any API calls, the import runs a pre-flight `listIndexes()` check. Moss's free tier caps at **3 indexes per project**, and any unrelated indexes already on the account count against that. If the chosen layout would exceed the limit, the script bails with a list of what's occupying slots and what to do (delete unrelated indexes, pick a smaller layout, or raise the cap for paid tiers via `OUTLAY_INDEX_LIMIT=N`).

| Layout | Index count | Free-tier viable |
|---|---|---|
| 1 (single) | 1 | ✓ always |
| 2 (primary / synthesized) | 2 | ✓ unless 2+ unrelated indexes already exist |
| 3 (voice / analysis / account) | 3 | ✓ only if the account is otherwise empty |

```bash
OUTLAY_INDEX_LIMIT=10 npm start    # paid tier with higher cap
```

If a previous interrupted import left a server-side build wedged for `outlay-research` (Moss returns HTTP 409 "build in progress" on every `createIndex` for the name, and `deleteIndex` doesn't cancel an in-flight build), bypass it by giving every index a suffix:

```bash
node import.mjs --name-suffix=v2
OUTLAY_NAME_SUFFIX=v2 npm start
```

Indexes become `outlay-research-v2`, `outlay-primary-v2`, etc. `npm run query` and `npm run reset` both honor the same env var so they target the suffixed names without further flags. See `sample.env` for the full list of supported overrides.

Expected output from `npm run query`: five top results for the query *"did users ever complain about scanning receipts being wrong?"* — at least 3 of which should be `INT-006`, `INT-013`, `INT-016`, `INT-019`, `INT-024`, or `INT-046` (where the pain is most clearly articulated). **None of the matched documents should contain the technical term for the feature** — that's the semantic-retrieval point of this query. See [§10](#10-sample-queries-the-corpus-is-designed-to-answer).

Re-running the import is safe and idempotent — see [§12](#12-updating-the-index).

---

## 3. The fictional company (Outlay)

**Outlay** is a fictional spend-management SaaS company. ~4 years old, Series B, ~150 employees. It operates in a competitive market — real competitors (Brex, Ramp, Concur, Expensify, Divvy) are mentioned naturally in participant speech; one fictional competitor (**Chartwell**) absorbs any pointedly negative comparisons.

### Product surfaces (five only)

1. **Corporate cards** — physical and virtual cards issued to employees
2. **Expense submission & approval** — submitter workflow + manager approval chains
3. **Mobile receipt capture** — phone-based receipt scanning and submission
4. **Accounting sync** — QuickBooks and NetSuite (only) integrations
5. **Budgets and spend limits** — category caps and policy-based controls

**Not in the product** (and deliberately absent from the corpus as features): travel booking, bill pay, vendor management, FX / multi-currency, Xero or any accounting integration beyond the two listed, and any AI assistant.

### Customer base

31 fictional customer companies across:

- **Segments:** ~25% SMB (10–50 employees), ~60% mid-market (50–500), ~15% enterprise (500+)
- **Verticals:** tech (SaaS, gaming, analytics, robotics, biotech), professional services (legal, PE, consulting, architecture, marketing, tax), healthcare (network, ophthalmology, pediatric, veterinary), manufacturing (general, defense, cabinetry), hospitality (multi-property hotels), media (publishing), logistics, financial services (insurance), food, retail, design

### Key product event

**Mobile v2 launched on 2026-01-12.** This is load-bearing for the dataset — sentiment data shifts measurably across this date. Pre-launch interviews describe substantial mobile pain. Post-launch interviews split into:

- **Submitters** who praise the new app (capture is dramatically better, auto-categorization works)
- **Controllers** who complain that approvals have actually *slowed down* — managers stopped opening laptops in favor of mobile push notifications that they then swipe away without acting on

Same product change. Opposite reactions. This bifurcation is visible across interviews, the survey time-series, the Q1 2026 report, and the affinity map.

---

## 4. Dataset artifact types

### 4.1 Interviews

55 transcripts of user research interviews, each 600–900 words. Distributed across four study waves:

| Wave | Period | Interviews | Mobile-v2 status |
|---|---|---|---|
| Discovery-2025-Q2 | Apr–Jun 2025 | 12 | Pre-launch; bitter mobile complaints |
| Mobile-Beta-2025-Q4 | Oct–Dec 2025 | 12 | Closed beta cohort |
| Post-Launch-2026-Q1 | Jan–Mar 2026 | 15 | First wide-cohort read post-launch |
| Enterprise-Deep-Dive-2026-Q2 | Apr–May 2026 | 16 | Enterprise focus; late post-launch |

**Filename convention:** `INT-NNN_segment_role_firstname-lastname.md` (zero-padded ID; segment ∈ {smb, midmkt, enterprise}; role ∈ {controller, submitter, cfo, ap, ea}; lowercase-hyphenated name).

**Persona distribution across the 55:**

- 20 controllers (mid-market and enterprise heavy)
- 15 expense submitters
- 8 CFOs / VP Finance
- 7 AP specialists
- 5 EAs (executive assistants)

**Two interviewers:** Maya Rodriguez (lead UXR, "tell me about a time…" style) led ~70%; Jordan Park (PM moonlighting on research, jumps to features faster) led ~30%.

**Transcript structure** (per file):

- YAML frontmatter (see [§6](#6-frontmatter-and-citation-conventions))
- H1 title: `# INT-NNN — Name, Role @ Company`
- Metadata block (Study / Date / Interviewer / Duration / Context)
- 20–35 turns of dialogue, each prefixed `**[turn-N] R:**` (researcher) or `**[turn-N] P:**` (participant)
- 2–4 inline researcher notes formatted as `> [Note: ...]`
- Closing post-interview notes paragraph

**Excerpt-level citations:** turn anchors let citations point at specific moments — e.g., `INT-027#turn-10`.

### 4.2 Survey

A 142-respondent onboarding pulse survey across three files:

- **`questions.md`** — the 10 survey questions (6 Likert 1–5, 4 open-ended)
- **`responses.csv`** — 142 row-level responses with columns: `respondent_id, submitted_at, company_size, role, tenure_months, q1–q10`. Submissions span Apr 2025 through Apr 2026.
- **`summary.md`** — aggregate stats with verbatim quotes pulled from the open-ends, organized around the two headline findings (mobile-Q5 temporal split; enterprise-controller-Q6 post-v2 drop)

Row-level data is designed so segment cuts produce meaningful differences. For example:

- Submitter Q5 (mobile satisfaction) averages **2.4 pre-2026-01-12** and **4.7 post** — a clear temporal split visible from the CSV
- Enterprise controller Q6 (approval speed) averages **2.3 pre** and **1.4 post** — the inverse of the submitter shift
- Q9 (prior tool) distribution: ~34% Concur, ~25% Ramp, ~22% none/spreadsheets, ~9% Expensify, ~10% other

### 4.3 Personas

Four persona documents describing the four most common research subjects:

| File | Persona | Anchor interview |
|---|---|---|
| `controller.md` | Controller Carmen | INT-003 (Carmen Okafor) |
| `submitter.md` | Submitter Sam | INT-013 (Yusuf Akinwale) |
| `cfo.md` | CFO Devika | INT-015 (composite — see caveat below) |
| `ap-specialist.md` | AP Specialist Priya | INT-014 (Priya Ramachandran) |

Schema per persona: one-line summary, top 3 jobs-to-be-done, top 3 pains, top 3 gains, 3 anchor quotes citing specific interview IDs, behavioral signals, related personas.

**The CFO persona doc carries an important caveat:** it reflects observed behavior in dashboards and finance-leader interview content, not direct self-reports of expense-submission behavior. All 5 EA interviews independently reveal that executives do not submit their own expenses — their EAs do. This is itself one of the embedded patterns (see [§5 #8](#5-embedded-patterns-hidden-gems)).

There is no persona doc for EAs — n=5 was deemed too small.

### 4.4 Customer Success snapshot

`cs-snapshot-2026-q1.md` — a Q1 2026 portfolio review of 12 named customer accounts. Each account includes ARR, health score (1–10), status, latest CSM notes, open risks/opportunities, and citations to relevant interviews:

| Status | Accounts |
|---|---|
| Expansion | 3 (Helix Robotics, Tidewater Software, Cinderbloc Games) |
| Healthy | 5 (Brightline Analytics, Foxglove Marketing, Cascade Defense, Apex Legal, Vanguard Healthcare) |
| At-risk | 3 (Northwind Logistics, Heron Bay Hotels, Ironwood Manufacturing) |
| Churned (Q4 2025) | 1 (Quill & Quire Publishing) |

Plus a watch-flag note on **Meridian Pediatrics** (sole HIPAA-adjacent concern in the entire portfolio — see [§5 #10](#5-embedded-patterns-hidden-gems)).

### 4.5 Quarterly reports

Two internal UXR quarterly reports:

- **`quarterly-2025-q4.md`** (~1,500 words) — Written 2026-01-08, *before* the v2 launch. Covers Waves 1–2. Tone: cautiously optimistic. Useful for "what did we used to think?" temporal queries.
- **`quarterly-2026-q1.md`** (~3,500 words) — Written 2026-04-30, post-launch. Covers Wave 3 and early Wave 4. Five findings (mobile-v2 bifurcation, residual receipt-capture pain, latent daily-allowance need, enterprise auto-approve split, onboarding cost center), persona spotlights, watch list, methodology appendix.

Each finding cites 2–4 source interviews by ID (e.g., `INT-028#turn-14`).

### 4.6 Affinity map

`mobile-friction-2026-04.md` — A post-launch affinity-cluster of mobile friction signals (dated 2026-04-15). Four clusters:

- **A:** "I love the new mobile app" — positive submitter cluster (included for completeness)
- **B:** "Receipt capture is better but still wrong sometimes" — residual capture-accuracy pain, now dominated by date-misreads
- **C:** "Why are approvals slower now?" — the controller-side complaint
- **D:** "The iPad thing" — undocumented UI defect collected from 3 of 4 interviews that mention it

Markdown table format: cluster → verbatim quote → source citation.

### 4.7 Eval set

`golden-queries.json` — 8 hero queries and 7 negative queries for testing retrieval quality. Each entry includes:

- `query` — the natural-language query string
- `demonstrates` — what retrieval capability it exercises
- `expected_sources` — interview IDs, survey rows, or report sections that should be cited
- `should_not_cite` — IDs that would indicate a confused match (where applicable)
- `rationale` — what a good answer looks like

**This file is for testing the retrieval system. It is NOT part of the demoed corpus** — the import script skips it. See [§7](#7-what-the-import-script-does).

---

## 5. Embedded patterns ("hidden gems")

The dataset has 10 deliberately planted patterns plus 2 bonus moments. Each spans multiple artifacts so retrieval has to triangulate to surface them coherently. These are what make the dataset feel "intelligent" under cross-artifact queries.

### 1. Marcus Aldridge — recurring named character

PM on Helix Robotics' field demo team. Appears in interview INT-027, quoted in the Q1 2026 report, profiled in the CS snapshot, referenced in two other interview notes (INT-032, INT-036), and submitted survey row 84. A query like "what does Marcus think about Outlay?" should return a coherent profile assembled from 4+ artifacts.

### 2. Northwind Logistics churn arc

$385k-ARR enterprise account at risk of churning to Brex. Four Northwind employees interviewed — controller (INT-041), EA (INT-042), CFO (INT-051), submitter (INT-052). The CS snapshot lists them at-risk; the Q1 report flags them on the watch list. The submitter is brand-loyal but knows about internal switch talk. Reading any single artifact undersells the situation; reading all 6 together resolves a full picture including the 3-point "path back" framework and the late-June board sub-committee deadline.

### 3. Phantom daily-allowance feature

A latent product need surfaced by five interviewees across five verticals (INT-008 legal associate, INT-019 field-service tech, INT-027 robotics PM, INT-044 defense controller, INT-050 PE controller) plus four survey rows. **None of them name the feature.** They describe it as "a flat daily thing," "just a number per day," "stop making me itemize coffee," "a daily allowance and be done." The Q1 report surfaces it explicitly as Finding 3.

### 4. iPad modal bug — undocumented

Four interviewees casually mention that a modal closes when scrolling on iPad (INT-014, INT-022, INT-038, INT-049). The affinity map collects 3 of the 4; INT-049's mention is intentionally not collected, so retrieval can demonstrate finding content outside of the official documents. No support ticket exists, no report mentions it, no survey row references it.

### 5. "I just gave up and paid out of pocket" — viral phrasing

Three submitters in three different study waves use nearly the same sentence, with different dollar amounts:

- INT-006 (Tomás Reyes) — "forty-two bucks"
- INT-029 (Wendell Okorie) — "twenty-eight dollars"
- INT-046 (Demetri Pappas) — "sixty bucks"

Two survey rows echo the phrasing (#022, #067). Retrieval should surface a **pattern**, not a single hit.

### 6. Mobile v2 sentiment flip — temporal

Same product event (Jan 12, 2026 launch), opposite reactions depending on persona and date:

- **Pre-launch interviews:** bitter submitter mobile complaints
- **Post-launch submitter interviews:** warm praise (INT-026 Renata returning, INT-027 Marcus, INT-032 Liyana, INT-036 Pernilla)
- **Post-launch controller interviews:** a *new* complaint that approvals have slowed because managers swipe away mobile push without acting (INT-028 Solène, INT-030, INT-037, INT-041, INT-045, INT-047, INT-055)

Visible in interviews, survey time-series, the Q1 report, and the affinity map.

### 7. Ramp vs. Concur refugees — segmented memory

Customers who migrated from Ramp consistently miss Ramp's auto-categorization (INT-013, INT-022, INT-024, INT-027). Customers from Concur celebrate escaping Concur's UI (INT-002, INT-014, INT-036, INT-043). Different "miss" lists per origin. Filter by interview frontmatter `prior_tool` to surface either group.

### 8. EA blind spot

All 5 EA interviews (INT-007, INT-018, INT-033, INT-042, INT-053) independently reveal that the executive in question has never logged into Outlay — the EA does the expensing. This implicitly contradicts the CFO persona doc (which the doc itself acknowledges via caveat).

### 9. Carmen near-duplicate quote

The Controller persona doc and INT-003 share an anchor quote almost verbatim:

> "The close doesn't wait. I can have the slickest tool in the world, but if it can't get me to a clean trial balance by the fifth, I'm doing journal entries at midnight anyway."

Demonstrates provenance — the persona was built from this interview.

### 10. Healthcare / HIPAA exception

Meridian Pediatrics (Anya Lockhart, INT-039) is the **only** account to raise that receipts can carry visible patient information and that they're unsure about HIPAA-compliant storage or a BAA. Even Vanguard Healthcare (the largest healthcare account by ARR) does not raise it. Surfaces once in the interview, once in the CS snapshot's "other accounts of note," and as a one-line item in the Q1 report's watch list.

### Bonus moments

- **Fraud-caught story** at Brightline Analytics (INT-035, Joaquin Méndez): Outlay's controls detected an employee charging ~$8k of family meals as client meals over 90 days. Flattering to the product.
- **Layoff context** at Ironwood Manufacturing (INT-037, Greta Hofmann): brief, matter-of-fact mention that the controller now also does AP because of February layoffs. Surfaces in the interview and the CS snapshot.

---

## 6. Frontmatter and citation conventions

### Frontmatter schema (all prose artifacts)

```yaml
---
id: INT-027                   # stable identifier
type: interview               # interview | survey-* | cs-snapshot | quarterly-report | persona | affinity-map | eval-set
date: 2026-01-21
study: Post-Launch-2026-Q1    # interviews only
persona: submitter            # controller | submitter | cfo | ap | ea
segment: midmkt               # smb | midmkt | enterprise
company: Helix Robotics
company_size: 220
vertical: tech
interviewer: Jordan Park      # interviews only
prior_tool: ramp              # ramp | concur | expensify | none | other
participant_name: Marcus Aldridge
participant_role: Product Manager, Field Demo Team
tags: [mobile-ux, policy-ambiguity, receipt-capture]
---
```

### Closed tag taxonomy

The `tags:` field uses a closed taxonomy (10 themes) so retrieval filters are reliable:

`receipt-capture`, `approval-delays`, `policy-ambiguity`, `mobile-ux`, `accounting-integration`, `month-end-close`, `onboarding`, `card-decline`, `audit-log`, `budgets`

### Citation conventions

| Form | Meaning |
|---|---|
| `[[INT-027]]` | Reference to a whole interview |
| `[[INT-027#turn-10]]` | Reference to a specific dialogue turn |
| `[[SURVEY#row-84]]` | Reference to a specific survey response |
| `[[CS-2026-Q1#northwind]]` | Reference to a CS snapshot section |
| `[[REPORT-2026-Q1#finding-1]]` | Reference to a report section |
| `[[persona-controller]]` | Reference to a persona doc |

---

## 7. What the import script does

`import.mjs` reads `data/`, builds Moss `DocumentInfo` objects, and creates one or more Moss indexes — your choice at runtime. A few design choices are baked in:

### Three layout options at the prompt

The same ~207 documents can be split across indexes in three ways. Pick whichever fits the demo you're showing. None of them change the data — only how it's grouped at retrieval time.

**Layout 1 — Single index (default).** One index named `outlay-research` holding all 207 docs. Matches the demo's voice-agent pattern of "ask one question, retrieve across every artifact type." Use this unless you have a specific reason to split.

**Layout 2 — "Raw voice" vs "synthesized findings" (2 indexes).**

| Index | Docs | Holds |
|---|---|---|
| `outlay-primary` | 197 | interviews + survey responses |
| `outlay-synthesized` | 10 | personas + reports + CS snapshot + affinity map + survey meta |

Demos the distinction between **what users actually said** and **what the team made of it**. Useful for "search the source" vs "search the analysis" narratives.

**Layout 3 — Router-friendly (3 indexes).**

| Index | Docs | Holds |
|---|---|---|
| `outlay-voice` | 197 | interviews + survey responses |
| `outlay-analysis` | 9 | personas + reports + affinity map + survey meta |
| `outlay-account` | 1 | CS snapshot |

Sets up a natural query-router demo: an intent classifier picks the index by question type — "what did users say?" → voice, "what did our team conclude?" → analysis, "what's happening at account X?" → account.

**Note on multi-index layouts and triangulation queries.** Hero queries #3 (mobile-v2 flip), #6 (Northwind churn arc), and #7 (EA blind spot vs CFO persona) span artifact types. Under layouts 2 and 3, answering these well requires querying multiple indexes and merging client-side — the dataset can't triangulate from inside a single index that doesn't hold all the pieces. Plan for that if the demo needs them to land.

### Document granularity: one doc per source file (with one exception)

For interviews, personas, reports, CS snapshot, and affinity map we use **one document per file**. Each interview is 600–900 words; a persona is ~400 words; reports are 1,500–3,500 words. All are well within Moss's per-document size and embed comfortably.

**The exception is the survey CSV.** The script expands `responses.csv` into 142 documents — one per respondent — because the survey's value is precisely in row-level segment cuts (e.g., "what do enterprise controllers post-Jan-2026 say"). Indexing it as a single file would erase that signal. Each row is synthesized into a short prose document carrying the open-end verbatims, with structured Likert/demographic data attached as metadata.

### What is NOT indexed

- **`data/eval/golden-queries.json`** — this is a test set for verifying retrieval quality. Indexing it would let retrieval cheat by matching queries against the expected-answer rationale fields.
- **`README.md`** (this file) — meta-documentation, not research content.

The script skips these.

### Metadata: flat key-value, arrays flattened to CSV strings

Moss metadata is flat key-value. Where the source frontmatter has array fields (e.g., `tags: [mobile-ux, receipt-capture]`), the script joins them into a comma-separated string (`"mobile-ux,receipt-capture"`). To filter on a tag, use a substring/contains match — see [§9](#9-filtering-examples).

### Batching

Each `createIndex` / `addDocs` call carries at most `batchSize` docs (default **20**, overridable via `--batch-size=N` or `OUTLAY_BATCH_SIZE=N`). The script chunks the document set, creates the index with the first chunk, then `addDocs`-upserts each remaining chunk sequentially. Sending all 207 docs in a single `createIndex` call has produced server-side timeouts and wedged builds in practice; batched calls reliably complete in seconds each.

### Job-status polling

After every `createIndex` / `addDocs` call that returns a `jobId`, the script polls `getJobStatus(jobId)` every 5 s until the job reports a terminal state. This is what lets the spinner show real progress (`embedding 47%`) and what guarantees one batch's build finishes before the next batch starts — overlapping writes on the same index can trigger Moss's 409 "build in progress" cascade.

### Pre-flight check

Before any API calls, the script runs `listIndexes()` and compares its results against the layout's index names. If the total would exceed `OUTLAY_INDEX_LIMIT` (default 3 = Moss free-tier cap), it bails with a list of what's occupying which slot and how to proceed. This catches free-tier quota issues before they surface as cryptic HTTP 429 errors mid-import.

### Wedge recovery and the name-suffix escape hatch

If `createIndex` returns 409 "build in progress" (a prior interrupted run started a build that's still running server-side, or our own retry race created a phantom build), the script enters a polling loop: probe `addDocs` and read `getIndex` status until the build settles, with a 15-minute budget. If 15 minutes is not enough — Moss's stuck builds can persist for hours, and `deleteIndex` does not cancel an in-flight build — append a suffix to every index name via `--name-suffix=v2` or `OUTLAY_NAME_SUFFIX=v2`. The script then creates `outlay-research-v2` (or your suffix) instead of `outlay-research`, bypassing the wedged name entirely. `query.mjs` and `reset.mjs` honor the same env var.

### Embedding model

The script uses **`moss-minilm`** by default for faster/cheaper indexing — the right default for development and demo iteration. To switch to `moss-mediumlm` for higher retrieval accuracy (matters most for the dataset's semantic-retrieval queries — hero queries #1 and #8 in particular, see [§10](#10-sample-queries-the-corpus-is-designed-to-answer)), edit `MODEL_ID` near the top of `import.mjs` and re-create the index ([§12](#12-updating-the-index)).

### Document type breakdown

207 documents total, distributed across one, two, or three indexes depending on layout choice:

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

---

## 8. Metadata fields available for filtering

| Field | Type | Where it appears | Values |
|---|---|---|---|
| `type` | string | all docs | `interview`, `persona`, `quarterly-report`, `cs-snapshot`, `affinity-map`, `survey-questions`, `survey-summary`, `survey-response` |
| `date` | string (ISO) | all dated docs | `YYYY-MM-DD` |
| `study` | string | interviews, reports, CS, affinity | `Discovery-2025-Q2`, `Mobile-Beta-2025-Q4`, `Post-Launch-2026-Q1`, `Enterprise-Deep-Dive-2026-Q2` |
| `persona` | string | interviews | `controller`, `submitter`, `cfo`, `ap`, `ea` |
| `segment` | string | interviews | `smb`, `midmkt`, `enterprise` |
| `company` | string | interviews | Helix Robotics, Northwind Logistics, etc. (31 companies) |
| `company_size` | number | interviews | 12 – 2000 |
| `vertical` | string | interviews | tech, healthcare, manufacturing, etc. |
| `prior_tool` | string | interviews, survey-response | `ramp`, `concur`, `expensify`, `none`, `other` |
| `interviewer` | string | interviews | `Maya Rodriguez`, `Jordan Park` |
| `participant_name` | string | interviews | full name |
| `participant_role` | string | interviews | job title |
| `tags` | string (CSV) | most docs | comma-joined themes from the closed taxonomy ([§6](#6-frontmatter-and-citation-conventions)) |
| `submitted_at` | string (ISO) | survey-response | `YYYY-MM-DD` |
| `role` | string | survey-response | `controller`, `submitter`, `cfo`, `ap`, `ea`, `other` |
| `tenure_months` | number | survey-response | 2 – 32 |
| `q1`…`q6` | number | survey-response | 1 – 5 (Likert) |

---

## 9. Filtering examples

Moss accepts a `filter` in `QueryOptions` using `MetadataFilter` with comparison operators and `$and`/`$or` composition. A few patterns useful for this dataset:

**Only enterprise controllers, post-launch:**

```js
const result = await client.query(
  'outlay-research',
  'what slows down approvals?',
  {
    topK: 5,
    filter: {
      $and: [
        { type: { $eq: 'interview' } },
        { persona: { $eq: 'controller' } },
        { segment: { $eq: 'enterprise' } },
        { date: { $gte: '2026-01-12' } },
      ],
    },
  },
)
```

**Only customers who came from Ramp** (hero query #4):

```js
const result = await client.query(
  'outlay-research',
  'what do users miss from their previous tool?',
  {
    topK: 5,
    filter: { prior_tool: { $eq: 'ramp' } },
  },
)
```

**Survey rows with low mobile satisfaction:**

```js
const result = await client.query(
  'outlay-research',
  'mobile capture problems',
  {
    topK: 20,
    filter: {
      $and: [
        { type: { $eq: 'survey-response' } },
        { q5: { $lte: 2 } },
      ],
    },
  },
)
```

**Anything tagged with `audit-log`** (substring match on the CSV-joined tags string):

```js
const result = await client.query(
  'outlay-research',
  'audit trail and policy enforcement',
  {
    topK: 5,
    filter: { tags: { $contains: 'audit-log' } },
  },
)
```

The `alpha` option in `QueryOptions` controls semantic-vs-keyword balance (1.0 = pure semantic, 0.0 = pure keyword, default 0.8). For the dataset's semantic-retrieval gems (hero queries #1 and #8) keep `alpha` at the default or higher.

---

## 10. Sample queries the corpus is designed to answer

The eval set's 8 hero queries demonstrate distinct retrieval capabilities:

| # | Query | Demonstrates |
|---|---|---|
| 1 | "did users ever complain about scanning receipts being wrong?" | Semantic retrieval — the technical term for receipt-scanning never appears in the corpus |
| 2 | "what slows down approvals?" | Cross-artifact aggregation across two distinct mechanisms (pre-v2 manager indifference; post-v2 mobile-push-feels-like-action) |
| 3 | "did mobile v2 actually help?" | Temporal pattern — same product change, opposite reactions depending on date and persona |
| 4 | "what do customers who came from Ramp miss?" | Segmented retrieval — filter by frontmatter `prior_tool` |
| 5 | "is anyone giving up and paying out of pocket?" | Pattern recognition — three near-verbatim quotes across three different studies |
| 6 | "what's going wrong at Northwind Logistics?" | Triangulation across interviews, CS snapshot, and report |
| 7 | "do executives ever submit their own expenses?" | Persona-specific contradiction — EA interviews vs. CFO persona doc |
| 8 | "is there a feature people keep almost asking for?" | Latent-need synthesis — a feature 5 interviewees describe without naming |

Plus 7 negative queries that probe things the corpus deliberately does not cover: FX, bill pay, pricing tiers, AI assistant, Xero, travel booking, vendor management. A correct answer is "the corpus does not address this," not a confabulation.

Full eval set with expected source IDs lives at `data/eval/golden-queries.json`.

---

## 11. What's deliberately absent

These absences are themselves load-bearing for the demo:

- **The technical term for receipt-scanning** never appears anywhere in the corpus. Receipt-capture pain is described in lay terms ("the scan got the date wrong," "the app read the total as the tip"). This is what enables hero query #1 to demonstrate semantic retrieval.
- **The name of the daily-allowance feature** ("per diem") never appears. The need is articulated entirely in lay phrasings. This is what enables hero query #8 to demonstrate latent-need synthesis.
- **Pricing discussion** does not appear in any survey open-end or interview. The survey summary explicitly flags this absence.
- **Product surfaces not in Outlay** (FX, bill pay, vendor management, travel booking, Xero, AI assistant) are never claimed as features. Travel booking is mentioned once as something handled by *a different tool* in INT-027.
- **HIPAA / PHI concerns** are raised by exactly one account (Meridian Pediatrics) — even healthcare accounts much larger than Meridian do not raise it. Sole-mention finding.

If retrieval surfaces any of these as if they exist in the product, that's a hallucination signal worth investigating.

---

## 12. Updating the index

The import script is idempotent. Re-running it triggers an `addDocs` upsert path automatically: changed documents get updated by `id`, new ones are added, unchanged ones are no-ops. Document IDs are stable (`INT-027`, `SURVEY#row-84`, etc.).

To **delete** a document or batch of documents:

```js
await client.deleteDocs('outlay-research', ['INT-027', 'INT-028'])
```

To **drop and recreate** (e.g., to switch from `moss-minilm` to `moss-mediumlm`, or vice versa — the model is fixed at index-creation time):

```bash
npm run reset    # deletes every outlay-* index this script knows about
npm start
```

`reset.mjs` also honors `OUTLAY_NAME_SUFFIX`, so it will delete both the base names and the suffixed variants if the env var is set.

---

## 13. Troubleshooting

**"Index already exists" on first run.** The script catches this and falls back to `addDocs` with upsert. If you want a clean re-import, run `npm run reset` first (see [§12](#12-updating-the-index)).

**Stuck on "build in progress — waiting" for many minutes.** A prior import was interrupted while Moss was building the index, OR `createIndex` succeeded server-side but the response timed out client-side. The script polls `addDocs` for up to 15 minutes hoping the build settles. The elapsed-time line (`waiting 37s (up to 15 min)`) lets you decide when to bail. First try: `npm run reset && npm start`. If that doesn't help — see the next item.

**`createIndex` returns HTTP 409 "build in progress" even after `npm run reset`.** Moss sometimes leaves a server-side build wedged for an index name even when `listIndexes()` doesn't show the index and `deleteIndex()` returns 404. The SDK has no way to cancel an in-flight build. Bypass by using a different index name:

```bash
# In .env (recommended):
OUTLAY_NAME_SUFFIX=v2

# Or one-off:
node import.mjs --name-suffix=v2
```

`outlay-research-v2` (etc.) is created fresh; `query.mjs` and `reset.mjs` pick up the suffix automatically.

**Pre-flight fails with "this run would result in N total indexes, exceeding the limit of 3."** Moss free-tier caps at 3 indexes per project. The script lists what's occupying each slot and suggests three actions: delete unrelated indexes, pick a smaller layout, or raise the cap via `OUTLAY_INDEX_LIMIT=N` for paid tiers. The "1 existing" indexes from prior `diagnose-*` runs or other projects count against the cap — open the Moss portal to identify and delete them.

**Diagnosing a failure that the above doesn't cover.** Two bare-SDK diagnostic scripts bypass the import wrapper entirely so you can see what Moss actually returns:

- `node --env-file-if-exists=.env diagnose-single-doc.mjs` — creates one tiny test index from scratch. Confirms credentials, SDK, and one-doc lifecycle work.
- `node --env-file-if-exists=.env diagnose-real-doc.mjs` — runs a 2×2 matrix (real-vs-ASCII text × full-vs-minimal metadata) with one real interview doc, serialized so the free-tier 3-index cap doesn't trip the run. Each test creates → uses → deletes its index, then auto-interprets the pass/fail pattern.

**`MOSS_PROJECT_KEY` not loading.** The npm scripts auto-load `.env` from the current directory via Node's `--env-file-if-exists` flag — no `dotenv` package needed. If the script reports the key as missing, either the `.env` file isn't in this directory, the key isn't declared in it, or its value is blank. Copy `sample.env` to `.env` and fill in the values (or export them in your shell). Running `node import.mjs` directly (without `npm start`) skips the env-file load — use the npm scripts or pass the flag yourself.

**Hero query #1 returns weak results.** Likely cause is the default `moss-minilm` not generalizing well enough for this query. The hero queries exercise semantic generalization (the technical term for receipt-scanning is never in the corpus); `moss-mediumlm` handles it noticeably better at the cost of slower indexing. Drop and re-create the index with `MODEL_ID = 'moss-mediumlm'` in `import.mjs` ([§12](#12-updating-the-index)).

**Tag filtering doesn't work as expected.** Tags are stored as a comma-joined string (Moss metadata doesn't support arrays). Use `$contains` rather than `$eq` to match a single tag. To match multiple tags, combine `$contains` filters under `$and`.

**Need to re-index after editing source files.** Just run `npm start` again (use the same layout choice you used originally — upsert is per-index). If you change a document's `id` (rare — the IDs are stable identifiers from the frontmatter), delete the old ID first with `deleteDocs`.

**Want artifact-typed indexes instead of one combined index.** Layouts 2 and 3 already do this — pick `2` or `3` at the import prompt (or via `--layout=2` / `OUTLAY_LAYOUT=3`). See [§7](#7-what-the-import-script-does) for the index breakdown and the triangulation-query caveat for multi-index layouts.

---

## 14. Quick stats

| Metric | Value |
|---|---|
| Source artifacts | 65 files |
| Total prose | ~73,000 words (.md) + 142-row CSV |
| Time span covered | Apr 2025 – May 2026 (13 months) |
| Interviews | 55 (4 study waves) |
| Survey respondents | 142 |
| Named customer companies | 31 fictional |
| Personas documented | 4 (no EA persona — n=5 too small) |
| Customer Success accounts profiled | 12 (in main snapshot) + 1 (watch-flag) |
| Quarterly reports | 2 (Q4 2025, Q1 2026) |
| Affinity maps | 1 |
| Hidden patterns planted | 10 + 2 bonus |
| Eval set hero queries | 8 |
| Eval set negative queries | 7 |
| Documents created in Moss after import | ~207 |

---

## 15. Generating fresh documents for a live demo

For the Slack-ingest portion of a live demo, drop a new document into
the knowledge channel and watch the voice agent surface it on the
next turn. The helper script `generate-demo-doc.mjs` produces sample
artifacts in the right shape:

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
through its fast path. Both are safe to drop in Slack; the bot picks
the right indexer based on the file extension.

The templates are deterministic. Re-running with the same `--type` on
the same day produces the same file. Pick the template that fits the
demo flow you want to land.
