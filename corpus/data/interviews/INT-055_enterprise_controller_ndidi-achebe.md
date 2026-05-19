---
id: INT-055
type: interview
date: 2026-05-15
study: Enterprise-Deep-Dive-2026-Q2
persona: controller
segment: enterprise
company: Vanguard Healthcare Network
company_size: 2000
vertical: healthcare
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Ndidi Achebe
participant_role: Controller
tags: [approval-delays, audit-log, policy-ambiguity]
---

# INT-055 — Ndidi Achebe, Controller @ Vanguard Healthcare Network

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-05-15
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 40 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Ndidi is one of the controllers at Vanguard. She owns the clinical and field-population expense workflow. Reports to Mireille Dubois (INT-043). Completes the Vanguard picture alongside Mireille, Demetri (INT-046), and Mei-Lin (INT-053).

---

**[turn-1] R:** Ndidi, thanks for the time. Let me start broad — what's your scope at Vanguard?

**[turn-2] P:** I own the controller function for the clinical and field populations. That's about thirteen hundred cardholders out of our roughly two thousand employees. Field medical liaisons, clinical nurse educators, supply-chain coordinators, our community-health outreach team. Mireille's other controller owns the corporate and administrative population.

**[turn-3] R:** What does a normal week look like?

**[turn-4] P:** Mostly approval-chasing and exception management, lately. Close cadence is the usual rhythm — first five business days are reconciliation and journal entries, the back half of the month is more analytical and policy work. But this quarter the approval-chasing has been louder than usual.

**[turn-5] R:** Tell me about that.

**[turn-6] P:** I'll be direct. Since the January mobile redesign our approval cycle times have nearly doubled. Pre-January my average days-to-approval for the clinical population was around six. Post-January it's hovering at twelve. The pattern is consistent across most of my approver tiers — managers see the push notification, swipe it away, never open the queue on a laptop.

> [Note: post-v2 lag quantified again — 6 to 12 days at enterprise healthcare scale. Add to the cluster: INT-028, 030, 037, 041, 045, 047.]

**[turn-7] R:** What's the operational impact?

**[turn-8] P:** Close is bumpier. I'm pushing my team to chase approvals by the second business day to leave a buffer. We also have a meaningful population of approvers — nursing managers especially — who are stretched on clinical duties and just don't get to expense approvals. I have empathy. The hospital system schedules them tight. But the result is I'm sending two and three escalation emails a week to the same handful of names.

**[turn-9] R:** Has the support side responded?

**[turn-10] P:** I haven't formally raised it because it's not a bug — it's a behavior pattern. My CSM and I have talked about it. I think the issue is your team is aware but the path forward isn't obvious. The submitter-side redesign is great. The approver-side experience needs the same investment.

**[turn-11] R:** That's the consistent ask we're hearing. Has it affected the CFO conversation?

**[turn-12] P:** Mireille knows. She is patient with operational issues but she's tracking it. If close timing slips a day or two more, that becomes a conversation. I'm trying to prevent that conversation by doing more chasing on my end. Which is a redirection of my hours that I'd rather not be doing.

**[turn-13] R:** I appreciate the framing. Let me ask about audit log.

**[turn-14] P:** Audit log is genuinely strong. In healthcare we have heavy regulatory overlay — clinical-supply documentation, anti-kickback statute compliance for physician interactions, HIPAA-adjacent things on certain receipt categories. The audit log has held up across all of that. I am not worried about an auditor asking me a question I can't answer. That's worth a lot.

**[turn-15] R:** What's missing on audit?

**[turn-16] P:** A query interface. Same ask you're getting from every enterprise controller. I want to ask "show me every transaction in the clinical-supplies category over five thousand dollars approved by a specific physician sponsor in the last twelve months" and get a real answer in seconds. Today I export to Excel. The data is there — it's just not queryable.

**[turn-17] R:** Tell me about policy at Vanguard.

**[turn-18] P:** Policy is the area where I do the most judgment work. We have a robust written policy but the gray cases are real. A clinician who's expensing a meal during an overnight on-call shift — is that personal, is that clinical, is that a meal allowance category we should formalize? A physician relationship lead who's expensing a meal with a referring physician — is that an anti-kickback flag, is it a relationship-building business expense, where's the line? The policy has language. The application is judgment.

**[turn-19] R:** How do you handle the judgment?

**[turn-20] P:** I have a weekly policy review with my team. We work through anything that's been flagged or escalated and we decide together. We document the decision so the precedent is consistent over time. I'd love it if the tool had a "policy gray, please escalate" flag the submitter could set up front — Mireille mentioned this ask too — so we knew when somebody was telling us "I'm not sure about this" rather than us discovering it on the exception report.

> [Note: same "submitter-flagged escalation" ask Mireille raised in INT-043. Pattern across Vanguard controllers.]

**[turn-21] R:** Any other gaps?

**[turn-22] P:** Granular memo requirements. We need conditional memos — different memo content required for different categories. Clinical-supplies needs the patient program. Physician-meals needs the physician name and the practice. Office supplies needs nothing. The current all-or-nothing memo requirement is too blunt.

**[turn-23] R:** That's a Priya ask too.

**[turn-24] P:** I'm sure. Priya and I talk regularly.

**[turn-25] R:** What about the NetSuite integration?

**[turn-26] P:** Solid. We've had two mapping issues this year. Both got resolved same-day. Not a complaint zone.

**[turn-27] R:** How do you think about the broader vendor relationship?

**[turn-28] P:** Strong overall. The product fundamentals fit our needs. The audit posture is right. The operational issues this quarter — approval lag, occasional exception rates — are real but they don't change my view of the relationship. I'd like them fixed. I'm not signaling anything beyond that.

**[turn-29] R:** That's a useful framing. Last one — if we shipped one improvement in the next two quarters that would help your seat, what should it be?

**[turn-30] P:** The approver-side mobile experience. Same answer you're getting from every enterprise controller, probably. Make approving feel like reading a Slack message — context in the notification, decision in one tap, done. That fixes close for me.

**[turn-31] R:** Clear. Thank you, Ndidi.

---

**Researcher post-notes (Maya, 2026-05-15):** Sixth quantified instance of the post-v2 approver-side lag at enterprise scale — 6 to 12 days at Vanguard, parallel to Cordelia at Atlas (4→9), Yvette at Pinnacle (5→12), Beatrix at Northwind (qualitative but worse). This pattern is now extremely robust across enterprise controllers in Wave 4. Audit log praise is genuine and reflects Mireille's same view ([turn-14]). Echo of the policy-escalation flag ask from INT-043 — Vanguard controllers aligned on this. Conditional memo requirement ask echoes Priya from INT-014. Healthy account, not at risk — distinct from Northwind. The contrast between Vanguard (healthy, asking for improvement) and Northwind (at risk, evaluating alternatives) at similar size is worth pulling into the next CS snapshot.
