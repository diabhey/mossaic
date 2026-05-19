---
id: INT-049
type: interview
date: 2026-05-05
study: Enterprise-Deep-Dive-2026-Q2
persona: submitter
segment: enterprise
company: Atlas Federated Insurance
company_size: 1500
vertical: financial
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Xiomara Esquivel
participant_role: Claims Adjuster
tags: [mobile-ux]
---

# INT-049 — Xiomara Esquivel, Claims Adjuster @ Atlas Federated Insurance

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-05-05
**Interviewer:** Maya Rodriguez
**Duration:** 28 min
**Context:** Xiomara is a field claims adjuster for Atlas Federated, covering property and casualty claims in the Mountain West region. Works from a company iPad for site investigations. Submits expenses on both iPad and phone.

---

**[turn-1] R:** Xiomara, thanks for the time. Quick scene-set — what's your work look like?

**[turn-2] P:** I'm on the road most of the week, going to property claim sites. Storm damage, fires, the occasional commercial loss. I document the scene, interview claimants, take photos, write up an estimate. My iPad is basically my office.

**[turn-3] R:** Talk to me about expensing.

**[turn-4] P:** Pretty light volume. Gas — that's on a fleet card, separate. Meals when I'm out a long day. Sometimes a hotel if I'm covering an out-of-town claim. Maybe ten transactions a week on the Outlay card. Nothing wild.

**[turn-5] R:** How are you submitting?

**[turn-6] P:** Mostly on my phone. I keep the receipts in my jacket pocket and I do them in the car between sites or at the end of the day. Sometimes I'll do a batch on the iPad if I'm at a coffee shop with the iPad out anyway.

**[turn-7] R:** What do you think of the mobile experience?

**[turn-8] P:** It's a lot better than it used to be. The new app, the one from January — the photo step is faster. The form fills itself in mostly correctly. I do the whole transaction in like twenty seconds for a normal lunch receipt. That's been a real time-saver.

**[turn-9] R:** Any pain points?

**[turn-10] P:** On the phone, no, not really. The one thing — and this isn't a big deal — but on the iPad, when I'm scrolling in the transaction detail view, the popup closes on me. I'll open a transaction to look at it, start scrolling to see the bottom of the form, and the modal just snaps shut. So I have to reopen it. Twice usually.

> [Note: iPad modal-closes-on-scroll bug — fourth instance of this pattern (INT-014 Priya, INT-022 Bo, INT-038 Idris). NOT in the current affinity map. Xiomara is casual about it — describes it as an annoyance, not a blocker.]

**[turn-11] R:** How often does that happen?

**[turn-12] P:** Most times I open a transaction on the iPad. So — every iPad session. I've kind of learned to not scroll, just glance at the top of the form, and if I need to see more I go to the phone instead. It's not — I'm not blocked on anything because of it. It's just a thing.

**[turn-13] R:** Got it. Have you mentioned it to anyone?

**[turn-14] P:** No. It's the kind of thing I'd report if there were a "report a bug" button right there but I've never bothered to open a ticket about it. Doesn't rise to that level for me.

**[turn-15] R:** That's helpful to know. Anything else on mobile?

**[turn-16] P:** Receipt scan sometimes misses the total when the receipt is faded — like the old gas-station printouts. But that's getting better. I'd say in the last few months I almost never have to retype it.

**[turn-17] R:** What about approvals — do you ever know what happens after you submit?

**[turn-18] P:** Not really. I get a notification when it clears. Honestly I'd rather not think about it. The only time I notice is if it's been a while and I'm wondering if something's stuck. That happened in March — I had a hotel I'd submitted three weeks earlier and it still hadn't cleared. I asked my manager and he said, oh yeah, my queue is backed up, let me get to it. He cleared it that afternoon.

**[turn-19] R:** Backed-up queues are something we're hearing about.

**[turn-20] P:** Yeah, my impression is the managers don't open the app very often. Which is fine, that's their thing.

**[turn-21] R:** Tell me about policy. Do you know what you can and can't expense?

**[turn-22] P:** Generally yes. Meals up to a certain amount, hotels in our preferred chains, ground transport — those rules are clear. Where I check is the unusual stuff. Like, if I had to buy a tarp at Home Depot to cover damaged property as part of a site investigation, do I expense that or does the claim cover it? I usually ask my manager.

**[turn-23] R:** What did you use before Outlay?

**[turn-24] P:** Concur. The old Concur app was — I won't get into it. The Outlay app is better. I should not say worse about Concur on the record but it is true.

**[turn-25] R:** [laughs] Off the record. What's the one thing you'd change in the next mobile release?

**[turn-26] P:** Probably fix the iPad popup thing. Even though it doesn't block me, it would be nice to be able to scroll without losing my place. Other than that — honestly, the app is fine. I'm a happy user.

**[turn-27] R:** That's a great place to land. Thank you, Xiomara.

---

**Researcher post-notes (Maya, 2026-05-05):** Xiomara is a positive v2 submitter ([turn-8]) — fits the post-launch pattern cleanly. Most important data point: she describes the iPad-modal-closes-on-scroll bug casually in [turn-10]–[turn-12] — this is the fourth instance of this exact bug (previously INT-014 Priya, INT-022 Bo, INT-038 Idris). Important: she's casual about it ("just a thing"), has not reported it, has just adapted. That's exactly how QA-meaningful bugs get lost in the field. Worth surfacing to product. Background lag mention in [turn-18] adds another submitter-side data point on the approver problem — same shape, different vantage.
