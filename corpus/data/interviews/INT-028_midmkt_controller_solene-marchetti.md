---
id: INT-028
type: interview
date: 2026-02-04
study: Post-Launch-2026-Q1
persona: controller
segment: mid-market
company: Tidewater Software
company_size: 240
vertical: tech
interviewer: Maya Rodriguez
prior_tool: ramp
participant_name: Solène Marchetti
participant_role: Controller
tags: [approval-delays, audit-log]
---

# INT-028 — Solène Marchetti, Controller @ Tidewater Software

**Study:** Post-Launch-2026-Q1
**Date:** 2026-02-04
**Interviewer:** Maya Rodriguez
**Duration:** 41 min
**Context:** Solène is controller at Tidewater Software, a 240-person SaaS company. Tidewater migrated off Ramp ~18 months ago. This is her first research interview post-v2; she requested time on the calendar specifically because, in her words, "something is off." First clear articulation of the controller-side v2 flip.

---

**[turn-1] R:** Solène, thanks for making the time. You mentioned in the intake that "something is off" since the v2 launch. Can you walk me through what you're seeing?

**[turn-2] P:** Yes. So — I want to be careful here because I like the new app. The submitters love it. Our AEs have been sending me messages about how good it is. That part is unambiguously good.

**[turn-3] R:** Okay.

**[turn-4] P:** But on my side of the workflow, the approval queue, things have gotten slower. Not faster. Slower. And I think I know why.

**[turn-5] R:** Tell me.

**[turn-6] P:** Before the launch, our managers approved on their laptops. They'd open Outlay in a browser tab, work through the queue, close the tab. It wasn't fast — they didn't love it — but they did it. Maybe once or twice a week. The queue stayed manageable.

**[turn-7] R:** And now?

**[turn-8] P:** Now they get a push notification on their phone. They look at it. They think "I'll get to it" and then they don't open the app. Or they open the app, swipe down to clear the notification, and forget. The notification feels like the action. It isn't.

> [Note: this is the core mechanic. The notification is doing the cognitive work that the actual approval used to do. Strong frame.]

**[turn-9] R:** How are you measuring this?

**[turn-10] P:** Average time from submission to approval. Pre-launch it was about 1.8 days. Last week it was 3.6. I pulled the numbers because I wanted to make sure I wasn't imagining it. I am not imagining it.

**[turn-11] R:** That's a meaningful delta.

**[turn-12] P:** It is. And it matters because we're a quarter-end-close company. If I have a hundred and twenty approvals sitting in queues on March 31st, my close slips. Last quarter we closed on the fifth business day. This quarter, if this trend continues, I'm looking at the seventh or eighth.

**[turn-13] R:** Have you talked to the managers?

**[turn-14] P:** I sent a Slack message to the leadership team last Friday. Three of them replied saying "oh — I have approvals?" Which is exactly the problem. They have the notification, they read it on their phone, the notification clears, and the cognitive load of "I have approvals to do" goes with it.

**[turn-15] R:** So the desktop friction was actually doing useful work for you.

**[turn-16] P:** Yes. Exactly. And this is — okay. Let me say this clearly. I'm not anti-mobile. I just need somebody to actually open the approval queue.

> [Note: This is the persona anchor quote. Verbatim. Pair with [[INT-003]] Carmen for the controller persona doc.]

**[turn-17] R:** That's a great line.

**[turn-18] P:** I mean it. The mobile app for submitters is the best thing that's happened to this product. I do not want it to go away. I want the manager side to actually exist with the same level of seriousness.

**[turn-19] R:** What would that look like?

**[turn-20] P:** A few things. Escalation when an approval has been sitting for forty-eight hours — re-notify louder, copy the manager's manager, something. A digest email on Monday morning that lists everything sitting in your queue with dollar amounts. Maybe a Slack integration where the approve button actually lives in Slack instead of bouncing me to the app. Anything that makes "I have approvals" feel as urgent as a sales-call reminder.

**[turn-21] R:** Some of that already exists, right? Email reminders?

**[turn-22] P:** There's a daily digest but it's not loud enough. It gets buried with the other twenty notifications they get every morning. I want the third reminder for an aging approval to feel different than the first.

**[turn-23] R:** Let me ask about the audit-log side. Has v2 changed anything there?

**[turn-24] P:** The audit log is fine. I have no complaints. I can still trace who approved what and when, including when it came through mobile. That part is solid. My concern is upstream — what gets into the queue and how fast it moves out.

**[turn-25] R:** Are there any other side effects of v2 you're noticing?

**[turn-26] P:** One small thing. Receipt quality is way up — the submitters are taking better pictures because the new app makes it easier — which means my AP team is doing less manual cleanup. So in absolute terms our finance team is doing less work on the receipt side. The trade is, we're doing more chasing on the approval side. Net-net, I think we're still ahead. But the time has shifted.

> [Note: useful nuance — Solène acknowledges the net-positive even while articulating the regression. Not a complaint, a diagnosis.]

**[turn-27] R:** If you could change one thing tomorrow, what would it be?

**[turn-28] P:** Force-rank push notifications by age and dollar amount, and make the oldest one un-dismissable. Sounds aggressive. I want aggressive. The current notifications are too polite.

**[turn-29] R:** Last question — anything else I should be hearing?

**[turn-30] P:** Just — please don't roll back the mobile changes. I know what I just said could be read as "the new app is bad." It is not bad. It is the best thing in the product. The problem is that the rest of the product has not caught up to it. Fix the rest, don't break what works.

**[turn-31] R:** That's a clean diagnosis. Thank you, Solène.

---

**Researcher post-notes (Maya, 2026-02-04):** This is the anchor case for the v2 controller-side flip. Solène is the first controller to articulate the mechanism cleanly: managers used to approve at desks, now they receive push notifications and treat the notification as the action. The 1.8 → 3.6 days metric in [turn-10] is concrete and quotable. The persona anchor line in [turn-16] — "I'm not anti-mobile. I just need somebody to actually open the approval queue." — should be lifted into the controller persona doc as a second anchor alongside Carmen's. Three product asks: escalation on aging approvals, louder digest for repeat-offenders, Slack-native approve button. Pair this interview with [[INT-030]] and [[INT-037]] for the post-launch controller cluster.
