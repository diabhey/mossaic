---
id: INT-037
type: interview
date: 2026-03-30
study: Post-Launch-2026-Q1
persona: controller
segment: mid-market
company: Ironwood Manufacturing
company_size: 340
vertical: manufacturing
interviewer: Maya Rodriguez
prior_tool: expensify
participant_name: Greta Hofmann
participant_role: Controller (also doing AP)
tags: [approval-delays, audit-log, onboarding]
---

# INT-037 — Greta Hofmann, Controller (also doing AP) @ Ironwood Manufacturing

**Study:** Post-Launch-2026-Q1
**Date:** 2026-03-30
**Interviewer:** Maya Rodriguez
**Duration:** 44 min
**Context:** Greta is controller at Ironwood Manufacturing, a 340-person industrial manufacturer. She has been at Ironwood for six years, having previously been senior accountant before being promoted to controller in 2023. As of February 2026 she is also covering the AP function. Ironwood migrated off Expensify ~20 months ago.

---

**[turn-1] R:** Greta, thank you for the time. Let me start with the simplest question — what's your week look like right now?

**[turn-2] P:** Long. We let some people go in February so I picked up the AP queue too. So I'm doing my controller job and Devon's old job. We're managing.

> [Note: layoff context delivered flat, no drama. She moves past it immediately. Useful realism marker for the wave.]

**[turn-3] R:** Sorry to hear it. How is that going?

**[turn-4] P:** Honestly, the AP work I can do — it's tedious but it's not hard. The harder thing is the context switching. I'm working on a quarterly variance analysis and then I get a NetSuite sync exception and I have to drop the analysis, debug the sync, fix the GL coding, come back. Twenty minutes of work, an hour of recovery from the interruption. So my real productivity is lower than my hours-at-desk would suggest.

**[turn-5] R:** That sounds rough. How is Outlay holding up across both jobs?

**[turn-6] P:** Outlay is one of the things that's actually helping. The AP-side workflow is sound — the exception queue is manageable, the sync to NetSuite mostly behaves, the audit log is good. If I had to do AP on Expensify I'd be drowning. So that's the bright spot.

**[turn-7] R:** And on the controller side?

**[turn-8] P:** That's where the headache is right now. Approvals.

**[turn-9] R:** Tell me about that.

**[turn-10] P:** Since the mobile app launched in January, my plant managers — five of them, they approve for their respective shop floors — have basically stopped opening the desktop site. They get the push notifications on their phones. They glance at them. Some of them act, most of them don't. Then I'm doing wellness checks on the approval queue every Friday to figure out who is sitting on what.

> [Note: same diagnosis as Solène and Esperanza. Now confirmed at a manufacturing company with plant-floor approvers. Pattern is generalizing beyond software/services.]

**[turn-11] R:** What's your theory on why?

**[turn-12] P:** My plant managers were never desk people. They were already only reluctantly opening a laptop. The old Outlay forced them to open the laptop to clear approvals because the mobile flow was bad enough that they wouldn't do it on phone. So they'd sit at a desk on Friday afternoon and grind through their queues. Now the mobile flow is good enough that they think they're going to do it on their phone. But they're walking around a shop floor, the notification comes in, they think "later," and "later" never comes.

**[turn-13] R:** So the bad mobile experience was forcing the desktop discipline.

**[turn-14] P:** Exactly. The friction was the feature. Removing the friction broke the discipline.

**[turn-15] R:** What are you doing about it?

**[turn-16] P:** Right now? Direct manual outreach. Every Tuesday and every Thursday I send each plant manager a list of what's in their queue and how old. By name and dollar amount. Slack and email, both. It's worked enough that we don't blow close — last close was a day late, not catastrophic — but it shouldn't be my job to be their reminder system.

**[turn-17] R:** What would you want the product to do?

**[turn-18] P:** A few things. One — push notifications that escalate. Day one is a chime, day three is a louder chime, day five copies my email. Two — a mandatory weekly approval-review screen — like, on Mondays, every approver hits a screen that shows their queue and they can't dismiss it until they've at least looked. Three — a desktop-mode reminder. If a manager hasn't logged into desktop in two weeks, send a weekly digest summary that fits in an email, big numbers, clickable.

**[turn-19] R:** Have you raised these with Outlay?

**[turn-20] P:** I sent a long email to our CSM in February. She forwarded it to product. I haven't heard back beyond the acknowledgment. I assume there's a roadmap somewhere.

**[turn-21] R:** Let me ask about the AP side specifically. You mentioned you're managing.

**[turn-22] P:** Yeah. The NetSuite sync has been mostly clean — we had one bad day in late February with a duplicate-transaction issue that took half a day to unwind, but otherwise the queue is small. Receipt quality is meaningfully better since the v2 launch — I'd estimate I'm spending half as much time on receipt-mismatch tickets as I was in Q4. So the v2 launch has been a net positive for me on the AP side, even as it's been a negative on the approval side.

> [Note: same trade Solène and Adaeze articulate. Net-positive on receipt cleanup, net-negative on approvals, controller doing the cost-benefit math in their head.]

**[turn-23] R:** Let me ask about onboarding. Since the layoffs, are you bringing anyone new on?

**[turn-24] P:** Two people. We back-filled some of the production-supervisor roles with internal promotions. So I had to provision two new Outlay cards in March, set their limits, get them through the policy training. Onboarding a new cardholder is fine — like, the workflow exists, I can issue a card in about ten minutes — but the policy training piece is on me. We don't have a real curriculum. I just send them a Loom video I recorded last year.

**[turn-25] R:** That's a lot of you-on-Loom.

**[turn-26] P:** [laughs] It is. I'd love a built-in onboarding flow inside Outlay where a new cardholder gets walked through "here are the rules, here's what triggers a flag, here's how to submit." Right now my Loom is the onboarding. It's been re-recorded once. It's getting stale.

> [Note: onboarding secondary theme. Greta is the first controller this wave to articulate the onboarding-curriculum gap as a real product opportunity, not just a chore.]

**[turn-27] R:** Last few — the audit-log side, anything new there?

**[turn-28] P:** Audit log is solid. I haven't had to dig into it for anything serious this quarter. The exception-reporting filter is the part I use most — "show me everything that flagged a policy violation this month and was overridden, by whom, with what memo." That report is good. I want to keep that, please.

**[turn-29] R:** Magic-wand fix?

**[turn-30] P:** Escalating notifications for stale approvals, plus a real onboarding flow for new cardholders. Those two. I would write the requirements doc for both, free of charge.

**[turn-31] R:** Thank you, Greta. And I hope Ironwood gets quieter for you.

**[turn-32] P:** Me too.

---

**Researcher post-notes (Maya, 2026-03-30):** Greta confirms the post-v2 controller-side approval-lag pattern at a manufacturing company — fourth distinct industry (after SaaS, legal, engineering) where the same mechanic plays out. Her diagnosis in [turn-12] — "my plant managers were never desk people, the bad mobile experience was forcing the desktop discipline" — is a sharp explanation of *why* the regression hit. Also note layoff context in [turn-2] delivered matter-of-factly; she's covering AP now (echoes the AP persona doc's footnote about smaller orgs collapsing controller and AP into one role). Onboarding-curriculum gap in [turn-26] surfaces a secondary theme worth flagging — Loom-video-as-onboarding is the workaround. Strong product asks: escalating notifications (now four controllers asking), built-in onboarding flow, mandatory weekly approval-review screen.
