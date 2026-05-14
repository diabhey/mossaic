# Persona: The Stretched Controller

**Owner:** Sasha Lee, PM (Approvals & Compliance)
**Version:** v2.1 (replaces v2.0 from 2025-09)
**Sources:** S2 Approval Admin (n=10), S4 Integrations (n=8), customer advisory board feedback Q4 2025.
**Status:** Approved for planning use.

---

## Snapshot

- **Name:** Marcus Okafor (composite, not a real customer)
- **Title:** Controller
- **Company:** B2B SaaS or services, 200-800 employees
- **Reports to:** VP Finance / CFO
- **Tenure on Outlay:** 18+ months
- **Daily time spent in Outlay:** 60-90 minutes
- **Direct reports:** 1-3 finance ops or AP staff

---

## Goals (in priority order)

1. Close the books accurately and on time, every month.
2. Avoid surprises in the audit cycle.
3. Eliminate manual cleanup of recurring data problems.
4. Keep the finance team's headcount flat as company headcount grows.

## Job to be done

> *"I need to get from raw expense data to a clean general ledger in NetSuite with as few manual touches as possible, and I need to trust that the numbers reconcile."*

## What "good" looks like to this persona

- Books close in 5 business days, no re-opens.
- Approval queue empties in under 15 minutes per week.
- Zero out-of-band reconciliation against the GL.
- Dashboard numbers match GL numbers within an hour.

## What's broken today

| Pain | Severity | Frequency | Evidence |
|------|----------|-----------|----------|
| NetSuite sync lag and silent failures | 5 | Monthly | S2-02, S4-01, S4-03, S4-06 |
| No bulk approve, no select-all in queue | 5 | Weekly | S2-01, S2-02, S2-04, S4-03 |
| Dashboard numbers diverge from GL | 4 | Daily | S4-03, S2-03, S4-06 |
| Search across past expenses fails | 4 | Per audit request | S2-02, S2-04, S2-07 |
| Policy flag language is too compliance-flavored | 2 | Per flagged expense | S5-07, S2-08 |

## Anti-persona

This persona is **not** the same as the finance manager at a 50-person startup. That user is comfortable being a power user, doesn't have a team, and tolerates rough edges. The Stretched Controller has team headcount they're trying to protect, audit deadlines they're being measured against, and zero appetite for "but you can hack around it."

## Verbatim quotes worth remembering

> "I'd be willing to pay more for bulk. Charge me extra. I'm not joking." [S4-03]

> "I trust my Google Sheet more than I trust the dashboard." [S4-03]

> "Send me a copy of whatever you do with this." [S2-02]

The last is a strong engagement signal. This person will give us feedback if we ask.

## Strategic implications

If we lose this persona, we lose the seat. They are the buyer-in-the-trenches. CFO buys, controller renews. The controller decides at month four whether year two happens.

**Priority planning bets for 2026 H1:**
1. Bulk approve plus selectable queue (Q2).
2. Reconciled dashboard (Q2-Q3).
3. Sync reliability hardening (always-on).

---

*Filed in #mossaic-knowledge by @sasha for indexing as supporting research material.*
