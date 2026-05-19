---
id: INT-014
type: interview
date: 2025-10-15
study: Mobile-Beta-2025-Q4
persona: ap
segment: enterprise
company: Vanguard Healthcare Network
company_size: 2000
vertical: healthcare
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Priya Ramachandran
participant_role: AP Specialist
tags: [policy-ambiguity, accounting-integration]
---

# INT-014 — Priya Ramachandran, AP Specialist @ Vanguard Healthcare Network

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-10-15
**Interviewer:** Maya Rodriguez
**Duration:** 44 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Priya sits on the AP team at Vanguard, a 2,000-employee health network. She does not use the mobile beta herself but was recruited because she sees every transaction the submitters push through. Coming from a long Concur background.

---

**[turn-1] R:** Priya, thank you for making the time. Could you walk me through what a normal day looks like for you?

**[turn-2] P:** Sure. I'm in NetSuite by seven-thirty. The first thing I do is pull the Outlay sync report from the day before and see what landed cleanly and what didn't. Then I work the exception queue — anything that didn't auto-code, anything where the receipt and the transaction don't match, anything that the policy engine flagged. By lunch I'm usually into bulk-coding the easy stuff. Afternoons are reconciliations and chasing memos.

**[turn-3] R:** How many transactions are we talking, on a normal day?

**[turn-4] P:** Three to four hundred. End of the month it spikes to maybe eight hundred. We have about a thousand cardholders across the network.

**[turn-5] R:** That's a lot. Where does Outlay help, and where does it hurt?

**[turn-6] P:** Outlay helps when the data is clean. When a submitter takes a good photo and the system reads it correctly and the merchant maps to a category I expect, it's beautiful. I touch nothing. Where it hurts — the math has to tie. I don't care how pretty the dashboard is — if my export doesn't reconcile to the bank, I'm here at nine PM. That's the rule of the job.

> [Note: This is the line. Verbatim. Strong AP persona anchor.]

**[turn-7] R:** Tell me about a time the export didn't reconcile.

**[turn-8] P:** Two weeks ago. We had a NetSuite sync where six transactions came across with the wrong GL because the merchant had been recategorized on Outlay's side without my mapping table updating. So I had six entries hitting "Office Supplies" that should have been "Medical Supplies — Consumables." Which is a different department, different budget, different everything.

**[turn-9] R:** How did you catch it?

**[turn-10] P:** Reconciliation. The Medical Supplies line was light by about eighteen hundred dollars compared to the corresponding bank batch. I worked backwards from the variance. Took me about an hour to find it, another hour to journal-entry the fix. Not catastrophic but it shouldn't have happened.

**[turn-11] R:** Did you report it?

**[turn-12] P:** I emailed our CSM. She was lovely about it, opened a ticket, and the mapping got patched on their side. But — and I told her this — I want to know when a merchant gets recategorized. Don't make me find it during a reconciliation. Tell me before it lands in my export.

> [Note: AP wants proactive sync notifications. Same drum Carmen banged on in INT-003. Worth aggregating.]

**[turn-13] R:** Let me shift. The submitters in your population — what do they get wrong most often?

**[turn-14] P:** Memos. The policy is anything over a hundred dollars needs a memo describing the business purpose. A lot of people just write "lunch" or "supplies" and call it a day. Which doesn't help me at all when I'm coding it, because I need to know which project, which department, which patient program if it's clinical. So I'm playing detective. I send the transaction back and ask for more detail and then I wait three days and it's still not back to me and I'm in close.

**[turn-15] R:** Is there a way to enforce the memo at submission time?

**[turn-16] P:** There's a required-memo rule but it's all-or-nothing. Either you require it on everything or nothing. I want it conditional — over a hundred dollars, on a card flagged as clinical, in certain categories. The granular version. I've asked.

**[turn-17] R:** What about the receipt capture side? You see what comes through.

**[turn-18] P:** Receipts are about seventy-five percent clean. The other twenty-five — wrong total, wrong date, missing merchant. The wrong-date thing has been showing up more lately, which is new. We had a transaction last week where the photo said September but the charge was clearly October. The submitter swore he took the picture the day he paid. The system just read the wrong number off the receipt.

**[turn-19] R:** Does that matter for your work?

**[turn-20] P:** It matters when the date crosses a month boundary. If a charge actually happened on October second but the receipt says September, and I don't catch it, that expense accrues in the wrong period. Auditor's nightmare. So yes, it matters.

**[turn-21] R:** What other patterns have you noticed?

**[turn-22] P:** Honestly, the volume of policy questions is the bigger time-sink. People aren't sure if they can expense something, so they message me or the controller. We have a SharePoint with the policy. Nobody reads SharePoint. So the policy lives in my inbox, which means I'm the policy.

**[turn-23] R:** That's exhausting.

**[turn-24] P:** It's the job. But it shouldn't be the job. The tool should answer the question before they ask me.

**[turn-25] R:** Are you using the mobile beta at all?

**[turn-26] P:** Not really. I'm desktop all day. I opened it once on my iPad to see what it looked like — and the popup closes when I scroll on the iPad. I was trying to look at a transaction detail and the modal just snapped shut. I gave up and went back to my laptop. Not a real problem for me, just noticed it.

> [Note: iPad behavior quirk — modal closes on scroll. Casual mention, not blocking her work. Logging it here.]

**[turn-27] R:** Got it. If we could change one thing in the next release to make your job easier, what would it be?

**[turn-28] P:** Granular required-memo rules. Different memo requirements for different card programs. And a "merchant changed category" notification before the change hits production. Those two. Order doesn't matter, both would save me hours every month.

**[turn-29] R:** Last question — anything you wish I'd asked?

**[turn-30] P:** Just — please don't add features that make the export schema change without telling AP. Every time the export columns shift, our NetSuite import script breaks. That's the kind of thing where we lose a day. Tell us before, not after.

**[turn-31] R:** Noted. Thank you, Priya. This was incredibly useful.

---

**Researcher post-notes (Maya, 2025-10-15):** Priya is the cleanest AP persona voice I've heard yet — [turn-6] is the keeper quote and exactly the kind of line that should anchor the AP persona doc. Strong themes: proactive sync notifications (echoes Carmen in INT-003), conditional/granular policy rules, schema-change communications. Also noted the iPad modal-close behavior in [turn-26] — she mentioned it casually, not as a complaint, but worth flagging in case it surfaces from other tablet users. Receipt-date misreads in [turn-18] echo what Yusuf flagged in INT-013.
