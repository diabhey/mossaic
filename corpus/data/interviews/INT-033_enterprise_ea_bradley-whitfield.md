---
id: INT-033
type: interview
date: 2026-03-11
study: Post-Launch-2026-Q1
persona: ea
segment: enterprise
company: Cascade Defense Systems
company_size: 850
vertical: manufacturing
interviewer: Maya Rodriguez
prior_tool: none
participant_name: Bradley Whitfield
participant_role: EA to the CEO
tags: [approval-delays, mobile-ux]
---

# INT-033 — Bradley Whitfield, EA to the CEO @ Cascade Defense Systems

**Study:** Post-Launch-2026-Q1
**Date:** 2026-03-11
**Interviewer:** Maya Rodriguez
**Duration:** 35 min
**Context:** Bradley is executive assistant to the CEO at Cascade Defense Systems, an 850-person defense contractor. He manages the CEO's calendar, travel, communications, and — as is typical — does all the CEO's expensing on her behalf. Cascade rolled out Outlay company-wide in 2023. The CEO has never opened the Outlay app.

---

**[turn-1] R:** Bradley, thanks for the time. Can you start by telling me how the CEO's expensing works in practice?

**[turn-2] P:** Sure. The short version is: she swipes the card, I do everything else. She does not file an expense. She has not, to my knowledge, ever opened the Outlay app. She does not know what her card limits are. If you asked her what the policy was on, I don't know, alcohol with clients, she would not know. That's all me.

**[turn-3] R:** How long has it been like that?

**[turn-4] P:** Since the day she joined. Six years next month. I've done every receipt, every memo, every category on every card she's ever had — Outlay, the Concur thing she had before she came here, the personal-card-and-reimbursement system at the place before that. It is fully mine.

**[turn-5] R:** How does the receipt-handling actually work?

**[turn-6] P:** She forwards me the receipts. Sometimes by text — she'll snap a picture of a dinner receipt and text it to me. Sometimes the receipt gets emailed to her — Uber receipts, hotel folios, that kind of thing — and she forwards the email. Sometimes the front desk at a hotel hands her a folder and she gives it to me when she's back. And sometimes she just doesn't, and I have to chase it.

> [Note: EA blind spot pattern — entire executive submission flow is shadow workflow happening over text and email forwards, completely invisible to the actual Outlay app data. Echoes Jiyoung Han ([[INT-007]]), Camille Beauregard ([[INT-018]]).]

**[turn-7] R:** And then you put them into Outlay yourself?

**[turn-8] P:** Yes. I have access to her account. I log in as her — I know, security — and I file the expenses myself. I take her texted photos, save them to my desktop, upload them through the app. I categorize them, write the memos, hit submit. I get her approval flags resolved with finance. The whole thing.

**[turn-9] R:** Has anything about that workflow changed since the v2 mobile launch in January?

**[turn-10] P:** For me personally, it has changed a lot. For her, nothing has changed because she doesn't use the app. But I started using the new mobile app on my own phone — I have it installed under my account for my own expenses, and I sort of unofficially use it for her stuff too. And it is so much better. I can take her texted-to-me receipt photo and re-shoot it through the new app and the capture actually works. Used to be, I'd open the receipt photo on my screen and shoot it with my phone camera and the scan would fail to parse the amount. New app handles it.

**[turn-11] R:** So the v2 win is yours, not hers.

**[turn-12] P:** Correct. She does not know an app launch happened in January. She will never know. From her perspective, expenses are a thing that just gets handled. The whole spectrum of "is the mobile app good" is a question that does not exist in her world. It is entirely my problem.

> [Note: this is the clearest articulation of the EA blind spot we've had — the CEO is *categorically absent* from the user research surface area, and the EA is silently absorbing the entire usability spectrum on her behalf.]

**[turn-13] R:** Let me ask about approvals from the other side. Does the CEO ever approve things?

**[turn-14] P:** She is technically the final approver on anything over fifty thousand. In practice, when something hits that threshold, I get the notification on my phone — because she has me set as a delegate — and I walk into her office or text her "I need a yes on this thing, here's what it is, here's the context." She says yes or no. I go back and approve it under her login.

**[turn-15] R:** Has the approval-lag thing that controllers are talking about — managers not opening the app since v2 — shown up for her approvals?

**[turn-16] P:** Not really, because I'm the buffer. If our controller is waiting on a fifty-thousand approval from the CEO, our controller is actually waiting on me, not on her. I handle it within a day usually. So the approval lag for executive approvals doesn't show up because the EA layer absorbs it.

> [Note: counterintuitive — the EA layer actually *masks* the approval-lag problem for the executive tier. Solène and Esperanza's complaints are mid-tier-manager problems, not C-suite problems, because executives have EAs and mid-tier managers don't.]

**[turn-17] R:** That's a really interesting nuance.

**[turn-18] P:** It is, and it goes the other direction too. If the new mobile app has made managers ignore approvals — which I am hearing from our controller — the executives are not the right population to look at for that signal. Look at the VP and director layer. That's where you've got people who used to approve on laptops and now have a phone notification they're going to swipe away.

**[turn-19] R:** Tell me how you use the new mobile app for your own stuff.

**[turn-20] P:** I love it. I get a Lyft, I scan the receipt at the next red light, I'm done before I get to the office. I had to do my own expenses on the old app and it was a thing I'd batch on Friday afternoons because it was so annoying. Now I do them as I go. The actual time my own expensing takes has dropped maybe seventy percent.

**[turn-21] R:** Have you ever felt the urge to get the CEO using it directly?

**[turn-22] P:** [laughs] No. That is not how that role works. She has thirty-seven things on her plate, and "open an expense app" is not making it onto the list. It also wouldn't be a good use of her time even if she wanted to. My job is to remove these things from her plate. So me using the app, even if it's technically her card, is the correct outcome.

**[turn-23] R:** Has the new app changed anything about how Cascade should think about her workflow?

**[turn-24] P:** I think the only thing it would change is — if there were a real EA-delegate mode, where I could log in as me but file under her account, with proper audit trail, that would clean up the "I log in as her" thing which makes our IT team nervous. They've asked about it. They keep asking. I'd love that to exist.

> [Note: clear product opportunity — formal EA delegate access. Surfaced multiple times across EA interviews; product hasn't built it.]

**[turn-25] R:** Has the IT team raised it with Outlay?

**[turn-26] P:** Our CSM knows. I think it's on a list. It's been on the list for a while.

**[turn-27] R:** What else would you change?

**[turn-28] P:** A proper "for whom" picker when I'm filing — so I can hit a button and toggle between filing for me and filing for her, without logging out and back in. That's the daily friction. Otherwise the app is great.

**[turn-29] R:** Last one — anything I haven't asked?

**[turn-30] P:** Just — when product looks at usage data on the CEO's account, they should know that's me. I'm the user. Treat the EA as the user behind every C-suite seat. That's the model that matches reality.

**[turn-31] R:** That's a great note. Thank you, Bradley.

---

**Researcher post-notes (Maya, 2026-03-11):** EA blind spot v3, with a useful new twist — Bradley articulates that the EA layer also *masks* the post-v2 controller-side approval-lag problem at the executive tier, because EAs are absorbing the cognitive load that mid-tier managers don't have anyone to absorb for them. The approval-lag complaint is therefore a mid-tier-manager phenomenon, not a C-suite one. Strong product asks: formal EA delegate mode (echoed by Jiyoung in [[INT-007]] and Camille in [[INT-018]]), per-account "for whom" toggle in mobile. Note Bradley is the actual mobile-v2 user behind the CEO's seat — his praise in [turn-20] is consistent with other submitter praise this wave. Tag for the v2 praise cluster alongside Renata ([[INT-026]]), Marcus ([[INT-027]]), and Liyana ([[INT-032]]).
