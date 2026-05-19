---
id: INT-046
type: interview
date: 2026-04-22
study: Enterprise-Deep-Dive-2026-Q2
persona: submitter
segment: enterprise
company: Vanguard Healthcare Network
company_size: 2000
vertical: healthcare
interviewer: Jordan Park
prior_tool: concur
participant_name: Demetri Pappas
participant_role: Field Medical Liaison
tags: [receipt-capture, mobile-ux]
---

# INT-046 — Demetri Pappas, Field Medical Liaison @ Vanguard Healthcare Network

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-22
**Interviewer:** Jordan Park
**Duration:** 32 min
**Context:** Demetri is a field medical liaison for Vanguard, covering specialist physician relationships in the Pacific Northwest. He's on the road three to four days a week — clinic visits, conference attendance, occasional lunch meetings with referring physicians. Heavy submitter.

---

**[turn-1] R:** Demetri, thanks for the time. Quick scene-set — what's your week look like?

**[turn-2] P:** I'm in the field Monday through Thursday usually. Driving between physician practices, doing in-services, sometimes hosting a lunch for a referring group. Friday is admin from home — write-ups, expensing, calendar for next week.

**[turn-3] R:** How much expensing volume?

**[turn-4] P:** Probably twenty, twenty-five transactions a week. Lunches for groups, my own meals, gas — I have a fleet card for that, separate — parking, sometimes hotel if I'm covering a longer territory. Most of it goes through Outlay.

**[turn-5] R:** Talk to me about the mobile app. You've been using it post-redesign?

**[turn-6] P:** Yeah, I've been on the new one since — January? Whenever it shipped. I like it. I want to start there because I'm going to tell you a frustrating story in a minute and I don't want it to land wrong. The new app is genuinely better than the old one. I was complaining about the old one a year ago.

**[turn-7] R:** What's better about it?

**[turn-8] P:** Speed. The camera launches instantly. The receipt scan picks up the totals more often than not. I can do a stack of receipts in the car after a clinic visit in maybe three or four minutes. That used to be a Friday-night chore.

**[turn-9] R:** Tell me the frustrating story.

**[turn-10] P:** About a month ago I was at a small Italian place with two physicians from one of our partner practices. I picked up the check. Crumpled paper receipt, the kind they print on the old thermal printers. I took the photo at the table. It came up blank — the scan couldn't read anything. I tried again. I tried with better light. I tried holding it flatter. I uncrumpled it on the table. I tried six or seven times. Each time the form was empty.

**[turn-11] R:** What did you end up doing?

**[turn-12] P:** I gave up and paid out of pocket. It was sixty bucks. I couldn't get the receipt to scan no matter what I did.

> [Note: "Gave up" v3 — verbatim. Sixty bucks (NOT 42 from INT-006, NOT 28 from INT-029). This is the third instance of this near-duplicate quote across waves.]

**[turn-13] R:** That had to be annoying.

**[turn-14] P:** Yeah. The kicker is — I do not normally have this problem. Almost every other receipt I take a photo of works. This one was just — bad paper, bad lighting, who knows. But I'd been at the table for ninety minutes and I just wanted to leave. So I ate the sixty bucks. Won't kill me.

**[turn-15] R:** Did you try manual entry?

**[turn-16] P:** I could have. The thing is, the policy requires the receipt photo for anything over twenty-five dollars, and at sixty I needed one. The manual entry doesn't get me out of the receipt requirement, it just lets me type the amount. So I would have keyed it in and then been stuck on the receipt anyway. Faster to eat the cost.

> [Note: the policy-enforcement edge case is making the "gave up" outcome more likely — even when the user is willing to type. Worth surfacing for product.]

**[turn-17] R:** Got it. Setting that aside — anything else about the mobile flow you'd flag?

**[turn-18] P:** Honestly no. Group meals are a little fiddly — when I have to add attendees and pick which physician was at which lunch, that takes a minute. But that's a policy thing on our side, not the app.

**[turn-19] R:** What about approvals — do you ever know what happens after you submit?

**[turn-20] P:** Vaguely. I get an email when something clears. I don't pay attention to how long things take. My manager is good about it. If something's been sitting more than a week he usually pings me to ask if it's stuck on his end.

**[turn-21] R:** Has anything been stuck recently?

**[turn-22] P:** Not for me personally. I hear from a couple of the other liaisons that approvals are slower than they used to be. My manager is unusual in that he actually opens the app.

**[turn-23] R:** [laughs] We'll hold him up as a role model.

**[turn-24] P:** [laughs] Don't tell him I said it. He'll get insufferable.

**[turn-25] R:** What about policy? Do you generally know what you can and can't expense?

**[turn-26] P:** Generally yes. There are gray areas — like, gifts for physicians. The compliance lines around that are strict for healthcare and I check with my manager any time it's borderline. Outside of that, meals and parking and gas, those rules are clear.

**[turn-27] R:** What did you use before Outlay, if anything?

**[turn-28] P:** Concur. For years. The Outlay mobile experience — even the old one — was better than Concur. The new one is — different category. Concur on mobile felt like filing taxes. Outlay feels like a normal phone app.

**[turn-29] R:** That's high praise. Last one. If we shipped one improvement in the next mobile release, what should it be?

**[turn-30] P:** Make the receipt scanner more resilient to bad paper. The crumpled-thermal-receipt case is the one that breaks me. If I could rescue one of those out of twenty I'd be a happy customer.

**[turn-31] R:** Thanks Demetri.

---

**Researcher post-notes (Jordan, 2026-04-22):** Important data point. Demetri is overwhelmingly positive about v2 ([turn-6], [turn-8]) — fits the post-launch submitter sentiment we keep seeing. But the "gave up and paid out of pocket" story in [turn-12] is the third near-verbatim instance of this quote across the corpus (INT-006 Tomás Reyes, $42; INT-029 Wendell Okorie, $28; now Demetri at $60). This pattern persists into v2. The compounding factor in [turn-16] is interesting — even when the user would tolerate manual entry, the policy-enforced receipt requirement turns a scan failure into a "give up" outcome. Product opportunity: relax or alternative-path the receipt requirement when scan repeatedly fails. Pairs nicely with Demetri's only product ask in [turn-30] — resilience to bad-paper receipts.
