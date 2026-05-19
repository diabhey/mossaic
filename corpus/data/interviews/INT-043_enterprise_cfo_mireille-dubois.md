---
id: INT-043
type: interview
date: 2026-04-14
study: Enterprise-Deep-Dive-2026-Q2
persona: cfo
segment: enterprise
company: Vanguard Healthcare Network
company_size: 2000
vertical: healthcare
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Mireille Dubois
participant_role: CFO
tags: [budgets, audit-log, policy-ambiguity]
---

# INT-043 — Mireille Dubois, CFO @ Vanguard Healthcare Network

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-14
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 41 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Vanguard is a 2,000-employee regional health network. Mireille has been CFO four years, previously at a larger hospital system. NetSuite shop. She is the executive sponsor of the Outlay relationship on the customer side.

---

**[turn-1] R:** Mireille, thanks for the time. I know it's busy. Let me start broad — how do you think about Outlay's role at Vanguard?

**[turn-2] P:** Outlay is one of three financial-controls platforms I sponsor, alongside our ERP and our AP automation. The role I expect it to play is — give us card-program control at the scale of two thousand employees, plus the cleanest audit trail we can get on expense activity. Those are the two jobs. Everything else is nice to have.

**[turn-3] R:** Is it doing both jobs?

**[turn-4] P:** Mostly yes on audit. Increasingly the answer on controls is — we are doing more of the control work ourselves than I'd like.

**[turn-5] R:** Say more.

**[turn-6] P:** The post-January mobile changes have been a mixed bag for us. The submitter side is better — we hear that from our clinical staff and the field people. The approval side is worse. Managers are looking at notifications instead of opening queues. Our controller is spending more time chasing approvals than she did six months ago. I see that show up in close timing.

> [Note: same v2-flip pattern at enterprise scale — different from Northwind in that Mireille is not signaling churn risk, but is reporting the same operational impact.]

**[turn-7] R:** What about controls specifically?

**[turn-8] P:** The thing I want to be very clear about is — I do not believe in auto-approve at our scale. Period. We have had this conversation internally and I have been the brake on it every time it comes up. Auto-approve at our scale is reckless. The whole point of having controls is that they're, you know, controlling things. If you take the human out of the approval at two thousand employees and a thousand cards, you are betting your audit posture on the upstream rules being perfect. They aren't.

> [Note: This is THE quote. Verbatim. CFO persona anchor for the enterprise-side of the auto-approve contradiction. Pair with Olamide Adekunle in INT-048.]

**[turn-9] R:** I've heard the opposite from smaller-company CFOs.

**[turn-10] P:** I know. And they're not wrong for their scale. At fifty employees with one office vendor and one travel vendor, your blast radius is small. At two thousand employees with hundreds of vendors and clinical-supply categories where a coding error can affect a patient program's budget — no. You don't auto-approve. You design the policy so approvals are fast, and you make the controls bullet-proof. Different problems.

**[turn-11] R:** Got it. Let me ask about audit log.

**[turn-12] P:** Audit log has been a strength. Our external auditor's last review pulled, I think, sixty samples — receipt, approval chain, GL coding, override history, all of it. We answered them in a day. That was not the case at my last shop on a different tool. So credit where it's due.

**[turn-13] R:** What about the reporting layer?

**[turn-14] P:** Reporting is the area where I lean on my controller to do real work in Excel. I want to be able to ask "show me everyone who had a policy override approved by a single VP in the last quarter" and get an answer. That's an audit-committee question. Today it's a fifteen-minute spreadsheet exercise. I think that's the gap.

**[turn-15] R:** Has that been raised through your CSM?

**[turn-16] P:** Yes. There's an ask in flight. I'm patient on product roadmap things — I understand they take time. I'm less patient on operational issues.

**[turn-17] R:** What operational issues?

**[turn-18] P:** Approval lag I already mentioned. And — we have had a couple of NetSuite sync hiccups this year. Not catastrophic, but each one cost my controller a day. I want my controller doing analytical work, not playing detective with sync errors.

**[turn-19] R:** Let me ask about policy.

**[turn-20] P:** Policy is the area where I have the most ambivalence. Our written policy is detailed and current. The system enforces some of it. The gap is the in-between cases — the gray zone. A clinician expensing a meal during a between-shift overnight. Is that a meal allowance, a personal expense, or a clinical-supplies adjacent thing? The policy has language but the system can't parse that gray. So my controller and my AP team end up making judgment calls.

**[turn-21] R:** What would help?

**[turn-22] P:** A way to flag a transaction as "policy gray, please escalate" — not as a violation, just as a flag. So the submitter signals up front that they want a human to look. Right now we either flag everything aggressively and the controller is buried, or we flag nothing and gray cases slip through.

> [Note: policy-ambiguity ask — "escalate me, this is gray" — is a new framing. Worth surfacing.]

**[turn-23] R:** Tell me about budgets.

**[turn-24] P:** Department-level budgets work. What we are missing is service-line budgets — we don't think of ourselves as departments, we think in service lines. Oncology, ortho, primary care across all sites. Those cross departments. The budget structure doesn't natively support that.

**[turn-25] R:** What about the spend dashboard?

**[turn-26] P:** Adequate. I want — same thing the smaller-company CFOs probably ask for — a forecast view and a variance call-out. "Here are the three things that are most off plan this week." Three lines. That's the email I'd open.

**[turn-27] R:** What about mobile — do you use it?

**[turn-28] P:** I have it installed. I open it maybe once a week, almost always to approve something my EA flagged. I am not the person to ask about mobile UX. I would refer you to my EA — she is the one actually living in the workflow on my behalf.

> [Note: Mei-Lin Cheung scheduled for INT-053 — same vector, executive-delegation confirmed again from the executive side.]

**[turn-29] R:** Got it. Last question. If we shipped one enterprise-CFO-targeted improvement in the next two quarters, what should it be?

**[turn-30] P:** The audit-report-builder I mentioned. A real query interface on the audit log, not just "export to CSV and figure it out." That is the difference between a tool that scales with us and a tool that doesn't.

**[turn-31] R:** Clear. Thank you, Mireille.

---

**Researcher post-notes (Maya, 2026-04-14):** Strong enterprise CFO voice. [turn-8] is the persona anchor for the enterprise side of the auto-approve contradiction — pair with Hassan El-Sayed (INT-025) and Olamide Adekunle (INT-048). Mireille is reasoned, not bitter, on the v2 approval lag — she reports the operational impact ([turn-6]) without escalating it. Three product asks worth elevating: (1) query interface on audit log ([turn-14], [turn-30]); (2) "this is policy-gray, escalate" submitter flag ([turn-22]); (3) service-line budgets ([turn-24]). Confirms the executive-delegation pattern in [turn-28] — references her EA (Mei-Lin, INT-053) as the actual user.
