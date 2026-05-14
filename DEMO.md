# Mossaic Demo Guide — UX Research Recall

A hands-on demo script for showing Mossaic's UX research recall use case end to end. Two surfaces (voice on web, Slack admin) and two flows (query and ingest). Read top to bottom for a 15-20 minute live demo.

## Setup (one-time)

```bash
# 1. Ingest the seed transcripts (5 hand-written samples ship with the repo)
cd corpus
pnpm install
MOSS_PROJECT_ID=... MOSS_PROJECT_KEY=... MOSS_INDEX_NAME=outlay_research node ingest.mjs

# 2. (Optional) Generate the remaining 50 transcripts with Claude
ANTHROPIC_API_KEY=sk-... node generate.mjs
# then re-run ingest.mjs

# 3. Build the sample PDFs for the Slack ingest demo
bash build-artifacts.sh

# 4. Point both runtime surfaces at the new index
#    web/.env.local and voice-agent/.env should set:
MOSS_INDEX_NAME=outlay_research
```

---

## Surface 1: Voice agent (public-facing)

Open the web app, hit the talk button, walk through this with each audience persona. The voice agent grounds every reply in fresh Moss retrieval, so each query should return cross-study clips that don't share keywords with the question.

### Audience persona A — PM planning the next mobile release

*Goal: "I want to know what users actually said about the mobile capture experience."*

1. **"Did users ever complain about the receipt scanner being wrong?"**
   Expect: hits from S1-04 (Sofia's $487 → $48), S3-09 (Jin's Starbucks/Italian mixup), and the affinity map. None contain the word "OCR." This is the loud Moss moment.
2. **"What happens to the app when employees are flying or offline?"**
   Expect: S1-04 (Singapore flight, lost five receipts).
3. **"How do users feel about the policy warnings in the app?"**
   Expect: S1-04 ("disappointed teacher") and S5-07 ("compliance lecture"). Different studies, different personas, same theme expressed in different words.

### Audience persona B — Designer redesigning manager approval

1. **"What's most painful for managers when approving expenses?"**
   Expect: S5-07 (bulk approve missing), S2-02 (queue ergonomics), S4-03 (controller multitasking on vendor calls).
2. **"Have managers ever been routed expenses for people who don't report to them anymore?"**
   Expect: S5-07's Marco anecdote, where Devon is still approving expenses for someone who transferred teams in October.
3. **"What do managers do today to make approvals faster?"**
   Expect: S2-02 (junior pre-filters first pass), S4-03 (multitasking on a vendor call she doesn't need to be on).

### Audience persona C — Researcher synthesizing across studies

1. **"Across all the research, what are the recurring themes about NetSuite or QuickBooks integration?"**
   Expect: S2-02, S4-01, S4-03. Multi-study, multi-quarter aggregation.
2. **"Did anyone tell us they trust a Google Sheet more than the platform's own dashboard?"**
   Expect: S4-03 (Aditi specifically) and the persona doc and the Q1 insights report. Near-verbatim quote.
3. **"What did finance admins say about reconciling at month-end?"**
   Expect: S2-02 (prior-period adjustment) and S4-03 (re-opening books) cluster.

### Audience persona D — CS Manager checking themes ahead of a customer call

1. **"Have employees ever said they don't know when their reimbursement will arrive?"**
   Expect: S3-09 (Jin), other S3 sessions, and the onboarding survey artifact.
2. **"What do new employees experience in the first two weeks?"**
   Expect: S3 study cluster plus the onboarding survey.
3. **"Have customers told us they put expenses on their personal card?"**
   Expect: S3-09 (Jin's monitor and the card decline).

### Audience persona E — Exec / leadership

1. **"If we could fix one thing tomorrow for users, what would it be?"**
   Expect: synthesis across the magic-wand answers in S1-04 (plane reliability), S2-02 (bulk approve), S3-09 (reimbursement tracker), S4-03 (reconciled dashboard), S5-07 (bulk approve with rules), and the Q1 insights report.
2. **"What's the biggest pain point for our largest finance admin customers?"**
   Expect: bulk approve plus dashboard reliability, drawing from the CS snapshot and S4 transcripts.
3. **"What's at risk in our enterprise tier this quarter?"**
   Expect: CS snapshot with named anonymized accounts and renewal hinges.

### Negative-result tests

These should NOT return anything, which is a healthy failure mode to demo:

- **"Did anyone mention biometric authentication?"** → null
- **"What did users say about the iPad app?"** → null (no iPad app exists)

Showing the agent decline to make something up is half of the demo's credibility.

---

## Surface 2: Slack admin (backend ingest)

This is where internal employees curate the index. Demo the live-update path: drop a PDF, ask the voice agent for content from it, see it appear, all with no redeploy.

### Five sample artifacts, five uploader personas

The `corpus/artifacts/` directory has five sample PDFs, each authored by a different internal team member. Drop them into the admin Slack channel in this order to show variety in content shape and provenance.

| # | Uploader | Role | Artifact | What to ask the voice agent after upload |
|---|----------|------|----------|------------------------------------------|
| 1 | Maya Chen | UX Researcher | Affinity Map: Mobile Capture | "What did the affinity map say about offline failures?" |
| 2 | Sasha Lee | PM | Persona: The Stretched Controller | "What does our finance admin persona say about anti-personas?" |
| 3 | Diego Alvarez | Researcher | Onboarding Drop-off Survey Q2 2026 | "What was the response rate on the onboarding survey?" / "How many respondents considered switching tools?" |
| 4 | Yuki Tanaka | CS Manager (Enterprise) | Enterprise CS Snapshot | "Which enterprise accounts are at retention risk?" / "What's the renewal hinge for customer B?" |
| 5 | Priya Shah | Head of Research | Quarterly Insights Report Q1 2026 | "What were the top three insights from Q1?" |

### How to drop a PDF in Slack

1. In Slack, go to the `#mossaic-knowledge` channel (or wherever `SLACK_KNOWLEDGE_CHANNEL_ID` points).
2. Drag the PDF in.
3. Reply with `@mossaic please read and index this`.
4. The OpenClaw bot calls `read_pdf`, which the `moss-knowledge` extension's `after_tool_call` hook auto-indexes into Moss.
5. The next voice-agent turn already sees the new content. No redeploy.

### What this demonstrates

- **Heterogeneous content shapes.** Raw transcripts, persona docs, survey results, CS notes, and executive summaries all live in the same Moss index. The voice agent can return any of them in response to one query.
- **Multi-author provenance.** Five different internal personas contribute. Metadata tracks who.
- **Live update.** Content uploaded in Slack is queryable on the voice agent's next turn. The boundary between public and employee surfaces is the capability layer (read vs read+write), not the data layer. Both share one Moss project.
- **Cross-artifact retrieval.** A single query can pull a transcript quote AND a CS snapshot finding AND a survey stat. That's the cross-document, cross-author, cross-time semantic aggregation Moss enables.

---

## The Moss moment

End the demo with this question, voice:

> **"What is the single biggest pain point for our customers, and what's the evidence?"**

You should get back excerpts from raw transcripts, the CS snapshot, the survey artifact, and the quarterly report — across personas, studies, and artifact types — retrieved semantically. None of those documents contain the literal phrase "biggest pain point."

That cross-artifact, cross-study, cross-author semantic aggregation is what makes Moss the protagonist of the demo. It's not the latency. It's not the unification. It's the question shape that nothing else can answer in under a second.
