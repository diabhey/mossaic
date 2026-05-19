---
id: INT-004
type: interview
date: 2025-05-06
study: Discovery-2025-Q2
persona: ap
segment: mid-market
company: Heron Bay Hotels
company_size: 420
vertical: hospitality
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Devon Mbeki
participant_role: AP Specialist
tags: [policy-ambiguity, month-end-close, accounting-integration]
---

# INT-004 — Devon Mbeki, AP Specialist @ Heron Bay Hotels

**Study:** Discovery-2025-Q2
**Date:** 2025-05-06
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 36 min
**Context:** Heron Bay runs eleven boutique properties along the East Coast. Devon handles AP for the corporate office and reconciles spend across all properties. Migrated off Concur to Outlay about ten months ago. NetSuite shop.

---

**[turn-1] R:** Hi Devon, thanks for making the time. Walk me through what your week looks like.

**[turn-2] P:** Sure. My week is shaped by where we are in the close. The last week of the month and the first week of the next month are reconciliation. In between, I'm coding transactions, chasing memos, and dealing with whatever the property managers have done to their card receipts that month.

**[turn-3] R:** Property managers do their own expensing?

**[turn-4] P:** Each property GM has an Outlay card. They use it for incidentals — guest amenities, emergency repairs, the gardener who shows up without an invoice. So I'm coding transactions from eleven different humans, each with their own habits.

**[turn-5] R:** What does coding look like for you?

**[turn-6] P:** I open the transactions list, filter to last week, and go through each one. Most of them have a receipt and a memo. Some don't. The ones that don't — those are my afternoon.

**[turn-7] R:** How many is "some"?

**[turn-8] P:** Probably ten percent. So in a normal week I'm chasing maybe twenty memos out of two hundred transactions. Doesn't sound like much. It adds up to a real chunk of my Thursdays.

> [Note: "playing detective" mental model — same pattern Hattie Banks will likely describe. AP weariness is consistent across the segment.]

**[turn-9] R:** What does chasing a memo look like?

**[turn-10] P:** I ping the GM on Slack with the transaction. "Hey, what was this $87 at Home Depot on the 14th?" Sometimes they remember. Sometimes they say "I'll get back to you." Sometimes — most often — they say "must have been something for the garden." Which is not a memo, that's a guess.

**[turn-11] R:** Do you code based on a guess?

**[turn-12] P:** I code based on probability. If the merchant is Home Depot and the property is a beach resort, it's probably maintenance. If it's a Whole Foods, it's probably guest amenities. I'm making a judgment call. And then if the auditor asks, I have to be ready to explain the call.

**[turn-13] R:** How often does the auditor ask?

**[turn-14] P:** Once a year, but for a sample of maybe fifty transactions. So my coding has to be defensible every time, because I never know which fifty.

**[turn-15] R:** Tell me about policy. What's clear, what's gray?

**[turn-16] P:** Policy is mostly clear on paper. We have a thirty-page travel and expense doc. Nobody reads it. So in practice, policy is whatever the GM thought was reasonable that day. We have a rule that says guest amenities under a hundred dollars don't need pre-approval. Above a hundred, they should pre-approve with their regional manager. In practice — they don't. They buy the thing. It clears. I code it. Nobody escalates.

**[turn-17] R:** Does the system flag those?

**[turn-18] P:** It does. The transaction goes through with a flag and I see it in my queue. The flag tells me to verify the pre-approval. I almost never find one. So I make a note in the transaction memo — "no pre-approval on file" — and I let it ride. If somebody asks, I have the trail.

**[turn-19] R:** That sounds like a workaround that everyone's quietly tolerating.

**[turn-20] P:** [laughs] You said it. Yes. The policy is aspirational. The actual policy is what I'm willing to code through.

> [Note: huge — policy-as-stated vs. policy-as-practiced. Worth surfacing for the controller persona doc as well.]

**[turn-21] R:** Tell me about close. What does the last week of the month look like for you?

**[turn-22] P:** I'm working long days. Last week of April I had three twelve-hour days. The crunch is getting every Outlay transaction coded and synced to NetSuite by the second business day of the new month. If something doesn't sync, I'm troubleshooting it in real time while the controller is asking me where her numbers are.

**[turn-23] R:** Does the sync break often?

**[turn-24] P:** Maybe once a quarter it breaks in a way that costs me a day. More often it's small things — a transaction with a missing field, a category that doesn't map. Those I can fix in a few minutes each. But the volume is the volume.

**[turn-25] R:** Tell me about a recent close that was hard.

**[turn-26] P:** End of March was bad. We had a sync error on the property in Charleston — like sixty transactions stuck. I caught it on April 1st, spent half of April 2nd on the phone with support, got it cleared. Meanwhile the close was on, and I had nine other properties to keep moving. Not Outlay's finest hour. The support team was good, to their credit, but I shouldn't be finding sync failures by accident.

**[turn-27] R:** What would you want to happen there?

**[turn-28] P:** Alert me the day the sync fails, not the day I notice. Email me, Slack me, light up a bell in the app — I don't care. Just tell me. Right now I have to go look, and I only look once a week.

**[turn-29] R:** If you had a magic wand for one fix?

**[turn-30] P:** Make memos required for any transaction over fifty bucks. Just stop letting people submit without context. Half my Thursdays would come back.

**[turn-31] R:** Anything else you wish I'd asked?

**[turn-32] P:** The thing nobody asks about is what happens at the property level when a GM is on vacation and another GM is covering. The card sharing is — let's just say it's complicated. But that's a longer conversation.

**[turn-33] R:** [laughs] We'll come back to that. Thank you, Devon.

---

**Researcher post-notes (Maya, 2025-05-06):** Devon is articulate about the AP-as-detective workflow. The "policy is aspirational" framing in [turn-20] is sharp — worth pulling into the policy-ambiguity theme analysis. Sync-failure story in [turn-26] is the same shape as Carmen Okafor's in INT-003 — proactive sync-alert is becoming a clear ask. Two product asks: required memos above a threshold ([turn-30]) and proactive sync-failure alerts ([turn-28]). The "card sharing during GM coverage" thread in [turn-32] is worth a follow-up — likely a multi-property pattern.
