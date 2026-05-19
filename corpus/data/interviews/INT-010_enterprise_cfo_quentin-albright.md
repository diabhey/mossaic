---
id: INT-010
type: interview
date: 2025-06-17
study: Discovery-2025-Q2
persona: cfo
segment: enterprise
company: Pinnacle Capital Partners
company_size: 650
vertical: professional services
interviewer: Jordan Park
prior_tool: ramp
participant_name: Quentin Albright
participant_role: CFO
tags: [budgets, audit-log, approval-delays]
---

# INT-010 — Quentin Albright, CFO @ Pinnacle Capital Partners

**Study:** Discovery-2025-Q2
**Date:** 2025-06-17
**Interviewer:** Jordan Park
**Duration (transcribed):** 46 min
**Context:** Quentin has been CFO at Pinnacle Capital for four years. Came from a global investment bank prior. Pinnacle migrated off Ramp to Outlay roughly eight months ago — Quentin championed the move. (Note: same firm as Jiyoung Han, INT-007.)

---

**[turn-1] R:** Quentin, appreciate the time. To start — what made you move from Ramp to Outlay?

**[turn-2] P:** Several things. The honest answer is a combination of pricing, contract terms, and a sense that Ramp was building features for a different segment than we sit in. We are a regulated professional-services firm with a mature controls posture. Some of the features Ramp was building — the auto-approve flows, the high-velocity card issuance — they were not what we needed. We needed strong controls, clean audit trails, and a partner that would build for our segment.

**[turn-3] R:** Auto-approve specifically — what's your view there?

**[turn-4] P:** I have strong opinions. Auto-approve at our scale is reckless. The whole point of having controls is that they are, you know, actually controlling things. We have a stewardship obligation to our LPs. Every dollar this firm spends needs to have a human in the loop somewhere. If we auto-approve, we are saying that human judgment is too expensive. I do not accept that framing.

> [Note: GEM-adjacent. Quentin's anti-auto-approve stance is strong and articulated. This is the enterprise side of the auto-approve contradiction we are setting up — pair this with smaller-segment CFOs later.]

**[turn-5] R:** Have you encountered pressure from anywhere internally to relax that stance?

**[turn-6] P:** Some, from the partners directly. They want their expenses to clear faster. They do not particularly enjoy waiting on approvals. I understand. But the answer is not to remove the approval; the answer is to make the approval faster. Those are different problems.

**[turn-7] R:** Tell me about the approval workflow as it exists today.

**[turn-8] P:** Two-tier. Partner expenses go through their controller equivalent — we have a senior accountant assigned per partner. From there, anything over fifteen thousand dollars escalates to me directly. Anything over fifty thousand also notifies our managing partner. So at scale, three sets of eyes on the big stuff.

**[turn-9] R:** How is that working in practice?

**[turn-10] P:** Adequate. The senior accountants are reliable. My queue I clear daily — fifteen minutes a morning, end of conversation. The managing partner is the weak link, but he has an EA who manages his queue for him. So in effect his EA approves the things requiring his attention, and he sees them on a weekly summary if at all.

**[turn-11] R:** Wait — the EA approves on his behalf?

**[turn-12] P:** Functionally, yes. Formally, no — the approval is logged under his account. He has delegated the operational reality to her. This is normal for executives at this level. It is how it has always worked.

> [Note: huge contradiction with Jiyoung Han's interview from three weeks ago. Quentin's mental model is "approvals happen, controls work." Jiyoung's mental model is "the partners never open the app, I do it for them." Both are true. Worth surfacing.]

**[turn-13] R:** Got it. Tell me about the dashboards you actually look at.

**[turn-14] P:** I look at three things daily. Burn against budget, by practice group. Outliers — any single transaction above ten thousand dollars in the last 24 hours. And our cash position, which is not in Outlay but I keep alongside.

**[turn-15] R:** The outlier view — does Outlay surface that natively?

**[turn-16] P:** I built it. I have a saved view in the transactions list with a filter on amount and a date range. Refresh it every morning. Five seconds. But I would prefer it as an alert — push me a notification when a transaction over a threshold lands, do not make me go look.

**[turn-17] R:** That's an idea I'm hearing from a lot of CFOs.

**[turn-18] P:** It is the right idea. The dashboard model assumes I will go look. The alert model assumes the system will tell me when something needs my attention. The alert model is better for executives.

**[turn-19] R:** Tell me about budgets. How do you manage spend authority?

**[turn-20] P:** We set quarterly budgets per practice group at the start of each quarter. The senior accountants monitor against them weekly. I get a roll-up monthly. Outlay handles the spending side cleanly — card limits, category caps. The budgeting side I do in a separate model and reconcile to Outlay at close.

**[turn-21] R:** Two systems?

**[turn-22] P:** Yes. The Outlay budget feature is — adequate for a smaller firm. For us, it does not have the multi-dimensional structure I need. So I keep the budget in Excel and use Outlay for execution.

**[turn-23] R:** What would Outlay need to do for that to live in one place?

**[turn-24] P:** Practice-group dimension. Partner dimension. Matter dimension. The ability to roll those up arbitrarily. Quarterly views with comparisons to prior periods. It is more than a budget feature; it is a planning module. I do not necessarily need that from Outlay. I just need it to not interfere with what I have.

**[turn-25] R:** Tell me about audit. You mentioned that's why you moved.

**[turn-26] P:** Audit is the foundation. We are audited annually by a Big Four firm. They sample transactions, they ask for approval chains, they ask for supporting documentation. Outlay's audit log is good — better than Ramp's, in my opinion. I can pull approval chains in under a minute. I can attach supporting documents to transactions. The auditors have not pushed back on anything in nine months.

**[turn-27] R:** Anything you would improve there?

**[turn-28] P:** Two things. One — segregation-of-duties enforcement. I want the system to refuse to let someone approve their own expense, hard stop. Right now it is a soft warning. I want it to be a hard no. Two — exception reports. I want a monthly automated report that flags every transaction that triggered a policy rule, whether it was approved or declined, and by whom. I generate that manually. I want it to land in my inbox.

**[turn-29] R:** Those are both pretty specific.

**[turn-30] P:** I have thought about them for some time. These are the things I would have built first if I were running this product.

**[turn-31] R:** Last set of questions. What is the biggest gap between what Outlay does today and what you want it to do?

**[turn-32] P:** Enterprise reporting. The dashboards are designed for a hundred-person company. We have six hundred and fifty. The roll-up logic does not handle our org structure well, and the slicing is shallow. I am compensating with Excel. It works, but it is a sign that the product has not caught up to my segment.

**[turn-33] R:** Is that a deal-breaker?

**[turn-34] P:** No. The fundamentals are right — controls, audit, card issuance, integration with our accounting. Those are sound. The reporting layer is the gap. If they close it in the next two years, I am very happy. If they do not, I will look at alternatives.

**[turn-35] R:** Anything you wish I had asked?

**[turn-36] P:** I think you covered it. The thing I would underline is — please tell whoever is building this that the answer to enterprise needs is not "more features for smaller customers." It is "deeper functionality on the existing controls surface." Do not chase Ramp. Be what we picked you to be.

**[turn-37] R:** I'll pass that along. Thank you, Quentin.

---

**Researcher post-notes (Jordan, 2025-06-17):** Quentin is a strong articulator of the enterprise CFO view. The [turn-4] line "Auto-approve at our scale is reckless. The whole point of having controls is that they are, you know, actually controlling things" is the cleanest statement of the anti-auto-approve position we have heard — pair this with smaller-segment CFOs (e.g., Karim Patel) who are more permissive to set up the auto-approve contradiction in the Q1 report. Note the major contradiction in [turn-10]–[turn-12] with Jiyoung Han's interview: Quentin describes the MP's EA-managed approval workflow as "normal" and "how it has always worked," but does not acknowledge that the executives functionally never see the app. The CFO persona doc will need to handle this gap explicitly. Specific product asks: alerts (not dashboards) for large transactions, segregation-of-duties hard enforcement, automated exception reports, and deeper enterprise reporting.
