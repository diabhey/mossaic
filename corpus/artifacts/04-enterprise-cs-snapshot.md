# Enterprise Tier — CS Snapshot, May 2026

**Owner:** Yuki Tanaka, CS Manager (Enterprise)
**Reporting period:** Q1 2026 + April 2026
**Accounts in scope:** 18 (>$80K ARR, NetSuite or Sage Intacct integration)
**Confidentiality:** Internal. Customer names anonymized to letters.

---

## TL;DR

Two of 18 accounts are at meaningful retention risk. Both cite the same root cause: trust in the platform's data has been eroded over multiple months of reconciliation surprises.

---

## Top recurring themes from Enterprise calls this quarter

### 1. NetSuite sync lag (raised on 11 of 18 accounts)

The pattern is consistent: monthly close happens, a chunk of expenses syncs late, books have to re-open or get adjusted as prior-period. Customers are tired of explaining this to their auditors.

> Customer A (controller, ~$120K ARR): *"I budget three extra days every month-end for this. I shouldn't have to."*

### 2. Dashboard numbers not matching GL (raised on 8 of 18)

Several controllers have built their own shadow tracking spreadsheets because the in-product dashboard cannot be trusted as the source of truth for board reporting.

> Customer B (CFO, ~$185K ARR): *"I keep a separate Google Sheet because the dashboard is wrong by lunchtime."*

This account is the largest of the two at-risk customers.

### 3. Bulk approve missing (raised on 9 of 18)

Less of a churn driver, more of a sentiment one. Controllers describe this as a "respect" issue. They feel the product designers don't understand what their day looks like.

> Customer C (controller, ~$95K ARR): *"I do this on a vendor call I don't need to be on. That's my system."*

---

## At-risk accounts

| Account | ARR | Risk score | Primary driver |
|---------|-----|------------|----------------|
| B (anon) | $185K | High | Dashboard reliability, NetSuite sync lag |
| F (anon) | $92K | Medium-high | Sync lag, OCR errors in their AP-light setup |
| K (anon) | $104K | Medium | Bulk approve absence, ergonomics |

For accounts B and F, the renewal conversation is within 90 days. We need product air cover for both.

---

## What the team is doing today

- Weekly check-ins with B (Yuki). CFO has agreed to a 60-day stay if reconciled dashboard is shipped.
- F has been offered a Slack channel direct line to engineering. Helpful but not a fix.

## What we need from product

1. A credible roadmap commitment on dashboard reconciliation, before end of June.
2. A bulk-approve beta we can put in B's hands within 60 days.
3. Sync reliability dashboards we can show the customer in their next QBR.

---

*@yuki — filed in #mossaic-knowledge for indexing so the team can cross-reference these themes with primary research.*
