---
id: INT-039
type: interview
date: 2026-03-31
study: Post-Launch-2026-Q1
persona: controller
segment: smb
company: Meridian Pediatrics
company_size: 28
vertical: healthcare
interviewer: Maya Rodriguez
prior_tool: none
participant_name: Anya Lockhart
participant_role: Practice Manager (controller duties)
tags: [policy-ambiguity, audit-log]
---

# INT-039 — Anya Lockhart, Practice Manager @ Meridian Pediatrics

**Study:** Post-Launch-2026-Q1
**Date:** 2026-03-31
**Interviewer:** Maya Rodriguez
**Duration:** 38 min
**Context:** Anya is practice manager at Meridian Pediatrics, a 28-person two-location pediatric clinic. She handles HR, finance, scheduling, and vendor relationships. Meridian adopted Outlay in mid-2024 as their first expense tool. Anya is the only person handling the controller-equivalent function.

---

**[turn-1] R:** Anya, thank you for the time. Let me start broadly — how are you using Outlay at Meridian?

**[turn-2] P:** We have eight cardholders. Three pediatricians, two nurse practitioners, our office manager at the second location, our front-desk supervisor, and me. The cards are used for clinical supplies, office supplies, the occasional team lunch, continuing-education registrations, and — this is where things get interesting — sometimes for things on behalf of patients.

**[turn-3] R:** Tell me about the patient-adjacent piece.

**[turn-4] P:** Okay. Pediatrics is — it's a small-margin specialty and a high-touch one. We see a lot of Medicaid families, a lot of families who are stretched. Once in a while we have a situation where a kid needs a prescription that the family can't pick up that day. Or they need an over-the-counter thing — a particular formula, a specific brand of saline rinse — that the family doesn't have. In those cases, one of our staff will sometimes go to the pharmacy themselves and pick it up. They'll pay with their Outlay card. It's not a huge volume — maybe one or two of these a month — but it happens.

**[turn-5] R:** And then they expense it back?

**[turn-6] P:** Yes. They put it through Outlay as a clinical-aid expense. We have a budget line for it. Everyone knows the workflow.

**[turn-7] R:** Okay. Why does this come up in our conversation about expense software?

**[turn-8] P:** Because the receipts have patient information on them sometimes.

> [Note: this is the HIPAA exception. Carefully placed — Anya is articulating it precisely, not dramatically.]

**[turn-9] R:** Walk me through what that looks like.

**[turn-10] P:** A pharmacy receipt for a prescription will sometimes show the patient's name. The prescription number. The medication. The prescribing physician. A co-pay receipt — if one of our staff covers a co-pay for a family at a partner specialist — will show the patient's name and what the visit was for. So when our nurse practitioner takes a picture of one of those receipts and submits it through Outlay, that image is now sitting in Outlay's system with patient health information on it.

**[turn-11] R:** Have you raised this with Outlay?

**[turn-12] P:** I asked our CSM about it in our onboarding meeting back in 2024. She said the receipt storage was encrypted and that I shouldn't worry. Which is — fine, I'm sure it is encrypted, but encryption isn't the question. The question is whether Outlay is a HIPAA-compliant business associate. Have they signed a BAA. Are their subprocessors HIPAA-compliant. What's their incident-response process if there's a breach involving PHI. None of that came up in onboarding.

**[turn-13] R:** Has anyone followed up on it since?

**[turn-14] P:** I sent an email in December to our account team asking specifically about a BAA. I got a polite reply that said they don't currently offer one but that I could request a review with their legal team. I haven't pursued it yet because we're a small practice and I've been heads-down on other things. But it sits on my list and I think about it every time one of our staff submits a pharmacy receipt.

> [Note: BAA gap surfaced clearly. Outlay does not currently offer a Business Associate Agreement, per Anya's account-team contact. This is potentially a real product gap for healthcare customers.]

**[turn-15] R:** What would your ideal solution look like?

**[turn-16] P:** A few things. One — a "PHI mode" or whatever you'd call it where I can mark a category as containing potentially-PHI and have the receipt image stored under stricter controls, separate audit log, automatic redaction tools maybe. Two — a real BAA available for healthcare practices. Three — guidance from Outlay on what *we* should be doing — like, "for healthcare customers, here's our recommended workflow to minimize PHI in receipt images."

**[turn-17] R:** Has anyone on your team accidentally captured PHI?

**[turn-18] P:** Yes. Probably eight or ten times over the past year. Mostly the pharmacy receipts. Once a co-pay slip from a specialist visit where the kid's full name and chief complaint were on the receipt. The complaint was — I don't remember the exact wording but it was something specific enough that I went and asked our staff member to delete the picture from her phone and we filed it without the receipt, just a memo.

**[turn-19] R:** Did you delete the receipt from Outlay too?

**[turn-20] P:** I asked our CSM how to. The honest answer is — there isn't a clean way to delete a single receipt from a transaction record. You can replace it but the prior version is in the audit log. Which is correct, for accounting purposes — you wouldn't want people deleting receipts to hide things — but it's wrong for our use case where the issue is the receipt itself is the problem.

**[turn-21] R:** That's a real tension.

**[turn-22] P:** It is. And I get why the system works the way it works. Audit log integrity is the whole reason we use this tool. But the same property that makes it good for fraud detection makes it bad for accidentally-captured PHI. The tool can't tell the difference.

**[turn-23] R:** Let me ask about the rest of the experience — the mobile app, the workflow generally.

**[turn-24] P:** The new mobile app is great. Our pediatricians love it — the older ones especially, because the capture is finally good enough that they can do it themselves without asking the front desk for help. So I'm getting fewer "can you help me file this" interruptions, which is meaningful at our size. On the controller side, the audit log is excellent, the policy engine is fine for our needs, the QuickBooks sync has only had one hiccup in the past year. So on every dimension except the PHI question, I'm a fan.

> [Note: rare case where the v2 praise comes from a *controller* — Anya wears both hats at SMB scale, so she's also a submitter for the practice.]

**[turn-25] R:** Have you seen the approval-lag thing other controllers are talking about?

**[turn-26] P:** Not at our size. I have three approvers and they all sit in the same building as me. If someone is sitting on an approval I literally walk to their desk. So that's not my problem. I imagine at a bigger company that's a real thing.

**[turn-27] R:** Right.

**[turn-28] P:** My problem is the PHI thing. That's the one I'd most want fixed. Everything else, I can work around. PHI in a third-party system without a BAA is a real exposure for us and I haven't found a clean answer.

**[turn-29] R:** What would unblock you?

**[turn-30] P:** Three things in order. BAA. A way to truly delete a receipt image when needed, with audit-log preservation of the *fact* of deletion but not the image content. And a healthcare-customer workflow guide. Those three.

**[turn-31] R:** Thank you, Anya. This is genuinely important and I'm glad you raised it.

**[turn-32] P:** Thanks for asking the question. I've been waiting for somebody to.

---

**Researcher post-notes (Maya, 2026-03-31):** Sole HIPAA-exception interview in the corpus. Anya is the only respondent across all four waves to raise patient-health-information concerns about receipt storage, and her diagnosis is precise: pharmacy and co-pay receipts can contain PHI; Outlay does not currently offer a Business Associate Agreement (confirmed via her account-team contact in December); the audit-log architecture that protects accounting integrity makes true receipt deletion impossible. Three product asks: BAA for healthcare customers, true-delete capability with audit-trail preservation of the deletion event, healthcare-workflow guidance. Note Anya is also a satisfied v2 user as a submitter ([turn-24]) — the HIPAA concern is independent of the post-launch satisfaction story. Flag for the CS team as a Meridian-specific watch-item and for the Q1 report as a one-line acknowledgment in the healthcare-vertical section.
