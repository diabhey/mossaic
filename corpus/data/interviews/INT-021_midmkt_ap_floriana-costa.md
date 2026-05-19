---
id: INT-021
type: interview
date: 2025-12-03
study: Mobile-Beta-2025-Q4
persona: ap
segment: mid-market
company: Heron Bay Hotels
company_size: 420
vertical: hospitality
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Floriana Costa
participant_role: AP Coordinator
tags: [month-end-close, policy-ambiguity]
---

# INT-021 — Floriana Costa, AP Coordinator @ Heron Bay Hotels

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-12-03
**Interviewer:** Maya Rodriguez
**Duration:** 39 min
**Context:** Floriana is an AP coordinator at Heron Bay Hotels, a 420-person multi-property hospitality group operating eight properties along the Eastern Seaboard. She handles GL coding for card spend across all properties. Heron Bay migrated from Concur eighteen months ago.

---

**[turn-1] R:** Floriana, thank you for joining. Could you walk me through what your role looks like at Heron Bay?

**[turn-2] P:** Of course. I'm one of three AP coordinators on the corporate side. We share the property load — I cover three of the eight properties, my colleagues cover the others. For each property I handle vendor invoices, credit card coding, and any cross-property allocations. Card spend through Outlay is maybe a third of my volume; vendor invoices are the rest.

**[turn-3] R:** What does "credit card coding" look like at a property-level?

**[turn-4] P:** Every transaction has to be coded to the right property and the right GL account within that property. So a coffee purchase by the general manager of our Charleston property hits a different cost center than the same coffee at our Portland property. The GL account might be the same — "Meals & Entertainment" — but the property segment is different. Each property is its own P&L.

**[turn-5] R:** How does that flow through Outlay?

**[turn-6] P:** The cardholder picks the property when they submit. Most of the time it's automatic because the card is assigned to a property. But our regional directors carry one card and travel between properties, so for them the property field is manual.

> [Note: Multi-property cost-center coding. Same dynamic Naveen described in INT-020 ([turn-32]) for healthcare. Cross-vertical pattern.]

**[turn-7] R:** And when it goes wrong?

**[turn-8] P:** A regional director forgets to set the property, the transaction defaults to corporate overhead, my close looks fine on paper but the property-level P&Ls are off. The general manager at the affected property catches it the next month and emails me asking why their meals line is suddenly low. Then I'm doing a reclass journal entry to move the spend to where it should have been.

**[turn-9] R:** How often does that happen?

**[turn-10] P:** Maybe ten or fifteen transactions a month across all eight properties. Not enormous. But every one of them is a back-and-forth and a journal entry. Adds up.

**[turn-11] R:** Is there a way to force the property field at submission?

**[turn-12] P:** It's required on the form, but the default value sticks. So if a regional director was last at the Charleston property, their next transaction defaults to Charleston whether they were there or not. We've asked for the field to clear by default for those multi-property cards. That ask has been sitting for a few months.

**[turn-13] R:** Let me ask about the close cycle. What's a normal close like for you?

**[turn-14] P:** Close runs from the first through the eighth. The first three days are the heavy lift — pulling exports, reconciling card spend to the bank, identifying coding exceptions. Days four through six are cleanup. Days seven and eight are reporting prep for the property GMs. Outlay is the cleanest input to my close, honestly. The vendor invoice side is messier because vendors don't follow rules.

**[turn-15] R:** What's the worst part of the Outlay piece of close?

**[turn-16] P:** Receipt chasing. Our policy is anything over fifty dollars needs an itemized receipt, anything over a hundred and fifty needs a memo. By the time I'm in close, I have maybe twenty transactions with no receipt. So I email the cardholders, I wait, half of them respond, half I have to escalate to their manager. By the eighth I'm still chasing five or six.

**[turn-17] R:** What happens to those?

**[turn-18] P:** They get coded with a "missing receipt" flag and a memo. The transaction posts, but it's tagged for review at the next compliance pull. My controller is okay with that approach. Auditors are less thrilled.

**[turn-19] R:** What would help with receipt chasing?

**[turn-20] P:** Automated nudges. Right now I'm doing the nudging. I'd love the system to send a daily reminder to anyone with a missing receipt, escalating to their manager after three business days, and to me after five. Take me out of the chase.

**[turn-21] R:** That's a clean ask. Tell me about a recent policy gray area.

**[turn-22] P:** Our Charleston general manager hosted a regional realtor event in October. Catering, drinks, the works — about three thousand dollars. He coded it as "Marketing — Local Partnerships." Our marketing director said it should be "Sales — Lead Generation." I'm the AP coordinator, not the policy-setter, so I had to email back and forth between the two of them for three days to figure out which bucket it lived in. That kind of thing eats time.

**[turn-23] R:** Is there a clear rule somewhere?

**[turn-24] P:** There's a policy document. It doesn't cover this specific case. There's a lot of "it depends" in our policy. Which is fine — hospitality has nuance — but it means I'm playing referee a lot.

> [Note: Policy ambiguity at the GL level, not just at the policy-engine flagging level. Wears AP staff down over time.]

**[turn-25] R:** Are you using the mobile beta?

**[turn-26] P:** No. I'm desktop only. AP work is bulk-edit work, it doesn't make sense on a phone. I've seen our cardholders' submissions through and the data has been — about the same as before, maybe marginally cleaner. Honestly hard to tell from where I sit.

**[turn-27] R:** What about the QuickBooks sync? Any pain there?

**[turn-28] P:** We're actually on NetSuite, not QuickBooks. The NetSuite sync is — it's solid most of the time. The one thing I'd ask for is better handling of refunds. When a hotel refunds a charge — like, a cardholder gets a refund because of a billing error at the property — the refund comes through as a separate transaction with a negative amount, but it doesn't auto-link to the original charge. I have to manually match them.

**[turn-29] R:** That's an interesting one.

**[turn-30] P:** It's a hospitality thing because refunds happen at properties more than other businesses, but I'd guess any business with refund volume would benefit.

**[turn-31] R:** If you could change one thing in the next quarter, what would it be?

**[turn-32] P:** Automated receipt nudging. Top of my list. I want to stop being the chaser.

**[turn-33] R:** Last question — anything you wish I'd asked?

**[turn-34] P:** Just — the policy document is a PDF on SharePoint. Nobody reads it. If you could make the policy live inside the submission flow — "here's what you can expense for this category, here's the dollar threshold" — that would solve about a third of my policy questions before they reach me.

**[turn-35] R:** That's a strong note. Thank you, Floriana.

---

**Researcher post-notes (Maya, 2025-12-03):** Floriana is a precise, weary AP voice — strong fit for the AP persona alongside Priya. Two product asks worth elevating: (1) automated receipt-chasing escalation ([turn-20] / [turn-32]) — would save real time during close, and (2) in-flow policy guidance at submission ([turn-34]) — same theme Carmen, Marcus, and Maxine have all touched on, now with an AP framing. Multi-property cost-center coding ([turn-6] through [turn-12]) is now a confirmed cross-vertical pattern with healthcare (INT-020). Refund matching ([turn-28]) is a new, hospitality-specific signal worth tracking.
