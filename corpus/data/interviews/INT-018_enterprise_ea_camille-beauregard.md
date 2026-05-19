---
id: INT-018
type: interview
date: 2025-11-12
study: Mobile-Beta-2025-Q4
persona: ea
segment: enterprise
company: Atlas Federated Insurance
company_size: 1500
vertical: financial services
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Camille Beauregard
participant_role: Executive Assistant to the COO
tags: [approval-delays, mobile-ux]
---

# INT-018 — Camille Beauregard, EA to the COO @ Atlas Federated Insurance

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-11-12
**Interviewer:** Maya Rodriguez
**Duration:** 35 min
**Context:** Camille is the executive assistant to the COO at Atlas Federated, a 1,500-person insurance carrier. She manages the COO's calendar, travel, and — relevant to us — his corporate card. She's been at Atlas for nine years and with this COO for four.

---

**[turn-1] R:** Camille, thank you for the time. Could you start by telling me what your day looks like?

**[turn-2] P:** Of course. My day is whatever the COO needs it to be. Calendar in the morning, travel coordination through the day, anything that needs to happen with vendors or expenses I handle in the afternoon. He's in meetings basically nine to seven. The expense work is mine.

**[turn-3] R:** When you say the expense work is yours — how does that actually work?

**[turn-4] P:** I have his login. He doesn't open the app. He's never opened the app, as far as I know. I have the Outlay credentials in my password manager. When his card is used — he uses it for client dinners, occasionally a Lyft, business meals during travel — I get the alert, I match it to whatever he was doing that day, I attach the receipt, I submit it.

> [Note: EA blind spot. Confirms the pattern. The executive does not interact with the product. The EA is the de facto user account.]

**[turn-5] R:** How do you get the receipts?

**[turn-6] P:** It varies. Sometimes he texts me a photo of the receipt before he leaves dinner. Sometimes he hands me a stack on Monday morning. Sometimes the restaurant emails him a receipt and he forwards it to me. Sometimes — honestly — there's no receipt and I have to email the restaurant.

**[turn-7] R:** That sounds like a lot.

**[turn-8] P:** It's the job. The COO is not going to be the one filing receipts. Nobody at his level files their own receipts. That's what I'm here for.

**[turn-9] R:** Tell me about the experience of using the desktop app with his account.

**[turn-10] P:** It's fine. I'm in there enough to know my way around. The approval delays are the worst part. He's an approver for the entire operations org — so a hundred-something people. Approvals pile up in his queue because he doesn't open the app. I can't approve them on his behalf because that's against our policy. So I send him a list once a week, he says "approve all of those," and I email his manager-of-managers asking them to approve.

**[turn-11] R:** Wait — you can't act as an approver?

**[turn-12] P:** Not formally. Atlas's policy says approvals have to be the named approver. So when he's bottlenecking, the workaround is to escalate up or reassign. Which is a friction.

**[turn-13] R:** Has anyone considered making you a delegated approver?

**[turn-14] P:** I've raised it. The compliance team is squeamish about it because of segregation-of-duties. So we live with the workaround. I'd love a "delegate approval to [name] when away from desk" feature that compliance could sign off on with the audit trail intact.

> [Note: Strong product ask — delegated approvals with audit-grade tracking. Multiple EAs would benefit.]

**[turn-15] R:** Tell me about the mobile beta. Are you using it?

**[turn-16] P:** I downloaded it onto my phone, yes. I'm using it under his login. So technically the COO has the beta installed, but it's on my phone in my hand.

**[turn-17] R:** How's it been?

**[turn-18] P:** The receipt capture is better. I'm submitting probably eight to ten of his expenses a week and the photo-then-edit cycle is faster than it was. The new version is — it's noticeably cleaner. Less waiting on the camera to load. That's a meaningful win for me because I'm doing this between his meetings.

**[turn-19] R:** Anything frustrating?

**[turn-20] P:** Two things. One — the approval view on mobile is still pretty bare. I can see his queue, but the detail on each item is just the merchant and the amount. I need the memo, the submitter, the category. I end up going to desktop for anything I actually want to evaluate. Two — the login is finicky. Because I'm signing in as him on my device, sometimes the session times out and I have to re-authenticate. Which I get, security, fine, but it's friction.

**[turn-21] R:** Tell me about a time the approval bottleneck became a real problem.

**[turn-22] P:** Last quarter close. We had about thirty items sitting in his queue going into the last week of the month. The controller emailed me asking if we could clear them. I had to grab the COO between two meetings on the same day, walk him through the list verbally, and then go back to my desk and reassign each one to his deputy. Took me almost two hours. The actual decision was thirty seconds. The administrative work around getting the decision was everything else.

**[turn-23] R:** That's a vivid picture. Does this happen often?

**[turn-24] P:** Every quarter. Without fail. The pattern is the same every time.

**[turn-25] R:** Have you raised it with the COO directly?

**[turn-26] P:** I've shown him the queue twice. Both times he looked at it for a minute and said "just handle it." Which is functionally what we do.

**[turn-27] R:** What about expense-submission policy — does he know what the rules are?

**[turn-28] P:** No, I do. He doesn't think about it. If he hands me a receipt for a four-hundred-dollar dinner with a client, I know what the documentation requirement is, I write the memo on his behalf using context from his calendar, I attach it. He never sees the form.

**[turn-29] R:** That is a fascinating gap. The persona we have of "the executive" is almost entirely you.

**[turn-30] P:** [laughs] I've been telling people that for nine years.

**[turn-31] R:** If you could change one thing about Outlay in the next quarter, what would it be?

**[turn-32] P:** A formal delegated-approver role. With a clean audit trail. Compliance can name the rules, you build the structure. That alone would change my month-end.

**[turn-33] R:** Last question — is there anything you wish I'd asked?

**[turn-34] P:** Just that — the people who design this tool should know that the named user on the account is not always the person using the account. That's true for almost every executive in this company. Build for that.

**[turn-35] R:** That's a powerful point. Thank you, Camille.

---

**Researcher post-notes (Maya, 2025-11-12):** Camille is a textbook EA blind-spot confirmation. The COO has never opened the app; Camille uses his credentials and is the de facto power user for his account. This contradicts how the CFO persona is currently framed — worth noting in the persona doc that "executive submitter" is often the EA. Two strong product asks: (1) formal delegated-approver capability with audit-grade tracking ([turn-14] / [turn-32]) — this would solve a real, recurring quarterly problem, and (2) richer approval detail on mobile ([turn-20]) so EAs aren't bouncing to desktop. Camille's closing line in [turn-34] should be a quote in any future EA-related write-up.
