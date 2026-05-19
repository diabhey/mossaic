---
id: INT-042
type: interview
date: 2026-04-09
study: Enterprise-Deep-Dive-2026-Q2
persona: ea
segment: enterprise
company: Northwind Logistics
company_size: 1200
vertical: logistics
interviewer: Jordan Park
prior_tool: concur
participant_name: Theron Maxwell
participant_role: EA to the President
tags: [approval-delays, mobile-ux]
---

# INT-042 — Theron Maxwell, EA to the President @ Northwind Logistics

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-09
**Interviewer:** Jordan Park
**Duration:** 29 min
**Context:** Theron supports the President of Northwind Logistics. He does the President's expensing on his behalf. Recruited as part of the enterprise EA cohort for Wave 4. Northwind is currently a watch-listed account.

---

**[turn-1] R:** Theron, thanks for jumping on. Quick intro — how do you use Outlay day to day?

**[turn-2] P:** I do all of it. My President doesn't touch the app. He swipes the card — well, he taps it, it's on his phone wallet — and then I get the transactions in my queue and I reconcile, code, attach receipts, submit. Everything. He has never logged in. Not once.

**[turn-3] R:** Never?

**[turn-4] P:** Never. I set up his account, I have his login in the password manager, and I am the user. He thinks of expenses the way most people think of laundry — somebody else is doing it.

> [Note: EA blind spot v4 — President of a 1,200-person company, zero direct interaction with the tool. Same pattern as INT-007, INT-018, INT-033, and (likely) INT-053.]

**[turn-5] R:** How do you get the receipts?

**[turn-6] P:** Hotel folios get emailed to me — I have him cc'd by default on everything. Dinners, he texts me a photo. Ubers, I pull from his Uber for Business account. Coffee and small stuff, I usually don't bother chasing receipts under twenty-five dollars because nothing requires one at that level. The annoying ones are the airport stuff — magazines, snacks, those little currency-conversion-feeling charges. He doesn't keep those.

**[turn-7] R:** What do you do when there's no receipt?

**[turn-8] P:** I write a memo explaining what it was and submit it. Our policy allows missing receipts under fifty bucks with a memo. Above that, I'm chasing him on Slack. "Boss, what was the ninety-two dollars at this place I've never heard of?" Sometimes I get an answer in a day, sometimes I don't.

**[turn-9] R:** Walk me through what happens after you submit.

**[turn-10] P:** This is where it gets — interesting. His expenses go to the CFO for approval because of his title. The CFO is approving on mobile, mostly. And lately the turnaround has been slow. There are expenses I submitted in early March that just cleared last week.

**[turn-11] R:** Is that new?

**[turn-12] P:** It's gotten worse since January, I'd say. Used to be a few days. Now it's two, three weeks sometimes. I've stopped trying to predict when something will clear.

> [Note: corroborates Beatrix's approval-lag complaint from INT-041 — same company, different vantage. The CFO (Pravin) is one of the lagging approvers on his own queue.]

**[turn-13] R:** Does that affect anything material for you?

**[turn-14] P:** Mostly it affects the President's monthly statement. He gets a personal-finance roll-up I prepare for him at the end of each month showing personal versus corporate spend on the card. If half the corporate side hasn't cleared, the roll-up is wrong. I have to caveat it. That's a small thing but it bugs me.

**[turn-15] R:** Let's switch to mobile. You said the President has never opened the app. What about you?

**[turn-16] P:** I'm desktop for ninety-five percent of it. Mobile when I'm not at my desk and something urgent comes in. The mobile redesign in January — I noticed. It's nicer. The camera is faster, the forms aren't as fiddly. I do appreciate it.

**[turn-17] R:** Any pain points?

**[turn-18] P:** Not really. My pain points are organizational, not app-related. The app is fine. The bigger issue is the approval delay I mentioned, and — okay, I'll mention this because you'll probably hear it elsewhere — the executive team has been talking about whether we're on the right platform.

**[turn-19] R:** Can you say more?

**[turn-20] P:** I shouldn't get into specifics. What I can tell you is, I've been on calls where senior people have asked the question — "what other options are out there" — out loud, more than once in the last six weeks. It's not me saying it, I don't have a vote on this stuff. But it's the kind of question that doesn't get asked unless someone is unhappy.

> [Note: EA confirms executive-level platform discussion at Northwind. Triangulates with Beatrix (INT-041) controller-level signal and (forthcoming) Pravin (INT-051) CFO confirmation.]

**[turn-21] R:** Got it. I appreciate the candor. What would you tell us to fix from your seat?

**[turn-22] P:** Honestly, the approval thing. Make it so the CFO can approve a stack of things from his phone without thinking. Right now I think the experience of going through the queue on mobile isn't great for him — he says it's "fine" but he doesn't do it, so I infer.

**[turn-23] R:** Has the CFO told you why he doesn't open the queue?

**[turn-24] P:** He says he keeps meaning to. Which I think is a way of saying he doesn't want to.

**[turn-25] R:** [laughs] That's honest. Anything else you'd want?

**[turn-26] P:** A delegated-approver feature. There are days when the CFO is in board meetings all day and I just want to clear the President's expenses without waiting. I have all the context. I'm the one who built the submission. Let me push it through with a paper trail showing I did it on his behalf. Right now that's not really how it works.

**[turn-27] R:** Last one. Anything you wish I'd asked?

**[turn-28] P:** Probably — and this isn't a complaint about your tool — most of the people you talk to who do expensing for an executive are basically pretending the executive is using the tool. The executive isn't. The EA is. So when you design for "the executive user" you're designing for me. Just know that.

**[turn-29] R:** Heard, and worth saying out loud. Thanks Theron.

---

**Researcher post-notes (Jordan, 2026-04-09):** Strong EA blind-spot data point ([turn-2], [turn-4], [turn-28]) — President of a 1,200-person logistics company has literally never logged in. Theron is the user; the persona we have for CFO/exec submitters does not match reality. Second major signal: corroborates Beatrix's approval-lag complaint at Northwind ([turn-10]–[turn-12]) and adds the executive-team-evaluating-alternatives signal in [turn-20] — measured, not gossipy, but unambiguous. This is the second of four Northwind touchpoints this wave. Two product asks: better approver-on-mobile queue UX, and a real delegated-approver mechanism with a clean audit trail.
