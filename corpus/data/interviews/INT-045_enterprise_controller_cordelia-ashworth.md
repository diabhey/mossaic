---
id: INT-045
type: interview
date: 2026-04-21
study: Enterprise-Deep-Dive-2026-Q2
persona: controller
segment: enterprise
company: Atlas Federated Insurance
company_size: 1500
vertical: financial
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Cordelia Ashworth
participant_role: Controller
tags: [approval-delays, audit-log]
---

# INT-045 — Cordelia Ashworth, Controller @ Atlas Federated Insurance

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-21
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 38 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Atlas is a 1,500-person regional insurance carrier. Cordelia owns close, audit, and the spend-control posture. Long Concur background prior to the Outlay migration about thirteen months ago.

---

**[turn-1] R:** Cordelia, thanks for the time. Let me start broad — how is the relationship with Outlay going from your seat?

**[turn-2] P:** Operationally, mostly fine. There are a few things I'm watching, but compared to our Concur years, this is a better life. I want to start there because the rest of what I'll tell you is going to sound complain-y and it shouldn't drown out that the baseline is good.

**[turn-3] R:** Heard. What's working?

**[turn-4] P:** Audit. Audit is the area where I sleep better at night. Last regulatory exam, the examiner asked for the approval chain on a sample of forty-some transactions and we had them in minutes. That used to be a half-week of work. So credit where it's due.

**[turn-5] R:** What's not working?

**[turn-6] P:** The approval workflow has gotten slower since the January mobile redesign. That's the thing I'd most want to talk to you about.

**[turn-7] R:** Walk me through what you're seeing.

**[turn-8] P:** Pre-January, my average days-to-approval was around four. Post-January, I'm running closer to nine. That's a more than a doubling. The pattern is — managers see the push notification, they swipe it away, they don't open the app, and the queue grows.

> [Note: post-v2 approver-side lag, enterprise insurance. Quantified — 4 days to 9 days average. Same pattern as INT-041 (Beatrix, Northwind), INT-028, INT-030, INT-037.]

**[turn-9] R:** Have you been able to figure out why?

**[turn-10] P:** I think the redesign optimized for submitters. Our submitters are happier — I hear that from our field claim adjusters, our underwriters. The piece that did not get the same love is the approver experience on mobile. Opening the queue, scanning the items, deciding, approving — that flow is still designed for the desktop muscle memory, and our managers have stopped opening their desktops between meetings.

**[turn-11] R:** What's the operational impact?

**[turn-12] P:** Close is bumpier. I used to be confident I'd have all approvals in by the third business day. Now I'm pushing the controller team to chase by the second to leave myself a buffer. We also have a number of senior people who effectively run permanent stale queues — twenty-plus items at any given time — and I have to manage around them.

**[turn-13] R:** How do you manage around them?

**[turn-14] P:** Email reminders, weekly. Escalation reports to their VPs, monthly. Occasionally a direct ask from me to the CFO if a particular approver is creating downstream issues. None of that is a great use of my time. None of that existed at this volume six months ago.

**[turn-15] R:** Have you raised this with your CSM?

**[turn-16] P:** I have. The conversation is constructive — your team is aware of the pattern, I think they're hearing it from other customers too. What I have not seen is a path forward. I don't have a clear roadmap commitment on the approver-side mobile experience getting the same investment as the submitter side did.

**[turn-17] R:** Let me ask about audit log a bit more — you said it's a strength. Any gaps?

**[turn-18] P:** Minor gaps. I'd like a query interface where I can build a custom audit pull — "show me every approval over twenty-five thousand dollars in the last six months by VP" — without exporting to Excel. Right now exporting is what I do and that works, but it's not elegant for an industry where the regulator might walk in next month.

**[turn-19] R:** Anything on the policy side?

**[turn-20] P:** Policy enforcement is good for the structured rules — thresholds, categories, pre-approval requirements. The gray cases I rely on humans for. We have a strong policy doc and a culture of compliance, so I'm less worried about that.

**[turn-21] R:** What about the QuickBooks or NetSuite integration?

**[turn-22] P:** We're on NetSuite. The integration runs cleanly, broadly. We had one mapping issue in February — a vendor that had been recategorized — but support resolved it the same day. So no complaints there.

**[turn-23] R:** Tell me about your team's bandwidth.

**[turn-24] P:** Stretched. My two staff controllers are spending more time on approval-chasing and less on the kind of analytical work that's actually valuable to the business. That's the real cost of the approval-lag issue — it's a redirection of headcount, not a bug report.

**[turn-25] R:** That's a useful framing.

**[turn-26] P:** It's the framing I use when I'm explaining the issue to my CFO. The numbers — days-to-approval, queue depth — are easy to measure. The opportunity cost on my team is the bigger number.

**[turn-27] R:** What about mobile for your own use?

**[turn-28] P:** I use it for triage when I'm out of the office. The redesign is nicer for that — I'll give it that. Loading is faster, the screens are cleaner. It's just that "approver UX" is a different problem than "controller-triaging-from-home UX."

**[turn-29] R:** Got it. Last one. If we shipped one improvement in the next two quarters, what should it be?

**[turn-30] P:** An approver experience on mobile that actually makes approving feel like a thirty-second task instead of a five-step exercise. Make it the same level of effort as approving a Slack message. Quick context, quick decision, done. If you fix that, you fix my close.

**[turn-31] R:** That's clear. Thank you, Cordelia.

---

**Researcher post-notes (Maya, 2026-04-21):** Strong controller voice, well-organized. The quantified lag number in [turn-8] — 4 days to 9 days — is the most precise version of the post-v2 lag pattern I've gotten. [turn-24]–[turn-26] reframe the cost as opportunity cost on her staff, which is the CFO-facing framing. NetSuite integration is healthy at Atlas (contrast with Northwind/INT-041 QuickBooks issues). Strong ask in [turn-30] for an approver-flow mobile redesign — pairs cleanly with submitter-side wins we shipped in January. Likely to surface again in INT-047, INT-053, INT-055 — this is the dominant enterprise-controller theme this wave.
