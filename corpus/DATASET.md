# Outlay research corpus — dataset reference

What's in the corpus, how it's structured, and the patterns retrieval
is designed to surface. For how to import it into a Moss index, see
[`README.md`](./README.md).

Everything in this corpus is fictional. Companies, people, transcripts,
survey responses, account records, and findings are invented for demo
purposes. Any resemblance to real entities is coincidental.

- **Dataset "today":** 2026-05-18 (self-consistent as of this date)
- **Total volume:** 65 files, ~73,000 words of prose + a 142-row CSV
- **Time span covered:** April 2025 through May 2026

---

## Contents

- [1. The fictional company (Outlay)](#1-the-fictional-company-outlay)
- [2. Artifact types](#2-artifact-types)
  - [2.1 Interviews](#21-interviews)
  - [2.2 Survey](#22-survey)
  - [2.3 Personas](#23-personas)
  - [2.4 Customer Success snapshot](#24-customer-success-snapshot)
  - [2.5 Quarterly reports](#25-quarterly-reports)
  - [2.6 Affinity map](#26-affinity-map)
  - [2.7 Eval set](#27-eval-set)
- [3. Embedded patterns ("hidden gems")](#3-embedded-patterns-hidden-gems)
- [4. Frontmatter and citation conventions](#4-frontmatter-and-citation-conventions)
- [5. Metadata fields available for filtering](#5-metadata-fields-available-for-filtering)
- [6. Filtering examples](#6-filtering-examples)
- [7. Hero queries the corpus is designed to answer](#7-hero-queries-the-corpus-is-designed-to-answer)
- [8. What's deliberately absent](#8-whats-deliberately-absent)
- [9. Quick stats](#9-quick-stats)

---

## 1. The fictional company (Outlay)

**Outlay** is a fictional spend-management SaaS company. ~4 years old,
Series B, ~150 employees. It operates in a competitive market. Real
competitors (Brex, Ramp, Concur, Expensify, Divvy) are mentioned
naturally in participant speech; one fictional competitor (**Chartwell**)
absorbs any pointedly negative comparisons.

### Product surfaces (five only)

1. **Corporate cards** — physical and virtual cards issued to employees
2. **Expense submission & approval** — submitter workflow + manager approval chains
3. **Mobile receipt capture** — phone-based receipt scanning and submission
4. **Accounting sync** — QuickBooks and NetSuite (only) integrations
5. **Budgets and spend limits** — category caps and policy-based controls

**Not in the product** (and deliberately absent from the corpus as
features): travel booking, bill pay, vendor management, FX /
multi-currency, Xero or any accounting integration beyond the two
listed, and any AI assistant.

### Customer base

31 fictional customer companies across:

- **Segments:** ~25% SMB (10–50 employees), ~60% mid-market (50–500), ~15% enterprise (500+)
- **Verticals:** tech (SaaS, gaming, analytics, robotics, biotech), professional services (legal, PE, consulting, architecture, marketing, tax), healthcare (network, ophthalmology, pediatric, veterinary), manufacturing (general, defense, cabinetry), hospitality (multi-property hotels), media (publishing), logistics, financial services (insurance), food, retail, design

### Key product event

**Mobile v2 launched on 2026-01-12.** This is load-bearing for the
dataset. Sentiment data shifts measurably across this date. Pre-launch
interviews describe substantial mobile pain. Post-launch interviews
split into:

- **Submitters** who praise the new app (capture is dramatically better, auto-categorization works)
- **Controllers** who complain that approvals have actually *slowed down* — managers stopped opening laptops in favor of mobile push notifications that they then swipe away without acting on

Same product change. Opposite reactions. This bifurcation is visible
across interviews, the survey time-series, the Q1 2026 report, and the
affinity map.

---

## 2. Artifact types

### 2.1 Interviews

55 transcripts of user research interviews, each 600–900 words.
Distributed across four study waves:

| Wave | Period | Interviews | Mobile-v2 status |
|---|---|---|---|
| Discovery-2025-Q2 | Apr–Jun 2025 | 12 | Pre-launch; bitter mobile complaints |
| Mobile-Beta-2025-Q4 | Oct–Dec 2025 | 12 | Closed beta cohort |
| Post-Launch-2026-Q1 | Jan–Mar 2026 | 15 | First wide-cohort read post-launch |
| Enterprise-Deep-Dive-2026-Q2 | Apr–May 2026 | 16 | Enterprise focus; late post-launch |

**Filename convention:** `INT-NNN_segment_role_firstname-lastname.md`
(zero-padded ID; segment ∈ {smb, midmkt, enterprise}; role ∈
{controller, submitter, cfo, ap, ea}; lowercase-hyphenated name).

**Persona distribution across the 55:**

- 20 controllers (mid-market and enterprise heavy)
- 15 expense submitters
- 8 CFOs / VP Finance
- 7 AP specialists
- 5 EAs (executive assistants)

**Two interviewers:** Maya Rodriguez (lead UXR, "tell me about a time…"
style) led ~70%; Jordan Park (PM moonlighting on research, jumps to
features faster) led ~30%.

**Transcript structure** (per file):

- YAML frontmatter (see [§4](#4-frontmatter-and-citation-conventions))
- H1 title: `# INT-NNN — Name, Role @ Company`
- Metadata block (Study / Date / Interviewer / Duration / Context)
- 20–35 turns of dialogue, each prefixed `**[turn-N] R:**` (researcher) or `**[turn-N] P:**` (participant)
- 2–4 inline researcher notes formatted as `> [Note: ...]`
- Closing post-interview notes paragraph

**Excerpt-level citations:** turn anchors let citations point at
specific moments, e.g., `INT-027#turn-10`.

### 2.2 Survey

A 142-respondent onboarding pulse survey across three files:

- **`questions.md`** — the 10 survey questions (6 Likert 1–5, 4 open-ended)
- **`responses.csv`** — 142 row-level responses with columns: `respondent_id, submitted_at, company_size, role, tenure_months, q1–q10`. Submissions span Apr 2025 through Apr 2026.
- **`summary.md`** — aggregate stats with verbatim quotes pulled from the open-ends, organized around the two headline findings (mobile-Q5 temporal split; enterprise-controller-Q6 post-v2 drop)

Row-level data is designed so segment cuts produce meaningful
differences. For example:

- Submitter Q5 (mobile satisfaction) averages **2.4 pre-2026-01-12** and **4.7 post** — a clear temporal split visible from the CSV
- Enterprise controller Q6 (approval speed) averages **2.3 pre** and **1.4 post** — the inverse of the submitter shift
- Q9 (prior tool) distribution: ~34% Concur, ~25% Ramp, ~22% none/spreadsheets, ~9% Expensify, ~10% other

### 2.3 Personas

Four persona documents describing the four most common research subjects:

| File | Persona | Anchor interview |
|---|---|---|
| `controller.md` | Controller Carmen | INT-003 (Carmen Okafor) |
| `submitter.md` | Submitter Sam | INT-013 (Yusuf Akinwale) |
| `cfo.md` | CFO Devika | INT-015 (composite — see caveat below) |
| `ap-specialist.md` | AP Specialist Priya | INT-014 (Priya Ramachandran) |

Schema per persona: one-line summary, top 3 jobs-to-be-done, top 3
pains, top 3 gains, 3 anchor quotes citing specific interview IDs,
behavioral signals, related personas.

**The CFO persona doc carries an important caveat:** it reflects
observed behavior in dashboards and finance-leader interview content,
not direct self-reports of expense-submission behavior. All 5 EA
interviews independently reveal that executives do not submit their
own expenses — their EAs do. This is itself one of the embedded
patterns (see [§3, #8](#3-embedded-patterns-hidden-gems)).

There is no persona doc for EAs — n=5 was deemed too small.

### 2.4 Customer Success snapshot

`cs-snapshot-2026-q1.md` — a Q1 2026 portfolio review of 12 named
customer accounts. Each account includes ARR, health score (1–10),
status, latest CSM notes, open risks/opportunities, and citations to
relevant interviews:

| Status | Accounts |
|---|---|
| Expansion | 3 (Helix Robotics, Tidewater Software, Cinderbloc Games) |
| Healthy | 5 (Brightline Analytics, Foxglove Marketing, Cascade Defense, Apex Legal, Vanguard Healthcare) |
| At-risk | 3 (Northwind Logistics, Heron Bay Hotels, Ironwood Manufacturing) |
| Churned (Q4 2025) | 1 (Quill & Quire Publishing) |

Plus a watch-flag note on **Meridian Pediatrics** (sole HIPAA-adjacent
concern in the entire portfolio — see [§3, #10](#3-embedded-patterns-hidden-gems)).

### 2.5 Quarterly reports

Two internal UXR quarterly reports:

- **`quarterly-2025-q4.md`** (~1,500 words) — Written 2026-01-08, *before* the v2 launch. Covers Waves 1–2. Tone: cautiously optimistic. Useful for "what did we used to think?" temporal queries.
- **`quarterly-2026-q1.md`** (~3,500 words) — Written 2026-04-30, post-launch. Covers Wave 3 and early Wave 4. Five findings (mobile-v2 bifurcation, residual receipt-capture pain, latent daily-allowance need, enterprise auto-approve split, onboarding cost center), persona spotlights, watch list, methodology appendix.

Each finding cites 2–4 source interviews by ID (e.g., `INT-028#turn-14`).

### 2.6 Affinity map

`mobile-friction-2026-04.md` — A post-launch affinity-cluster of mobile
friction signals (dated 2026-04-15). Four clusters:

- **A:** "I love the new mobile app" — positive submitter cluster (included for completeness)
- **B:** "Receipt capture is better but still wrong sometimes" — residual capture-accuracy pain, now dominated by date-misreads
- **C:** "Why are approvals slower now?" — the controller-side complaint
- **D:** "The iPad thing" — undocumented UI defect collected from 3 of 4 interviews that mention it

Markdown table format: cluster → verbatim quote → source citation.

### 2.7 Eval set

`golden-queries.json` — 8 hero queries and 7 negative queries for
testing retrieval quality. Each entry includes:

- `query` — the natural-language query string
- `demonstrates` — what retrieval capability it exercises
- `expected_sources` — interview IDs, survey rows, or report sections that should be cited
- `should_not_cite` — IDs that would indicate a confused match (where applicable)
- `rationale` — what a good answer looks like

**This file is for testing the retrieval system. It is NOT part of the
demoed corpus** — the import script skips it.

---

## 3. Embedded patterns ("hidden gems")

The dataset has 10 deliberately planted patterns plus 2 bonus moments.
Each spans multiple artifacts so retrieval has to triangulate to
surface them coherently. These are what make the dataset feel
"intelligent" under cross-artifact queries.

### 1. Marcus Aldridge — recurring named character

PM on Helix Robotics' field demo team. Appears in interview INT-027,
quoted in the Q1 2026 report, profiled in the CS snapshot, referenced
in two other interview notes (INT-032, INT-036), and submitted survey
row 84. A query like "what does Marcus think about Outlay?" should
return a coherent profile assembled from 4+ artifacts.

### 2. Northwind Logistics churn arc

$385k-ARR enterprise account at risk of churning to Brex. Four
Northwind employees interviewed — controller (INT-041), EA (INT-042),
CFO (INT-051), submitter (INT-052). The CS snapshot lists them
at-risk; the Q1 report flags them on the watch list. The submitter is
brand-loyal but knows about internal switch talk. Reading any single
artifact undersells the situation; reading all 6 together resolves a
full picture including the 3-point "path back" framework and the
late-June board sub-committee deadline.

### 3. Phantom daily-allowance feature

A latent product need surfaced by five interviewees across five
verticals (INT-008 legal associate, INT-019 field-service tech,
INT-027 robotics PM, INT-044 defense controller, INT-050 PE
controller) plus four survey rows. **None of them name the feature.**
They describe it as "a flat daily thing," "just a number per day,"
"stop making me itemize coffee," "a daily allowance and be done." The
Q1 report surfaces it explicitly as Finding 3.

### 4. iPad modal bug — undocumented

Four interviewees casually mention that a modal closes when scrolling
on iPad (INT-014, INT-022, INT-038, INT-049). The affinity map
collects 3 of the 4; INT-049's mention is intentionally not collected,
so retrieval can demonstrate finding content outside of the official
documents. No support ticket exists, no report mentions it, no survey
row references it.

### 5. "I just gave up and paid out of pocket" — viral phrasing

Three submitters in three different study waves use nearly the same
sentence, with different dollar amounts:

- INT-006 (Tomás Reyes) — "forty-two bucks"
- INT-029 (Wendell Okorie) — "twenty-eight dollars"
- INT-046 (Demetri Pappas) — "sixty bucks"

Two survey rows echo the phrasing (#022, #067). Retrieval should
surface a **pattern**, not a single hit.

### 6. Mobile v2 sentiment flip — temporal

Same product event (Jan 12, 2026 launch), opposite reactions depending
on persona and date:

- **Pre-launch interviews:** bitter submitter mobile complaints
- **Post-launch submitter interviews:** warm praise (INT-026 Renata returning, INT-027 Marcus, INT-032 Liyana, INT-036 Pernilla)
- **Post-launch controller interviews:** a *new* complaint that approvals have slowed because managers swipe away mobile push without acting (INT-028 Solène, INT-030, INT-037, INT-041, INT-045, INT-047, INT-055)

Visible in interviews, survey time-series, the Q1 report, and the
affinity map.

### 7. Ramp vs. Concur refugees — segmented memory

Customers who migrated from Ramp consistently miss Ramp's
auto-categorization (INT-013, INT-022, INT-024, INT-027). Customers
from Concur celebrate escaping Concur's UI (INT-002, INT-014, INT-036,
INT-043). Different "miss" lists per origin. Filter by interview
frontmatter `prior_tool` to surface either group.

### 8. EA blind spot

All 5 EA interviews (INT-007, INT-018, INT-033, INT-042, INT-053)
independently reveal that the executive in question has never logged
into Outlay — the EA does the expensing. This implicitly contradicts
the CFO persona doc (which the doc itself acknowledges via caveat).

### 9. Carmen near-duplicate quote

The Controller persona doc and INT-003 share an anchor quote almost
verbatim:

> "The close doesn't wait. I can have the slickest tool in the world,
> but if it can't get me to a clean trial balance by the fifth, I'm
> doing journal entries at midnight anyway."

Demonstrates provenance — the persona was built from this interview.

### 10. Healthcare / HIPAA exception

Meridian Pediatrics (Anya Lockhart, INT-039) is the **only** account
to raise that receipts can carry visible patient information and that
they're unsure about HIPAA-compliant storage or a BAA. Even Vanguard
Healthcare (the largest healthcare account by ARR) does not raise it.
Surfaces once in the interview, once in the CS snapshot's "other
accounts of note," and as a one-line item in the Q1 report's watch list.

### Bonus moments

- **Fraud-caught story** at Brightline Analytics (INT-035, Joaquin Méndez): Outlay's controls detected an employee charging ~$8k of family meals as client meals over 90 days. Flattering to the product.
- **Layoff context** at Ironwood Manufacturing (INT-037, Greta Hofmann): brief, matter-of-fact mention that the controller now also does AP because of February layoffs. Surfaces in the interview and the CS snapshot.

---

## 4. Frontmatter and citation conventions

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

The `tags:` field uses a closed taxonomy (10 themes) so retrieval
filters are reliable:

`receipt-capture`, `approval-delays`, `policy-ambiguity`, `mobile-ux`,
`accounting-integration`, `month-end-close`, `onboarding`,
`card-decline`, `audit-log`, `budgets`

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

## 5. Metadata fields available for filtering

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
| `tags` | string (CSV) | most docs | comma-joined themes from the closed taxonomy ([§4](#4-frontmatter-and-citation-conventions)) |
| `submitted_at` | string (ISO) | survey-response | `YYYY-MM-DD` |
| `role` | string | survey-response | `controller`, `submitter`, `cfo`, `ap`, `ea`, `other` |
| `tenure_months` | number | survey-response | 2 – 32 |
| `q1`…`q6` | number | survey-response | 1 – 5 (Likert) |

---

## 6. Filtering examples

Moss accepts a `filter` in `QueryOptions` using `MetadataFilter` with
comparison operators and `$and`/`$or` composition. A few patterns
useful for this dataset:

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

**Anything tagged with `audit-log`** (substring match on the CSV-joined
tags string):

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

The `alpha` option in `QueryOptions` controls semantic-vs-keyword
balance (1.0 = pure semantic, 0.0 = pure keyword, default 0.8). For
the dataset's semantic-retrieval gems (hero queries #1 and #8) keep
`alpha` at the default or higher.

---

## 7. Hero queries the corpus is designed to answer

The eval set's 8 hero queries demonstrate distinct retrieval
capabilities:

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

Plus 7 negative queries that probe things the corpus deliberately does
not cover: FX, bill pay, pricing tiers, AI assistant, Xero, travel
booking, vendor management. A correct answer is "the corpus does not
address this," not a confabulation.

Full eval set with expected source IDs lives at
`data/eval/golden-queries.json`.

---

## 8. What's deliberately absent

These absences are themselves load-bearing for the demo:

- **The technical term for receipt-scanning** never appears anywhere in the corpus. Receipt-capture pain is described in lay terms ("the scan got the date wrong," "the app read the total as the tip"). This is what enables hero query #1 to demonstrate semantic retrieval.
- **The name of the daily-allowance feature** ("per diem") never appears. The need is articulated entirely in lay phrasings. This is what enables hero query #8 to demonstrate latent-need synthesis.
- **Pricing discussion** does not appear in any survey open-end or interview. The survey summary explicitly flags this absence.
- **Product surfaces not in Outlay** (FX, bill pay, vendor management, travel booking, Xero, AI assistant) are never claimed as features. Travel booking is mentioned once as something handled by *a different tool* in INT-027.
- **HIPAA / PHI concerns** are raised by exactly one account (Meridian Pediatrics) — even healthcare accounts much larger than Meridian do not raise it. Sole-mention finding.

If retrieval surfaces any of these as if they exist in the product,
that's a hallucination signal worth investigating.

---

## 9. Quick stats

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
| Documents created in Moss after import | 207 |
