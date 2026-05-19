---
id: INT-007
type: interview
date: 2025-05-27
study: Discovery-2025-Q2
persona: ea
segment: enterprise
company: Pinnacle Capital Partners
company_size: 650
vertical: professional services
interviewer: Maya Rodriguez
prior_tool: ramp
participant_name: Jiyoung Han
participant_role: Executive Assistant to the Managing Partner
tags: [approval-delays, onboarding, mobile-ux]
---

# INT-007 — Jiyoung Han, EA to the Managing Partner @ Pinnacle Capital Partners

**Study:** Discovery-2025-Q2
**Date:** 2025-05-27
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 39 min
**Context:** Jiyoung supports the Managing Partner at Pinnacle Capital, a mid-sized PE firm. She's been at Pinnacle for six years and has managed her MP's expenses for the last four. Pinnacle moved from Ramp to Outlay about eight months ago.

---

**[turn-1] R:** Jiyoung, thanks for the time. Tell me a little about your role.

**[turn-2] P:** Sure. I'm the EA to our Managing Partner. I handle his calendar, his correspondence, his board prep, and his expenses. The expenses piece is — depending on the week — anywhere from a couple hours to most of a day.

**[turn-3] R:** Most of a day in a week?

**[turn-4] P:** When he comes back from a board offsite or an investor trip, yes. He'll come back with a stack of receipts and a vague memory of who he ate dinner with. I sit down on a Wednesday morning and go through it.

**[turn-5] R:** Wait — let me make sure I'm tracking. He hands you receipts? Physical receipts?

**[turn-6] P:** Sometimes physical, sometimes he forwards me emailed ones from his phone, sometimes he just tells me what he spent and I cross-reference his card statement. It varies. He's not — let me put it this way. He has never opened the Outlay app.

**[turn-7] R:** Never?

**[turn-8] P:** Never. I have his card credentials. I have his login. He's never even opened it. The app is on his phone — I made sure of that when we rolled out — but I would bet money he doesn't know it's there.

> [Note: GEM — EA blind spot v1. "He has never opened the Outlay app." "I have his card credentials." Need to make sure this surfaces clearly enough to contradict the CFO persona doc when we write it.]

**[turn-9] R:** So when his card swipes, where does the receipt-handling actually live?

**[turn-10] P:** With me. The transaction shows up in my Outlay queue because I'm a co-administrator on his card. I sit next to his office, so I just do it when he gets back from a meal. He says "Jiyoung, I just had lunch with so-and-so at Eleven Madison," and I go in and add the attendee and a memo, and it's done.

**[turn-11] R:** That sounds like a lot of context-switching for you.

**[turn-12] P:** It is. But it's faster than the alternative, which is him trying to do it himself, which would not happen.

**[turn-13] R:** Have you ever talked to him about doing his own?

**[turn-14] P:** I have, sort of. He's polite about it but the answer is always "you do it so much better." Which is — I mean, it's true, but also it's a deflection. He doesn't want to. So I do it.

**[turn-15] R:** How does this work when he's actually traveling? Does he submit anything in the moment?

**[turn-16] P:** No. He just swipes. The card has his name on it, the transactions show up in our shared queue. I see them. He texts me sometimes if it's something I need extra context on — "Jiyoung, the dinner tonight was with the CEO of [redacted]." That's the most I ever get from him in real time.

**[turn-17] R:** Tell me about approvals. Who approves your MP's expenses?

**[turn-18] P:** Technically the CFO does. Practically, the CFO has delegated to his controller. Practically-practically, the controller approves whatever I've coded because she knows I'm careful.

> [Note: Three layers of delegation. CFO → controller → "approves whatever Jiyoung coded." The CFO persona's "I have controls" mental model has very little to do with what actually happens here.]

**[turn-19] R:** Do you have any sense of whether the CFO knows that's how it works?

**[turn-20] P:** I don't think he thinks about it. He sees a clean dashboard, the numbers tie out, audits pass. From his point of view, the system works. He doesn't see the human chain that makes it work.

**[turn-21] R:** Tell me about onboarding. You said the move from Ramp was about eight months ago. How did that go for you specifically?

**[turn-22] P:** Painful at first. The biggest thing was — I had to get re-set-up as a co-administrator on the MP's card. That took about three weeks of back-and-forth with support because the permissions model was different from Ramp. On Ramp I had a delegate access flow that was very clean. On Outlay I had to be added as a separate user with admin rights, which felt heavier than it needed to be.

**[turn-23] R:** What did you miss most from Ramp?

**[turn-24] P:** The delegate flow. The ability to say "this card belongs to him, but I'm acting on his behalf, and the audit log knows that." On Outlay it just looks like I'm doing things on his card, which I am, but there's no separate concept of "she's the delegate." That feels like a gap.

**[turn-25] R:** Are there other things in the workflow that don't fit the EA pattern?

**[turn-26] P:** Notifications. When his card has a flagged transaction or needs a memo, the notification goes to him. He ignores it. I find out three days later when I check the queue. I want those to come to me. There is a way to forward them, supposedly, but I haven't gotten it to work.

**[turn-27] R:** That sounds frustrating.

**[turn-28] P:** It's a known cost of the job. I work around it. I check his queue every Monday morning. That's my system.

**[turn-29] R:** How many other EAs at Pinnacle are doing this same workflow for their executives?

**[turn-30] P:** All of them. There are six EAs supporting the partner group. Every one of us is running her partner's Outlay account on their behalf. None of those partners — to my knowledge — have ever opened the app.

> [Note: This is not a one-off. The EA-as-expense-manager pattern is the dominant pattern at the partner level at Pinnacle. Worth a dedicated EA cluster in this study.]

**[turn-31] R:** If you had a magic wand for one fix?

**[turn-32] P:** A proper delegate role. With its own notification routing, its own audit-trail tag — "this action was taken by the delegate" — and a way to set up the card so the partner doesn't see the noise at all.

**[turn-33] R:** Second wish?

**[turn-34] P:** A monthly summary email that goes to the partner — not to me — that says "here's what was expensed on your card last month, total X, top three categories." Just so he sees it. Right now he has zero visibility into his own spend. That should bother him more than it does.

**[turn-35] R:** Thank you, Jiyoung. This was really useful.

---

**Researcher post-notes (Maya, 2025-05-27):** Major finding. The EA-as-expense-manager workflow is invisible in our user analytics — every action looks like it's coming from the MP's account, but it's actually Jiyoung. The [turn-8] phrase "he has never opened the Outlay app" is exactly the contradiction the CFO persona doc is going to have to reckon with. The "all of them" answer in [turn-30] suggests this isn't an EA-of-Jiyoung quirk; it's the workflow at this segment. Two strong product asks: a real delegate role with its own notifications and audit-trail tag ([turn-32]), and a monthly summary email to the executive ([turn-34]). Recommend this becomes a recurring interview type — we'll want at least four more EAs across the study.
