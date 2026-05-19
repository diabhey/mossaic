---
id: REPORT-2025-Q4
type: quarterly-report
date: 2026-01-08
study: Outlay UXR Quarterly — Q4 2025
authors: Maya Rodriguez, Jordan Park
tags: [mobile-ux, approval-delays, receipt-capture, policy-ambiguity, accounting-integration]
---

# Outlay UXR Quarterly — Q4 2025

**Period covered:** October 1 – December 31, 2025.
**Inputs:** 12 interviews from the Mobile-Beta-2025-Q4 study wave; ongoing reference to Discovery-2025-Q2 findings; 28 new survey responses (rows 71–98).
**Audience:** Product, design, engineering leads. Internal.
**Status note:** This retro was written before the v2 mobile launch. The findings below describe the *pre-launch* state of the product and the *beta cohort* experience.

---

## Executive summary

Q4 was the closed-beta quarter for mobile v2. The dominant signal is **cautious optimism on the submitter side** — beta participants report measurable improvement in receipt-capture accuracy but flag new failure modes (notably date misreads replacing the prior total-misreads). The controller-side experience is largely unchanged from Q3, dominated by approval-queue management and month-end sync friction.

We end the quarter in a state of anticipated but unverified gains. The launch is scheduled for January 12, 2026. If the beta sentiment holds, the next quarterly report should document a substantial submitter-side mobile shift. If not, we need a faster diagnostic loop than we ran this quarter.

We also lost one customer this quarter — **Quill & Quire Publishing** ($28k ARR) churned to Expensify on December 19. Their last research interview ([[INT-023]]) two days prior carried clear distress signals that we did not act on quickly enough.

---

## Methodology

12 interviews this wave: 5 submitters from the beta cohort, 3 controllers (mix of beta and non-beta), 1 CFO, 2 AP, 1 EA. Interviewer ratio Maya/Jordan ≈ 60/40. Recruitment via beta opt-in for the mobile-tested participants; CSM referral for the rest. Survey responses incorporated continuously.

---

## Finding 1 — The mobile beta is genuinely better, but not finished

Five beta submitters across the quarter reported clear improvements in receipt capture, particularly around merchant detection and total accuracy. The pattern in their interviews is consistent: the obvious old failures (subtotal-vs-total confusion, tip misreads) are largely gone; new and subtler failures (date misreads, edge-detection problems on faded thermal paper) have surfaced in their place.

Representative voice:

> "It's closer. I haven't seen a tip mistake yet. But yesterday it read a date wrong — said the receipt was from April when it was October." — Yusuf Akinwale, [[INT-013#turn-8]]

The date-misread pattern is now flagged across [[INT-014]], [[INT-016]], [[INT-019]], and [[INT-024]] — four interviews from three different verticals. We expect this to be visible at launch. Product should consider whether to flag dates more aggressively for user confirmation in v2.0.x.

---

## Finding 2 — The "verification dance" still costs submitters

Even when receipt capture works, submitters described a workflow where they take the photo, wait for the read, then verify the numbers — and the verification step is itself a tax. A Concur-refugee account executive at Brightline Analytics framed it:

> "[I do] this verification dance — take the picture, check what it pulled, fix what's wrong, save. Three steps that should be one." — Renata Silva, [[INT-002#turn-26]]

The cleanest articulation of the underlying logic is from a submitter who isn't on the beta:

> "If I'm going to type the amount, why am I also taking a photo? Just let me type it." — Yusuf Akinwale, [[INT-013#turn-10]]

This is not strictly a v2 problem — it's a workflow assumption issue. Even a perfectly accurate scanner doesn't eliminate the verification step if users don't trust it. The fix shape is one of two: trust improvements above some confidence threshold (auto-submit on high-confidence reads under a dollar threshold) or making the photo step optional in low-stakes cases. Worth a design exploration in Q1.

---

## Finding 3 — Approval-queue behavior is the controller's second job

This is a continuation of a Q3 finding, not a new finding. Controllers in Q4 continued to describe approval-chasing as a meaningful share of their close-cycle work. The Carmen Okafor framing from Q2 still applies:

> "Approvals are my second job. I shouldn't have a second job, but I do." — Carmen Okafor, [[INT-003#turn-12]] (referenced for continuity)

We did not run a controller-focused study this quarter, so this is a continuation note more than a new data point. **The Q1 2026 study should re-baseline this on the post-v2 mobile cohort** — particularly whether the mobile launch increases or decreases approver responsiveness. The internal hypothesis is that mobile push will improve it. We should be prepared to be wrong.

---

## Finding 4 — The Quill & Quire churn deserves a focused retrospective

Quill & Quire Publishing left on December 19, 2025, to Expensify. The last research interview we had with them was [[INT-023]] (Imani Walters, Controller) on December 17. Reading the transcript with hindsight: the warning signs were there. Imani mentioned that her CEO had asked "what are the alternatives," referenced heavy mobile complaints from her sales team, and was uncharacteristically curt across the second half of the interview.

The interview did not produce a CS-side intervention. Two factors:

1. **Research-to-CS handoff lag.** The interview wasn't transcribed and reviewed until the following week, by which point the churn decision had already been made.
2. **Sales-team mobile complaints** felt like a soft signal compared to the more legible signals we usually act on (open support tickets, missed contractual SLAs).

**Recommendation:** Establish a same-week distress-signal escalation path from research to CS, with a small number of trigger conditions (any direct mention of "alternatives," "switching," or named competitors should escalate within 48 hours).

---

## Persona snapshots

Personas remain stable from Q3:
- **Controller Carmen** — unchanged.
- **Submitter Sam** — receipt-capture pain dominant; v2 may relieve it (TBD next quarter).
- **CFO Devika** — note the persona doc was updated this quarter to flag that the CFO persona is composite. Five EA interviews to date ([[INT-007]], [[INT-018]] this quarter; three more expected in Q1–Q2) consistently show executives not submitting their own expenses.
- **AP Specialist Priya** — Hattie Banks ([[INT-012]]) and Priya Ramachandran ([[INT-014]]) remain the cleanest articulations; "garbage in, garbage out" and "the math has to tie" are both persona-doc anchor quotes.

---

## Looking ahead to Q1

Three things to watch:

1. **Does the v2 launch deliver on beta sentiment?** Beta participants are warm but small in number. Q1 will be the first wide-cohort read.
2. **Does mobile push actually unblock approvals?** Hypothesis is yes; we should test it explicitly.
3. **Do new themes emerge from the post-launch cohort that the beta cohort didn't surface?** Beta participants self-select for enthusiasm; the wide rollout will surface harder-to-please voices.

We are also queueing an enterprise-deep-dive study for Q2 — Northwind, Vanguard, Atlas, Pinnacle, Cascade specifically — to get a structured read on the largest accounts. Recruitment already in motion.

---

## Appendix

**Study composition this quarter:**
- Mobile-Beta-2025-Q4: 12 interviews (Oct 8 – Dec 22)
- Survey responses analyzed: 28 new in window; cumulative n through Q4 = ~105

**Persona distribution this quarter:** 5 submitters, 3 controllers, 1 CFO, 2 AP, 1 EA.

**One churn this quarter:** Quill & Quire Publishing. Lessons-learned doc filed.

**No methodology changes** from Q3.
