---
id: INT-041
type: interview
date: 2026-04-07
study: Enterprise-Deep-Dive-2026-Q2
persona: controller
segment: enterprise
company: Northwind Logistics
company_size: 1200
vertical: logistics
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Beatrix Cromwell
participant_role: Senior Controller
tags: [approval-delays, audit-log, accounting-integration]
---

# INT-041 — Beatrix Cromwell, Senior Controller @ Northwind Logistics

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-07
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 47 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Northwind is a 1,200-person logistics company. Beatrix is their senior controller and has been on Outlay since the migration off Concur eighteen months ago. She has been escalating multiple issues through her CSM since Q1.

---

**[turn-1] R:** Beatrix, thanks for making the time. I know your inbox is full this week.

**[turn-2] P:** It is, but this is the right conversation to have. I've been asking for someone from your side to sit down with me for a while. So — appreciate it.

**[turn-3] R:** Understood. Let's start with how things are running today. What does a normal week look like for you?

**[turn-4] P:** A normal week is — I'm in the close cadence ten days a month, in the audit prep cadence about five, and the rest of the time I'm putting out fires from the field. We have drivers, dispatch, regional ops managers, warehouse leads. About four hundred and fifty active cardholders. The volume is real.

**[turn-5] R:** And Outlay sits where in that?

**[turn-6] P:** Outlay is supposed to be the layer that makes the volume manageable. Lately it's been adding work, not removing it. I want to be honest with you about that.

**[turn-7] R:** Please. That's why we're here.

**[turn-8] P:** Two big things. The first is approvals. Since the mobile redesign in January, our approval cycle times have gotten longer, not shorter. Our regional managers used to approve at their laptops between meetings. Now they get the push notification, glance at it on their phone, and never open the laptop. So things sit. I have a stack of expense reports from the second week of March that are still waiting for approval as we speak.

> [Note: post-v2 approval lag complaint — enterprise version. Same pattern as Solène Marchetti (INT-028), Esperanza Aguilar (INT-030), Greta Hofmann (INT-037), but Beatrix is the most resourced controller we've heard articulate it.]

**[turn-9] R:** Are managers approving on mobile or just looking?

**[turn-10] P:** Looking. Or not even looking. The notification dings, they're driving, they're in a meeting, they swipe it away. The mobile app is great for the submitters — I hear that and I believe it — but for the approvers it's a half-step. They see the notification, they don't open the queue, they don't approve. And then I'm the one chasing.

**[turn-11] R:** Walk me through what chasing looks like at your scale.

**[turn-12] P:** Friday afternoon I run a stuck-in-queue report. Anything older than seven days, I email the manager. Anything older than fourteen, I escalate to their VP. Anything older than twenty-one — and there is plenty older than twenty-one right now — I cc the CFO. That's three weekly emails I shouldn't have to send.

**[turn-13] R:** What was the cadence before January?

**[turn-14] P:** I'd send the first email maybe once a month. I sent four last Friday alone.

**[turn-15] R:** That's a fourfold increase.

**[turn-16] P:** Easily. And that's just what's measurable. The harder part is what it does to my close. Approvals slipping rolls into coding slipping rolls into me doing journal entries on the eighth instead of the fifth. I can compensate but it shouldn't be my job to compensate for the tool getting in its own way.

**[turn-17] R:** You said two big things. What's the second?

**[turn-18] P:** The QuickBooks sync. We've had three sync incidents since January where transactions went into a holding state without a notification. Each one I caught at month-end because the bank didn't tie. Each one cost me at least a half-day to find and fix. The most recent one was last week — I'm still cleaning up that close.

> [Note: Three QB sync incidents in a quarter at one customer. This is the kind of pattern that should be on someone's radar. Also see CFO at the same account, INT-051 — confirming.]

**[turn-19] R:** Have these been support tickets?

**[turn-20] P:** Every one of them. The support team responds — eventually. The first one took four days for a real engineer to look at. The second took about two and a half. The most recent one, we're on day two and I haven't heard from anyone past the initial acknowledgment. I understand support is hard. But at the volume we represent, I'd expect — different.

**[turn-21] R:** Is this something you've raised with your CSM?

**[turn-22] P:** Multiple times. She's been a good partner. The problem is what she can do versus what I'm asking for. I'm asking for the product to be more reliable and for support to be faster. Those aren't things she can solve directly. So we have nice conversations and nothing changes.

**[turn-23] R:** Are these conversations happening at a higher level too, on your side?

**[turn-24] P:** They are. I'll just say — when senior leadership is asking the controller "is this still the right vendor for us," that's a conversation that's happening. Whether it goes anywhere is above my pay grade. But it's happening.

> [Note: Beatrix is signaling — professionally — that an evaluation is happening at the executive level. Connect to INT-051 (Pravin, CFO) for the explicit framing.]

**[turn-25] R:** I appreciate you being direct. Can we talk about audit log? You mentioned audit prep earlier.

**[turn-26] P:** Audit log is genuinely good. That's not the problem. The auditor pulled forty samples in February and we had clean provenance on every one — receipt, approval chain, who touched it, when. That's the bar and we're meeting it. If we leave, that's one of the things I'll miss.

**[turn-27] R:** Tell me more about the "if we leave" — what would the bar be for a replacement?

**[turn-28] P:** I'm not going to walk you through our procurement criteria, that's not appropriate. What I'll say is — the bar is approvals don't stall, the sync to QuickBooks is reliable enough that I'm not finding incidents at month-end, and when something does go wrong, support responds in hours, not days. Those are table stakes for us at our size.

**[turn-29] R:** Have any of these been improving?

**[turn-30] P:** The mobile redesign was real progress for submitters and I want to give credit for that. I haven't seen movement on the controller side of the workflow. And the sync reliability has gone the wrong way this quarter, not the right way. So my honest answer is — no, the things I care about have not improved.

**[turn-31] R:** That's a clear answer. What would change your mind in the next two quarters?

**[turn-32] P:** A real approval-acceleration feature on mobile — make it stupidly easy to clear a queue from the phone. Proactive alerts on sync failures, not silent holding states. And a named support escalation path for enterprise accounts that doesn't go through the standard queue. None of that is exotic.

**[turn-33] R:** Got it. Last one. Anything you wish I'd asked?

**[turn-34] P:** Maybe just — I'm not enjoying being the one who has to escalate. I want this to work. I've spent a year and a half making this tool fit our operation. I would prefer not to do that work twice. So when I tell you the approval lag and the sync incidents are hurting us, I'm not complaining for sport. I'm telling you what I'm seeing because I'd rather you fix it than have us go elsewhere.

**[turn-35] R:** That landed. Thank you, Beatrix. I'll make sure this is shared with the right people on our side.

---

**Researcher post-notes (Maya, 2026-04-07):** This is a hard interview to listen to. Beatrix is not bitter — she is precise, professional, and clearly exhausted. The factual content: post-v2 approval lag is materially worse for her ([turn-8], [turn-12], [turn-14] — fourfold increase in escalation emails); three QuickBooks sync incidents in a quarter ([turn-18]) with degrading support response times ([turn-20]); and an explicit signal in [turn-24] that senior leadership is questioning the vendor relationship. This is the controller voice of the Northwind churn risk. Pair with INT-051 (Pravin, CFO) when scheduled — he is expected to confirm the eval. Audit log praise in [turn-26] is genuine — the product fundamentals are not the problem. The problem is reliability and support velocity. Flag urgently for CS leadership.
