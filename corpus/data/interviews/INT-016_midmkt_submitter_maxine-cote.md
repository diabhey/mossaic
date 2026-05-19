---
id: INT-016
type: interview
date: 2025-10-29
study: Mobile-Beta-2025-Q4
persona: submitter
segment: mid-market
company: Foxglove Marketing
company_size: 110
vertical: marketing
interviewer: Maya Rodriguez
prior_tool: none
participant_name: Maxine Côté
participant_role: Senior Designer
tags: [mobile-ux, receipt-capture]
---

# INT-016 — Maxine Côté, Senior Designer @ Foxglove Marketing

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-10-29
**Interviewer:** Maya Rodriguez
**Duration:** 33 min
**Context:** Maxine is a senior designer at Foxglove, a 110-person creative agency. She's on the mobile v2 beta. Foxglove had no previous expense tool before Outlay; everything used to flow through a shared spreadsheet and her manager's credit card.

---

**[turn-1] R:** Maxine, thanks for joining. Could you start by telling me what you actually expense in a normal month?

**[turn-2] P:** Client lunches, mostly. We host clients in the office a lot — catering, coffee runs, sometimes drinks after a presentation. Plus design software subscriptions if I'm trying something new. And every once in a while a print proof run, where I'm at the printer paying for sample boards.

**[turn-3] R:** How often are you opening the app?

**[turn-4] P:** Maybe two or three times a week? It depends on the project. If we're in a pitch sprint I'm in there a lot. If we're heads-down on production I might not open it for ten days.

**[turn-5] R:** You're on the beta. Tell me about the first time you used it.

**[turn-6] P:** First time was — it was a catering order. Like a hundred and eighty bucks of sandwiches. I opened the app at my desk, snapped the receipt, and it filled in the form. Or it tried to. The amount was wrong.

**[turn-7] R:** Wrong how?

**[turn-8] P:** The scan got the amount wrong. The receipt total was a hundred and eighty-two and change, and the form said twenty-six dollars. Which is — I think it grabbed one of the line items? Like, a sandwich was twenty-six dollars and it thought that was the total. I had to delete the number and type the real one.

> [Note: Receipt-capture misread of an itemized total. New failure mode on the beta — picking a line item instead of the total. Worth flagging to product.]

**[turn-9] R:** Has that happened more than once?

**[turn-10] P:** Yeah. Maybe three or four times now. It's not every receipt — the simple ones, like a coffee receipt, it nails. But anything with a lot of line items, it seems to get confused.

**[turn-11] R:** Walk me through what you do when it's wrong.

**[turn-12] P:** I just type over it. Which works, but the whole appeal of taking the photo was that I wouldn't have to type. So when I'm typing anyway I'm a little — why did I bother with the picture? Just to satisfy the requirement.

**[turn-13] R:** Tell me about a time you almost gave up on a submission.

**[turn-14] P:** Last week. I was at a client dinner — five people, fancy place, the bill came on one of those leather folders with a long itemized receipt. I tried to take the photo at the table but the lighting was terrible and the photo was blurry. I tried three times. The app couldn't read it. So I gave up at the table, took a clean photo in the Uber on the way home, and finished it the next morning.

**[turn-15] R:** Did anything go wrong with that delayed submission?

**[turn-16] P:** No, it went through fine. It just felt — like, the whole pitch is "do this in the moment." When I can't do it in the moment, the moment is over.

**[turn-17] R:** That's a really good way to put it. Let me ask about categories and policy.

**[turn-18] P:** Categories I don't think about. There's a dropdown, I pick "Client Meals" most of the time. Policy — I honestly don't know what our policy is. I just submit things and assume someone will tell me if I'm wrong.

**[turn-19] R:** Has anyone told you you're wrong?

**[turn-20] P:** Once. I expensed an Uber that was two miles from my apartment to a coffee shop where I was meeting a client. My manager kicked it back and said the policy was Uber only for client travel after 8pm or to-and-from the airport. I didn't know that. Now I know.

**[turn-21] R:** Did you learn it through the app or through the kick-back?

**[turn-22] P:** The kick-back. The app didn't say anything when I submitted.

**[turn-23] R:** Do you ever look at policy proactively?

**[turn-24] P:** [laughs] No. I learn by getting yelled at. Which is fine, that's how I've always done it.

**[turn-25] R:** Fair enough. What about approvals — do you know what happens after you submit?

**[turn-26] P:** It just disappears. I don't get notifications. Sometimes I'll log in two weeks later and see something is still pending and I'm like, oh. I never know if I should chase or not.

**[turn-27] R:** Have you chased?

**[turn-28] P:** Once. I asked my manager and she'd just missed the email. She approved it that day. So the system isn't really broken, it's just — she didn't know either.

**[turn-29] R:** If we could fix one thing in the next mobile release, what would you want?

**[turn-30] P:** Make the scan work on the messy receipts. The simple ones are fine. I want the long itemized ones, the ones with bad lighting, the ones in the leather folder at the restaurant. Those are the ones I actually need help with.

**[turn-31] R:** That's clear. Anything else you wish I'd asked?

**[turn-32] P:** Just — when the scan is wrong, can you tell me it's wrong before I submit? Like, flag it. "Hey, this looks off, want to double-check?" Right now it confidently shows me the wrong number and I have to catch it. If you're not sure, say you're not sure.

> [Note: Strong product ask — confidence indicator on uncertain scans. Builds trust by admitting uncertainty.]

**[turn-33] R:** Really good. Thank you, Maxine.

---

**Researcher post-notes (Maya, 2025-10-29):** Maxine is the kind of casual-user submitter we don't hear from as often — not a road warrior, but someone who handles client-facing expenses in fits and starts. Two strong product signals: (1) the scan picking a line-item amount instead of the total on itemized receipts ([turn-8]) — this seems like a v2 beta regression worth flagging, and (2) a confidence indicator on uncertain scans ([turn-32]) — a small UX move that would build a lot of trust. Note also the in-the-moment failure pattern in [turn-14]: when the moment passes, the "submit at the table" pitch loses its meaning.
