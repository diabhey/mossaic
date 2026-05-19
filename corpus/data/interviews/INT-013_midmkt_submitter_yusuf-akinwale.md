---
id: INT-013
type: interview
date: 2025-10-08
study: Mobile-Beta-2025-Q4
persona: submitter
segment: mid-market
company: Tidewater Software
company_size: 240
vertical: tech
interviewer: Jordan Park
prior_tool: ramp
participant_name: Yusuf Akinwale
participant_role: Senior Engineer
tags: [mobile-ux, receipt-capture, policy-ambiguity, approval-delays]
---

# INT-013 — Yusuf Akinwale, Senior Engineer @ Tidewater Software

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-10-08
**Interviewer:** Jordan Park
**Duration:** 31 min
**Context:** Yusuf is on the v2 mobile beta cohort. Recruited to share early impressions.

---

**[turn-1] R:** Thanks for jumping on, Yusuf. Just to set the scene — how often are you submitting expenses?

**[turn-2] P:** Probably three or four a week? I'm not a road warrior. It's mostly client lunches, the occasional conference. So I'm in the app enough to have opinions but not enough to be an expert.

**[turn-3] R:** Perfect, that's the cohort we want. You came over from Ramp, right?

**[turn-4] P:** Yeah. Tidewater switched, I think, end of last year. So I've used both.

**[turn-5] R:** Cool. We can come back to compare-and-contrast. Let's start with mobile — you're on the beta. What's the first thing you notice?

**[turn-6] P:** The receipt capture is better. Not great, but better. On Ramp it would just nail the total most of the time. On the old Outlay it would get the merchant right but the total wrong. Like, it would read the subtotal instead of the total. Or it would think the tip was the total.

**[turn-7] R:** And on the beta?

**[turn-8] P:** It's closer. I haven't seen a tip mistake yet. But yesterday it read a date wrong — said the receipt was from April when it was October.

> [Note: receipt-capture pain persists into v2 beta, just different failure modes. Worth flagging to product.]

**[turn-9] R:** What do you do when it gets it wrong?

**[turn-10] P:** I just key it in by hand. It's faster than fighting with it. But that defeats the whole point of taking a picture. Like — if I'm going to type the amount, why am I also taking a photo? Just let me type it.

**[turn-11] R:** That's interesting. Do you take the photo because Outlay requires it, or out of habit?

**[turn-12] P:** Required. Anything over $25 needs a receipt. So I take the picture, the system reads it, then I correct it. That's the loop.

**[turn-13] R:** What about non-capture things? Categories, memos, policy?

**[turn-14] P:** I don't think about categories. I just pick "Client Meals" for everything that's food. Sometimes the system asks me to add a memo if it flags as a policy thing. I write something. I'm not — look. Just let me get back to work. I'm not an accountant. I just bought a coffee.

> [Note: anchor-quality line for the Submitter persona.]

**[turn-15] R:** [laughs] Heard. What about Ramp — what do you miss from Ramp specifically?

**[turn-16] P:** The auto-categorization. Ramp would look at the merchant — like, "Starbucks" — and know it was a coffee, code it as Meals, done. I never had to pick a category. On Outlay I always have to pick. It's only a couple seconds but it adds up.

**[turn-17] R:** Anything else from Ramp?

**[turn-18] P:** The card itself is nicer. Ramp's is metal. That's silly but it's a thing.

**[turn-19] R:** [laughs] Fair. Let me ask about approvals. Do you ever know what's happening after you submit?

**[turn-20] P:** No. Submit goes into a void. Sometimes I get a notification a few days later that it cleared. Sometimes I don't get anything and then a week later I check and it's done.

**[turn-21] R:** Does that bother you?

**[turn-22] P:** Not really. I'd rather not think about it. The only time I care is when I've been waiting like three weeks and I start to wonder if I broke something. That happened in August.

**[turn-23] R:** What did you do?

**[turn-24] P:** I asked my manager in our 1:1. He'd never opened the approval. We laughed about it. He approved it on the spot, on his laptop, in like ten seconds. The whole thing was waiting on him not opening a tab.

**[turn-25] R:** That sounds like every approval story I hear.

**[turn-26] P:** [laughs] Yeah I get that. He's not a bad guy, he's just busy.

**[turn-27] R:** Okay last one. If we could ship one improvement in the next mobile release, what should it be?

**[turn-28] P:** Honestly? Make the photo step optional if the amount and merchant look obviously legit. Like, if I tap "submit" and the amount is $4.75 at Starbucks, just trust me. Save me the photo. That's the daydream.

**[turn-29] R:** That's a really clear ask. Thanks Yusuf.

---

**Researcher post-notes (Jordan, 2025-10-08):** Strong candidate for the Submitter persona anchor — [turn-14] is gold. Receipt capture still painful in v2 beta but different failure modes (dates instead of totals). Ramp comparison: auto-categorization is the consistent miss. Worth surfacing his "make the photo optional for low-stakes transactions" idea in [turn-28] — that's the kind of feature that would have huge satisfaction lift.
