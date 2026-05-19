---
id: INT-009
type: interview
date: 2025-06-10
study: Discovery-2025-Q2
persona: controller
segment: mid-market
company: Foxglove Marketing
company_size: 110
vertical: marketing
interviewer: Maya Rodriguez
prior_tool: none
participant_name: Marisol Garza
participant_role: Controller
tags: [accounting-integration, month-end-close, audit-log]
---

# INT-009 — Marisol Garza, Controller @ Foxglove Marketing

**Study:** Discovery-2025-Q2
**Date:** 2025-06-10
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 37 min
**Context:** Foxglove is a full-service marketing agency, mostly B2B clients. Marisol is the entire finance function — controller, AP, and informal CFO support to the founder. She implemented Outlay herself ten months ago. QuickBooks Online shop.

---

**[turn-1] R:** Marisol, thanks for the time. Tell me about your role at Foxglove.

**[turn-2] P:** I am the finance team. We do not have a CFO. I report to the founder. I do controller work, AP work, payroll, and tax coordination. So when you ask me about Outlay, I have all the perspectives at once because they all sit on my desk.

**[turn-3] R:** That's a lot of hats.

**[turn-4] P:** Yes. We are at 110 people now, which is the size where most companies would have hired a CFO. We have not. So I am stretched. Outlay was actually one of the reasons we could stay this lean — it took a lot of manual expense reimbursement work off my plate.

**[turn-5] R:** Tell me about the implementation. You said you did it yourself?

**[turn-6] P:** I did. I rolled out Outlay in August of last year. It took about three weeks end to end. We did not have a prior tool — we were doing reimbursements through expense reports in QuickBooks, which was — let us not dwell on it. I issued cards to about forty people in the first wave and the rest over the following two months.

**[turn-7] R:** How is the QuickBooks integration working for you?

**[turn-8] P:** Good when it works. The category mapping was the hard part — I had to map every Outlay category to a QuickBooks GL account. That took me a Sunday afternoon. Once it was set, the sync runs on a schedule and most transactions flow through without me touching them.

**[turn-9] R:** And when the sync does not work?

**[turn-10] P:** That is the part I want to talk about. The sync fails at month-end more than I would like. Maybe twice a quarter I have a batch of transactions that did not sync, and I do not find out until I am doing my close on the second of the month. So now my close is delayed because I am troubleshooting a sync from the week before.

> [Note: third controller this wave with the same complaint — sync failures surface at the worst time. Pattern is robust.]

**[turn-11] R:** Tell me about the most recent one.

**[turn-12] P:** End of May. I was closing May, opened my QuickBooks expense ledger to check the balance, and the number was about twelve thousand dollars lower than what I saw in the Outlay dashboard. I knew immediately something had not synced. I dug in — it was twenty-three transactions from a single day, May 28th, that had stuck. Some kind of category mapping error. Three of those transactions had a category that I had added in May but not mapped yet.

**[turn-13] R:** A new category broke the sync?

**[turn-14] P:** Yes. We added a category — "Client Hospitality" — for some specific account work. I added it in Outlay but forgot to add the mapping in QuickBooks. So those transactions had nowhere to go. The sync just skipped them silently. No error, no alert.

**[turn-15] R:** Silently is the part that bothers you.

**[turn-16] P:** Silently is the entire problem. If I had gotten an email on May 29th that said "23 transactions failed to sync because Client Hospitality has no GL mapping," I would have fixed it in three minutes. Instead I found out four days later in the middle of my close. I lost an evening to it.

**[turn-17] R:** Have you asked support about alerting?

**[turn-18] P:** I did. They said the sync error log is in the admin panel. Which it is — I can go look. But going to look is not the same as being told. I want an email.

**[turn-19] R:** Tell me about the audit-log side. What do you actually use it for?

**[turn-20] P:** I pull it before every quarterly review with the founder. He likes to ask "who approved that?" about random transactions, and I like to have the answer. The audit log gives me that. It is genuinely good for what it does.

**[turn-21] R:** Anything missing?

**[turn-22] P:** I would love a filterable version. Right now if I want to see "all approvals over five thousand dollars in the last quarter," I have to export to a CSV and slice it in Excel. Which is what I do, but it is more work than it should be.

**[turn-23] R:** Tell me about the close cycle itself. What does close look like for you?

**[turn-24] P:** Close starts the last week of the month. I am chasing managers to clear their approval queues, I am reconciling card transactions against bank, I am preparing journal entries for accruals. First five business days of the new month I am running flat-out to close by the fifth. The QuickBooks sync needs to be clean by the second or I am behind.

**[turn-25] R:** And the chasing managers piece — how is that going?

**[turn-26] P:** We have eight people with approval authority. Two of them are very reliable. Six are not. I send reminder emails. I escalate to the founder when necessary, which he hates. The founder is now one of the people I have to chase.

**[turn-27] R:** [laughs] Of course.

**[turn-28] P:** Yes. He is the worst of them, actually. So I am chasing the person I am supposed to escalate to. That is a system.

**[turn-29] R:** If I gave you a magic wand for one fix?

**[turn-30] P:** Proactive sync alerting. Email me the day a sync fails, with what failed and why. That is the single biggest thing.

**[turn-31] R:** And a second?

**[turn-32] P:** Filterable audit reports without an export. Let me slice the audit log inside the app.

**[turn-33] R:** Anything you wish I had asked?

**[turn-34] P:** Maybe — the thing I have not figured out is whether QuickBooks Online is the right long-term home for our spend data, given how much volume we are moving through Outlay now. I am starting to wonder if we are outgrowing the integration. But that is a bigger question.

**[turn-35] R:** Noted. Thank you, Marisol.

---

**Researcher post-notes (Maya, 2025-06-10):** Marisol is a one-woman finance function and her pain is therefore particularly concentrated. The QuickBooks sync failure story in [turn-12]–[turn-16] is the third independent instance of "silent sync failure surfacing at month-end" we have heard this wave (also Carmen and Devon). Strongly suggests a clear product gap: proactive sync alerting. Note also the new-category-breaks-mapping pattern in [turn-14] — there should probably be a defensive check in Outlay that warns you when you add a category without a mapping. Audit-log filtering ask in [turn-22] is consistent with what other controllers want too.
