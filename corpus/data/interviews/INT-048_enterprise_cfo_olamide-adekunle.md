---
id: INT-048
type: interview
date: 2026-04-29
study: Enterprise-Deep-Dive-2026-Q2
persona: cfo
segment: enterprise
company: Cascade Defense Systems
company_size: 850
vertical: manufacturing
interviewer: Jordan Park
prior_tool: none
participant_name: Olamide Adekunle
participant_role: CFO
tags: [budgets, audit-log]
---

# INT-048 — Olamide Adekunle, CFO @ Cascade Defense Systems

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-29
**Interviewer:** Jordan Park
**Duration:** 35 min
**Context:** Olamide has been CFO at Cascade Defense for two years. Came in from a Big Four audit background. Cascade is a defense contractor with 850 employees and a roughly two-hundred-million-dollar top line. Sponsors the Outlay relationship internally.

---

**[turn-1] R:** Olamide, thanks for the time. Let me start with the broad question — how do you think about Outlay's role at Cascade?

**[turn-2] P:** Outlay is one of our financial-controls platforms. The specific role I expect it to play is — provide a defensible expense and card-spend audit trail under defense-industry compliance constraints, and do that at a price point and ease of use that beats what we'd build internally. So far, mostly yes on both.

**[turn-3] R:** What's the "mostly"?

**[turn-4] P:** The "mostly" is — we've had to do some shaping ourselves on the policy and approval workflow to make it fit our environment. That was always going to be the case. We're not a SaaS startup. The standard configurations don't quite match what a DCAA-style audit requires. My controller has done good work there. The tool has been flexible enough.

**[turn-5] R:** Let me ask you something we're hearing differently from different segments. Auto-approve — what's your posture?

**[turn-6] P:** Hard no for us. I want to be crisp about this. We do not auto-approve anything that hits our cards. At our scale and in our industry, the cost of getting it wrong is catastrophic and the cost of an extra approval click is trivial. The math is not close.

**[turn-7] R:** I've heard the opposite framing from smaller companies.

**[turn-8] P:** Right. And at thirty employees with two vendors I'd probably agree with them. At eight hundred and fifty employees in a regulated industry, auto-approve is a non-starter. Auditors will ask "what's your control over disbursement," and "we trusted the upstream rules" is not an answer that lands. You need a human in the loop. The whole reason we have controls is the controls are doing real work.

> [Note: Olamide reinforces Mireille (INT-043) — enterprise CFOs categorically reject auto-approve. Pair with Hassan El-Sayed (INT-025) from Wave 3. The contradiction with SMB CFOs from Waves 1–2 is now well-anchored.]

**[turn-9] R:** That's clear. Are the human-in-loop approvals working well today?

**[turn-10] P:** They are working. They are not fast. I am aware that the post-January mobile changes have made the approver side slower for us, and I have heard that from my controller. I'm watching it. It hasn't materially affected our close timing yet, but if it gets worse, it becomes a conversation.

**[turn-11] R:** What about audit log?

**[turn-12] P:** Audit log is the part of the product I care about most and it's the part I've been most pleased with. We had a DCAA preliminary review in February and the trail held up. Receipt, business purpose, approval chain, GL coding, all in one place. That alone is worth what we pay you, frankly.

**[turn-13] R:** What's missing on audit?

**[turn-14] P:** A query interface. I want to ask "show me every transaction over five thousand dollars in the last twelve months that was overridden after an initial flag, broken out by approver" and have a real answer in seconds. Today my controller exports to Excel. That's fine for compliance — the data is all there — but it's not what I'd call a self-service audit tool.

**[turn-15] R:** Same ask as a few other CFOs we've heard from.

**[turn-16] P:** I'm sure. It's the right ask.

**[turn-17] R:** Tell me about budgets.

**[turn-18] P:** Budgets work at the department level. What I want is project-and-contract-level budgets, because that's how we manage our P&L. A defense contract has a structure — direct labor, materials, subcontracts, travel, ODCs — and our budgets are written that way. The tool tracks department spend against department budget. The translation to contract structure happens in NetSuite or in Excel.

**[turn-19] R:** Is that a roadmap conversation you've had?

**[turn-20] P:** Mentioned, not formally raised. I think it's vertical-specific enough that I haven't pushed hard.

**[turn-21] R:** What about the post-January submitter mobile experience — are you hearing about it?

**[turn-22] P:** I hear about it positively. Our field engineers and our sales team — both populations that travel — have said the new app is faster. I don't use it personally enough to have an opinion. I open the app maybe twice a month, both times to approve something my EA flagged.

**[turn-23] R:** What did you use before Outlay?

**[turn-24] P:** Internal — spreadsheets and a homegrown receipts portal. The migration was a real upgrade. I want to be sure that perspective comes through. We are not coming from a polished competitor — we are coming from chaos. So our complaints exist on top of a genuine improvement.

**[turn-25] R:** Are there any specific operational risks you're watching?

**[turn-26] P:** Two. The approver-mobile-lag situation if it gets worse. And — I'll say this gently — your support response times. We've had a couple of issues this year that took longer to escalate than they should have. Not enough yet to be a flag for me, but enough to be on my radar.

**[turn-27] R:** Noted, and I'll pass that on.

**[turn-28] P:** I'd appreciate it.

**[turn-29] R:** Last one. If we shipped one CFO-facing improvement for Cascade in the next two quarters, what should it be?

**[turn-30] P:** The audit query interface I described. The single change that would make Outlay a more strategic platform for me — not just a tool my controller uses — is making the audit log self-service queryable. That's the answer.

**[turn-31] R:** Clear. Thank you, Olamide.

---

**Researcher post-notes (Jordan, 2026-04-29):** Enterprise CFO at a defense contractor — reinforces the auto-approve-is-reckless-at-scale posture cleanly ([turn-6], [turn-8]). Pair with Mireille Dubois (INT-043) and Hassan El-Sayed (INT-025) for the enterprise side of the contradiction. The audit-query-interface ask in [turn-14] / [turn-30] is now a clear pattern across enterprise CFOs (Mireille said it, Cordelia said it, now Olamide). Support response-time signal in [turn-26] is worth watching — softer version of what we're hearing at Northwind (INT-041, INT-051). Olamide is measured throughout; not signaling churn risk.
