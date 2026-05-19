---
id: SURVEY-2026-onboarding-summary
type: survey-summary
date: 2026-05-01
study: Onboarding Pulse 2026
respondents: 142
tags: [onboarding, mobile-ux, receipt-capture, approval-delays, policy-ambiguity, accounting-integration]
---

# Onboarding Survey — Aggregate Summary

**Window:** Submissions from 2025-04-05 through 2026-04-15.
**n:** 142 respondents.
**Segments:** 38 SMB, 78 mid-market, 26 enterprise.
**Roles:** 52 submitters, 31 controllers, 22 CFOs, 18 AP, 14 EAs, 5 other.

---

## Likert headline (1 = strongly disagree, 5 = strongly agree)

| Question | All | SMB | Mid-mkt | Ent | Notable cut |
|---|---|---|---|---|---|
| Q1. Setup was easy | 4.3 | 4.7 | 4.3 | 3.6 | Enterprise drags — multi-stakeholder rollout |
| Q2. Policy was clear in onboarding | 3.7 | 3.2 | 3.7 | 4.4 | Submitters across all sizes rate this LOWEST (mean 2.8) |
| Q3. Would recommend to a peer | 4.2 | 4.7 | 4.2 | 3.7 | Bimodal at enterprise — see Northwind comment below |
| Q4. Confident submitting expenses | 4.4 | 3.8 | 4.5 | 4.7 | Confidence scales with tenure |
| Q5. Satisfied with mobile receipt capture | **3.4** | 3.2 | 3.6 | 3.0 | **See temporal split below — this is the headline finding** |
| Q6. Approvals happen quickly | **2.8** | 3.9 | 2.9 | **1.9** | **Enterprise controllers post-Jan-2026 average 1.4 — see below** |

---

## Two findings dominate this read

### 1. Q5 (mobile receipt capture) has a sharp temporal split around 2026-01-12

| Window | Submitter Q5 mean |
|---|---|
| 2025-04 through 2025-12 (pre-v2 + beta) | 2.4 |
| 2026-01 onward (post-v2) | 4.7 |

Post-launch submitter verbatims are uncharacteristically warm:

> "The new app is fast." — [[SURVEY#row-108]]
> "App is excellent." — [[SURVEY#row-132]]
> "Honestly its great." — [[SURVEY#row-115]]
> "Honestly nothing right now — new app is great." — [[SURVEY#row-084]]

### 2. Q6 (approval speed) DROPPED for enterprise controllers AFTER the same date

| Window | Enterprise controller Q6 mean |
|---|---|
| 2025-04 through 2025-12 | 2.3 |
| 2026-01 onward | **1.4** |

The verbatims explain the mechanism:

> "Approvals are slower since the mobile update." — [[SURVEY#row-106]]
> "Approval lag is worse since mobile update. Force managers to open laptop or escalate." — [[SURVEY#row-113]]
> "Mobile approvals are not happening. Force approval action." — [[SURVEY#row-118]]
> "Approvals delayed because managers ignore mobile. Real escalation." — [[SURVEY#row-129]]
> "Approval queue is stale since the mobile update… bring back the laptop habit somehow." — [[SURVEY#row-141]]

Same product change. Opposite reactions, depending on which side of an approval you're on. This is a *cohort split* in the data, not a contradiction in the product.

---

## Q7–Q10 themes (open-ended)

Coded across 142 responses. Themes are non-mutually-exclusive — a single response may carry several.

| Theme | Mentions | Notable |
|---|---|---|
| Approval delays | 38 | Universal; mechanism shifts after Jan 2026 |
| Receipt capture accuracy | 31 | Submitters; pre-v2 dominant |
| Mobile app speed/UX | 27 | Pre-v2 negative, post-v2 inverts |
| Policy ambiguity at swipe time | 24 | Submitters; "tell me what's allowed" |
| Accounting sync issues at month-end | 19 | AP and controllers; QuickBooks dominates |
| Category coding burden | 16 | Submitters; multiple ask for auto-categorization (Ramp comparison) |
| Onboarding friction (new hires onto cards) | 8 | Smaller theme but worth flagging |
| Card decline anxiety | 7 | All submitter-sourced |
| **Daily-allowance / flat-per-day request** | **4** | **Latent feature need — see below** |

### Highlighted latent need: a daily-allowance feature nobody names

Four respondents independently described wanting a flat daily amount for travel, none naming the feature:

> "Flat daily for travel and stop tracking every coffee." — [[SURVEY#row-038]]
> "Daily allowance when on the road." — [[SURVEY#row-089]]
> "A flat daily number when traveling would save me hours." — [[SURVEY#row-084]]
> "Daily allowance when traveling." — [[SURVEY#row-121]]

This need is articulated in two registers: from the field-staff side ("stop making me itemize every coffee") and from the convenience side ("save me hours"). Cross-reference: the same need surfaces in interviews [[INT-008]], [[INT-019]], [[INT-031]], [[INT-044]], and [[INT-050]] — also without the term.

### Highlighted pattern: "gave up and paid out of pocket"

Two submitters described abandoning a submission and absorbing the cost themselves rather than fight the tool:

> "I just gave up and paid out of pocket on a 35 dollar lunch." — [[SURVEY#row-022]]
> "Gave up and paid out of pocket again this month." — [[SURVEY#row-067]]

This phrasing — nearly verbatim — also appears in three separate interviews ([[INT-006]], [[INT-029]], [[INT-046]]). A submitter doesn't write "gave up and paid out of pocket" lightly. The pattern is small (2/142 in survey) but the cross-artifact echo suggests a real failure mode.

---

## Prior-tool composition (Q9)

| Tool | Share |
|---|---|
| Concur | 34% |
| Ramp | 25% |
| Nothing / spreadsheets | 22% |
| Expensify | 9% |
| Other (Brex, Divvy, personal cards) | 10% |

Notably: Ramp refugees disproportionately request **auto-categorization** in Q8/Q10 (the one thing they miss). Concur refugees, by contrast, mostly write some variant of "anything that isn't Concur" — they're happy to escape the UI but rarely cite specific Ramp-style features.

---

## What we did not learn

Two things you might *expect* to see, but don't:

1. **No mention of receipt-image privacy or PHI concerns.** Healthcare respondents (n=8) raised no compliance concerns in any open-end. (One healthcare interview, [[INT-039]], does raise this — but it didn't propagate to survey.)
2. **No mention of pricing.** Zero respondents wrote anything price-related in Q7, Q8, or Q10.

These absences are worth noting for what they *don't* signal more than what they do.
