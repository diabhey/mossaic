---
id: AFFINITY-mobile-friction-2026-04
type: affinity-map
date: 2026-04-15
study: Post-Launch-2026-Q1 + early Enterprise-Deep-Dive-2026-Q2
author: Maya Rodriguez
tags: [mobile-ux, receipt-capture, approval-delays]
---

# Affinity map — Mobile friction after the v2 launch

**Purpose:** Cluster the mobile-related friction signals that surfaced in interviews and survey verbatims following the January 12, 2026 v2 mobile launch. Bias toward retaining the original participant phrasing so the clusters can be inspected without re-reading every transcript.

**Method:** Verbatim quotes pulled from interviews tagged `mobile-ux` in the Post-Launch-2026-Q1 wave and early Enterprise-Deep-Dive-2026-Q2 wave, plus survey Q5/Q7/Q10 verbatims from rows submitted after 2026-01-12. Affinity clustering by Maya Rodriguez, 2026-04-14.

**Caveat:** This map captures friction. It does *not* attempt to balance against the positive submitter sentiment, which is documented separately in the Q1 2026 quarterly report ([[REPORT-2026-Q1#finding-1]]). The positive cluster *is* represented here as one of the four clusters for completeness.

---

## Cluster A — "I love the new mobile app"

The positive submitter cluster. Included for completeness, not because it represents friction.

| Verbatim | Source |
|---|---|
| "The new app is genuinely good. Like, I almost didn't believe it." | [[INT-026#turn-12]] (Renata Silva, Brightline) |
| "It was unrecognizably faster. The old app, I'd do one and then put my phone down because I needed a break. The new one I just… finished." | [[INT-027#turn-10]] (Marcus Aldridge, Helix) |
| "The new app is fast." | [[SURVEY#row-108]] |
| "App is excellent." | [[SURVEY#row-132]] |
| "Honestly its great." | [[SURVEY#row-115]] |
| "Honestly nothing right now — new app is great." | [[SURVEY#row-084]] |

**Affinity:** Strong post-launch shift in submitter sentiment, particularly among frequent mobile users. The Renata case (interviewed pre- and post-launch) is the cleanest before/after we have.

---

## Cluster B — "Receipt capture is better but still wrong sometimes"

The residual capture-accuracy cluster. Failure mode has shifted from totals to dates.

| Verbatim | Source |
|---|---|
| "It's closer. I haven't seen a tip mistake yet. But yesterday it read a date wrong — said the receipt was from April when it was October." | [[INT-013#turn-8]] (Yusuf Akinwale, Tidewater — beta cohort) |
| "The camera kept reading the date as the day I took the picture, not the day I paid. I had to go back and correct every single date." | [[INT-019#turn-24]] (Sasha Volkov, Westmark) |
| "I gave up and paid out of pocket. It was sixty bucks. I couldn't get the receipt to scan no matter what I did." | [[INT-046]] (Demetri Pappas, Vanguard) |
| "Better scanning — it keeps getting the date wrong." | [[SURVEY#row-048]] |

**Affinity:** Date-misread is a recurring post-v2 pattern across three verticals and the survey. Product should consider a date-confirmation prompt or stricter date-field validation. The Demetri case ($60 abandoned) shows the workflow still has a "gave up" failure mode for stubborn receipts.

---

## Cluster C — "Why are approvals slower now?"

The controller-side cluster — the inverse of A. The mechanism is consistent: managers stopped opening laptops since v2 because push notifications feel like the action.

| Verbatim | Source |
|---|---|
| "I'm not anti-mobile. I just need somebody to actually open the approval queue." | [[INT-028#turn-14]] (Solène Marchetti, Tidewater) |
| "Approvals are slower since the mobile update." | [[SURVEY#row-106]] |
| "Approval lag is worse since mobile update. Force managers to open laptop or escalate." | [[SURVEY#row-113]] |
| "Mobile approvals are not happening. Force approval action." | [[SURVEY#row-118]] |
| "Approvals delayed because managers ignore mobile. Real escalation." | [[SURVEY#row-129]] |
| "Approval queue is stale since the mobile update… bring back the laptop habit somehow." | [[SURVEY#row-141]] |
| (Northwind controller) "The escalations are taking weeks where they used to take days." | [[INT-041]] (Beatrix Cromwell, Northwind) |
| (Pinnacle controller) "Partners swipe the notification away and assume that *is* approving it. It is not." | [[INT-047]] (Yvette Beauchêne, Pinnacle) |

**Affinity:** This is the largest, most consistent friction cluster post-launch. The mechanism is well-understood across interviews. The fix shape — escalation, stale-queue visibility, "make ignoring an approval socially expensive" — is also consistently described by participants. Pairs with Q1 2026 report finding #1 ([[REPORT-2026-Q1#finding-1]]).

---

## Cluster D — "The iPad thing"

A small but specific UI defect cluster: a modal closes when the user scrolls on iPad. No-one has filed a ticket; it's all been raised as a casual aside.

| Verbatim | Source |
|---|---|
| "The popup closes when I scroll on the iPad." | [[INT-014]] (Priya Ramachandran, Vanguard) |
| "I had to use my phone instead of the iPad because of that weird popup-closing thing." | [[INT-022]] (Bo Chen, Cinderbloc) |
| "The iPad app does this thing where the modal closes when I scroll." | [[INT-038]] (Idris Ojo, Sterling Tax) |

**Affinity:** Three independent surface mentions across three accounts. Not a launch regression — Priya raised it pre-launch (Wave 2 beta). Likely an issue in the scroll-aware modal logic on iPad. Worth a product follow-up. Has *not* been raised by any survey respondent and has *not* been filed as a support ticket per CS. The fact that it surfaces only in research conversations suggests submitters are working around it without flagging it formally.

---

## Notes for the next pass

- This map is biased toward Wave 3 and early Wave 4. A follow-up at end-of-Q2 should add late-Wave-4 enterprise voices.
- The Cluster A "praise" voices are disproportionately frequent travelers (Renata is an AE, Marcus is a field-demo PM). It's possible the post-v2 enthusiasm is concentrated in heavy users; lighter users may have a weaker but still net-positive reaction.
- The Cluster C controller-side voices skew enterprise. Mid-market controllers also express this (INT-030, INT-037) but with less acuity.
- Cluster D is the only place in the corpus where the iPad-modal issue has been collected. It is not in any quarterly report, support ticket queue, or CS account note — and one additional Wave 4 mention not collected here exists.
