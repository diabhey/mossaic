---
id: REPORT-2026-Q1
type: quarterly-report
date: 2026-04-30
study: Outlay UXR Quarterly — Q1 2026
authors: Maya Rodriguez, Jordan Park
tags: [mobile-ux, approval-delays, receipt-capture, policy-ambiguity, accounting-integration, onboarding, audit-log, budgets]
---

# Outlay UXR Quarterly — Q1 2026

**Period covered:** January 1 – March 31, 2026.
**Inputs:** 15 interviews from the Post-Launch-2026-Q1 study wave; selected continuations from the Mobile-Beta-2025-Q4 wave; 142-row onboarding survey; ongoing CS portfolio signal.
**Audience:** Product, design, engineering leads. Internal.

---

## Executive summary

The dominant Q1 finding is **bifurcation**: mobile v2 (shipped 2026-01-12) produced a strong positive shift in submitter experience and a smaller but clear *negative* shift in controller experience. The mechanism is straightforward — managers stopped opening laptops because mobile push notifications feel like the workflow, but they ignore those notifications when busy. Approvals are slower than they were in December. Submitters are happier than they have ever been. Same product change. Opposite reactions.

The second-strongest finding is a **latent product need**: across five interviews and four survey rows, customers are asking for a daily-allowance feature for traveling employees. None of them name the feature. The asks come from very different verticals (legal, defense, PE, engineering, robotics) and are remarkably consistent in shape. This is the most consistently surfaced unmet need in the corpus.

Three other findings — receipt-capture accuracy still being the #1 grievance despite v2 improvements, enterprise auto-approve bifurcation, and onboarding being a hidden cost center — round out the quarter. The report closes with a watch list, of which **Northwind Logistics** ($385k ARR, evaluating Brex) is the most urgent.

---

## Methodology

Four interviewees per week on average across the quarter. Recruitment via CSM referral and the in-app research-opt-in. Interviewer ratio Maya/Jordan ≈ 65/35. All interviews recorded, transcribed, and lightly edited. Tag taxonomy is closed (10 themes). Survey data is row-level; verbatims pulled from open-ended Q7/Q8/Q10. Citations in this report use the form `INT-XXX#turn-N` for excerpt-level and `INT-XXX` for whole-interview reference.

---

## Finding 1 — Mobile v2 cured submitter pain but created an approval-lag problem

**Strength of signal: very strong.** Visible in 7 interviews, the survey time-series on Q5 and Q6, and the CS-tracked approval-cycle SLA.

The submitter side first. Wave 3 produced the warmest submitter quotes we have ever recorded:

> "The new app is genuinely good. Like, I almost didn't believe it." — Renata Silva, [[INT-026#turn-12]]

> "It was unrecognizably faster. The old app, I'd do one and then put my phone down because I needed a break. The new one I just… finished." — Marcus Aldridge, [[INT-027#turn-10]]

Renata is a particularly clean signal because she was interviewed once in April 2025 ([[INT-002]]) and again in January 2026 ([[INT-026]]) — same person, opposite sentiment. The April version of her was visibly frustrated with mobile receipt capture. The January version of her describes the new app as something she "keeps forgetting how bad it used to be."

The controller side, however, has inverted. The mechanism is unambiguous:

> "I'm not anti-mobile. I just need somebody to actually open the approval queue." — Solène Marchetti, [[INT-028#turn-14]]

Solène articulates it most cleanly: managers used to receive an email, open their laptop, and approve at their desk. Post-v2, managers receive a push notification on their phone. The notification *feels* like the action — they swipe it away, the brain registers it as handled, and then they don't actually open the app. The approval is now in a state where the manager thinks it's done and the controller thinks it's pending.

This pattern is corroborated in [[INT-030]], [[INT-037]], [[INT-041]], [[INT-045]], [[INT-047]], and [[INT-055]] — six other controllers in Wave 3 and Wave 4, across three verticals. The survey shows it too: enterprise controllers' Q6 ("approvals happen quickly") averaged 2.3 pre-v2 and **1.4** post-v2 — the sharpest Likert swing in the dataset.

This is not a defect in the product. It is a workflow shift that the product was not designed to support. The fix that recurs across interviews is some version of "make ignoring an approval socially expensive" — escalations, repeated/louder push, manager-level visibility into stale queues, in-app shame mechanics. Solène's phrasing: "make it socially uncomfortable to be the bottleneck."

**Recommendation:** Treat approver-side notification design as the highest-priority Q2 product investment. The submitter-side wins of v2 will be diluted by the controller-side dissatisfaction if we wait.

---

## Finding 2 — Receipt-capture accuracy is still the #1 cross-segment grievance

**Strength of signal: strong.** Visible in 10 interviews and 31 survey responses.

Receipt-capture pain has not gone away with v2. The *failure modes* have shifted — pre-v2 we saw a lot of "the total was wrong" complaints; post-v2 we see more "the date was wrong" complaints. The underlying frustration is the same, and the workaround is the same: submitters key the data in by hand, defeating the photo step.

The most compact statement of the workaround logic:

> "I just key it in by hand. It's faster than fighting with it. But that defeats the whole point of taking a picture. Like — if I'm going to type the amount, why am I also taking a photo? Just let me type it." — Yusuf Akinwale, [[INT-013#turn-10]]

Date-misread specifically is now a documented Wave 3 / Wave 4 pattern, surfaced independently by [[INT-019]], [[INT-014]], [[INT-016]], and [[INT-024]]. The thermal-paper degradation problem ([[INT-019#turn-24]]) is a contributing factor for field staff who carry receipts for days before submitting.

And in three separate interviews across three different studies, submitters reported abandoning the workflow entirely:

> "I just gave up and paid out of pocket. It was forty-two bucks. Not worth my Tuesday morning." — Tomás Reyes, [[INT-006#turn-14]]
> "I just gave up and paid for it out of pocket. Like, twenty-eight dollars. I wasn't fighting with it on a Friday." — Wendell Okorie, [[INT-029]]
> "I gave up and paid out of pocket. It was sixty bucks. I couldn't get the receipt to scan no matter what I did." — Demetri Pappas, [[INT-046]]

Two survey responses also echo the same phrasing ([[SURVEY#row-022]], [[SURVEY#row-067]]). A submitter does not write "gave up and paid out of pocket" lightly — this is a real failure mode, even if small in volume.

**Recommendation:** Receipt capture accuracy is a continuous improvement target, not a one-time fix. Suggest a quarterly "scan-fidelity audit" by product, with a published failure-mode breakdown.

---

## Finding 3 — Customers want a daily-allowance feature they don't have a name for

**Strength of signal: strong, and surprising in its consistency.** Visible in 5 interviews and 4 survey rows.

Across the Q1 wave and into Q2 enterprise interviews, customers in five distinct verticals independently described wanting a flat daily amount for traveling employees in place of the per-receipt model. **None of them used a feature name.** They described it in lay terms — "a flat daily thing," "just a number per day," "stop making me itemize coffee," "a daily allowance and be done."

The fullest articulations come from very different contexts:

- A legal associate at a mid-market firm: "Just give me a number for the day and stop asking me about every coffee… that would save me forty-five minutes of my Friday." ([[INT-008#turn-20]])
- A field-service tech at an engineering firm: "Just a number per day. I'm out for ten days, that's six hundred bucks. Done." ([[INT-019#turn-10]])
- A robotics PM with weekly travel: "Just let me say 'I was on the road, here's a flat number per day,' and we're done." ([[INT-027#turn-18]])
- An enterprise-defense controller, *advocating on behalf of his engineers* and constrained by DCAA-adjacent audit rules: "If a tool could support a structured allowance — a daily cap by location, by trip duration, with appropriate documentation — that might be a path." ([[INT-044#turn-14]])
- A PE-controller about new associates: "What I'd actually want is a structured 'trip allowance' — say a hundred dollars per day for incidentals, the system tracks per-trip…" ([[INT-050#turn-12]])

The survey echoes this in four open-ended Q10 responses, also without naming the feature ([[SURVEY#row-038]], [[SURVEY#row-084]], [[SURVEY#row-089]], [[SURVEY#row-121]]).

What's striking is that the request comes from *both* submitters (who frame it as time savings) and controllers (who frame it as employee-experience or compliance-friendly policy structure). The defense-vertical controller's framing in particular suggests a productized version with structured caps would clear both the worker-experience use case and the audit-defensibility use case.

**Recommendation:** This is the strongest unbidden product ask in the corpus. Worth a discovery sprint in early Q2. The Kenji ([[INT-044]]) and Constance ([[INT-050]]) framings together describe the feature shape with high specificity.

---

## Finding 4 — Enterprise is bifurcating on auto-approve

**Strength of signal: moderate but very consistent.**

Mid-market and SMB controllers (in Waves 1–2) frequently described auto-approve workflows as desirable — speeds the close, reduces their second-job burden. Enterprise CFOs and controllers, in contrast, are categorically opposed:

> "Auto-approve at our scale is reckless. The whole point of having controls is that they're, you know, controlling things." — Mireille Dubois, [[INT-043#turn-8]]

Quentin Albright ([[INT-010]]) at Pinnacle Capital, Hassan El-Sayed ([[INT-025]]) at Atlas Federated, Roderick Beaumont ([[INT-017]]) at Cascade Defense, and Olamide Adekunle ([[INT-048]]) at Cascade all articulate variants of the same posture. The reasoning is uniform: at enterprise scale, the cost of a single missed fraudulent or non-compliant transaction outweighs the cumulative time saved by controller-side automation. Several explicitly cite company size as the reason.

**Implication:** Any future relaxation of default approval controls should be gated by company size (or, more cleanly, by a customer-configurable risk threshold). A single default that satisfies SMB will alarm enterprise; a single default that satisfies enterprise will frustrate SMB.

---

## Finding 5 — Onboarding new hires onto cards is a hidden cost center

**Strength of signal: smaller but worth flagging.**

Two interviews specifically called out the cost of getting new hires onto Outlay cards — [[INT-005]] (Aleksandr Volkov, controller at a 340-person manufacturer) and [[INT-007]] (Jiyoung Han, EA who provisions cards for partners). Constance Ofori ([[INT-050]]) described provisioning twelve new associates as "four hours of clicking" across two days, blocking the associates themselves.

This pattern doesn't surface dramatically in any single interview, but it appears as a secondary mention in 6+ interviews and 8 survey responses. The most consistent ask is some version of bulk-onboarding: CSV upload with role, manager, approval-tier, policy-assignment fields, and the system provisions the cohort.

**Recommendation:** A bulk-onboarding flow has a small footprint and a real payoff for mid-market and enterprise rolling cohorts. Worth scoping for Q2 or Q3.

---

## Persona spotlights

### Controller Carmen
Anchored in Carmen Okafor ([[INT-003]]), updated this quarter with Solène Marchetti ([[INT-028]]) as the v2-era controller voice. The Controller persona's core tension — "I shouldn't have a second job, but I do" — remains. The v2 launch added a new flavor: now the second job is also chasing approvers who think mobile push *is* the action.

### Submitter Sam
Anchored in Yusuf Akinwale ([[INT-013]]). Updated post-v2 with Marcus Aldridge ([[INT-027]]) and Renata Silva ([[INT-026]]) as evidence the persona's mobile pain has been substantially relieved. The new pain shape is residual receipt-capture failures and the unmet daily-allowance need.

### CFO Devika
Anchored in Eitan Goldstein ([[INT-015]]) for the "I want one number" framing and Mireille Dubois ([[INT-043]]) for the enterprise-controls framing. Reminder per the persona doc: this persona is largely composite — CFOs do not typically submit their own expenses. EA interviews ([[INT-007]], [[INT-018]], [[INT-033]], [[INT-042]], [[INT-053]]) consistently show the executive's expensing being done by their EA, not the executive themselves.

### AP Specialist Priya
Anchored in Priya Ramachandran ([[INT-014]]). Hattie Banks ([[INT-012]]) and Adaeze Nwosu ([[INT-034]]) provide the additional voices. Pain is unchanged: mystery transactions, missing memos, sync errors at month-end.

---

## Watch list

**Northwind Logistics** ($385k ARR). At-risk and actively evaluating Brex per CFO Pravin Subramanian ([[INT-051]]). Triangulating signal across [[INT-041]], [[INT-042]], [[INT-051]], [[INT-052]] and the [[CS-2026-Q1#northwind]] entry. Decision window: late-June board sub-committee. Operational issues (support responsiveness, sync reliability) are the primary driver — not product per se.

**Heron Bay Hotels** ($89k ARR). Slow erosion via repeated month-end integration breakage ([[INT-004]], [[INT-021]]).

**Meridian Pediatrics** ($14k ARR). Practice Manager Anya Lockhart ([[INT-039]]) raised a HIPAA-flavored concern about receipt-storage handling of pharmacy and co-pay receipts containing patient names. **Sole instance of this concern in the entire portfolio.** No other healthcare account (including Vanguard, our largest) has raised it. Worth a CSM-initiated proactive outreach.

---

## Appendix

**Study composition this quarter:**
- Post-Launch-2026-Q1 study: 15 interviews (Jan 14 – Mar 31)
- Continuation from Mobile-Beta-2025-Q4: secondary reference for pre/post comparisons
- Survey responses analyzed: 38 new entries in window (rows 76–115); cumulative n=142

**Persona distribution this quarter:** 5 controllers, 4 submitters, 3 CFOs, 2 AP, 1 EA — slight skew toward controllers reflecting the focus on v2 approver-side impact.

**Closed tag taxonomy:** receipt-capture, approval-delays, policy-ambiguity, mobile-ux, accounting-integration, month-end-close, onboarding, card-decline, audit-log, budgets.

**Interviewer notes:** Maya led 10 interviews this quarter, Jordan led 5. No methodology changes from prior quarter.
