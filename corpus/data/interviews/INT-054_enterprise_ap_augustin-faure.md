---
id: INT-054
type: interview
date: 2026-05-15
study: Enterprise-Deep-Dive-2026-Q2
persona: ap
segment: enterprise
company: Pinnacle Capital Partners
company_size: 650
vertical: professional services
interviewer: Maya Rodriguez
prior_tool: ramp
participant_name: Augustin Faure
participant_role: AP Manager
tags: [month-end-close, accounting-integration]
---

# INT-054 — Augustin Faure, AP Manager @ Pinnacle Capital Partners

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-05-15
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 35 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Augustin manages the AP function at Pinnacle. Three direct reports. NetSuite shop. He owns the Outlay-to-NetSuite sync at month-end. Completes the Pinnacle picture alongside Yvette (INT-047) and Constance (INT-050).

---

**[turn-1] R:** Augustin, thanks for the time. Let's start procedural — what's your role and what does your team handle?

**[turn-2] P:** AP manager. I have three reports. Between us we handle invoice intake, vendor management — separate workflow, not Outlay — and the expense-side reconciliation into NetSuite. On the Outlay specifically, my job is the sync runs cleanly, exceptions are worked, and the controllers don't have to look at the export.

**[turn-3] R:** How many transactions a month?

**[turn-4] P:** Outlay side, somewhere between four thousand and five thousand. End of quarter it spikes higher. The volume itself is manageable. The exception rate is what determines my week.

**[turn-5] R:** What's your typical exception rate?

**[turn-6] P:** About seven percent of transactions need a touch. Most are minor — a missing memo we need to chase, a category that didn't auto-map, a receipt that didn't match cleanly to the transaction. About one percent of transactions are real problems — sync failures, mapping issues, things where I need to engage support.

**[turn-7] R:** Walk me through a month-end close from your seat.

**[turn-8] P:** The last week of the month I'm watching the sync queue more closely. I run a reconciliation against the credit card statement nightly instead of weekly. I want to catch any sync gaps before the close window closes. The first three business days of the new month is when the close is most fragile — anything that's broken has to be cleared by EOD on day three or it slips into the next period.

**[turn-9] R:** Tell me about the NetSuite integration specifically.

**[turn-10] P:** Generally reliable. Better than what we had on Ramp for our specific NetSuite configuration. The places it breaks are at the edges — a vendor that gets recategorized on Outlay's side without a corresponding update to our chart of accounts mapping. We had two of those this year. Each one I caught within twenty-four hours because of the nightly reconciliation. Each one took me a few hours to clean up.

**[turn-11] R:** What would make those edge cases easier?

**[turn-12] P:** A notification when a merchant gets recategorized. Right now I find it when the GL doesn't tie. I'd rather know the day the change happens so I can update my mapping table proactively.

> [Note: same proactive-sync-notification ask Priya raised in INT-014 and Carmen in INT-003. Continued pattern across AP and controllers.]

**[turn-13] R:** What about month-end specifically — any close-period pain you'd flag?

**[turn-14] P:** Two things. First, the export schema occasionally shifts when Outlay pushes updates. When that happens, my NetSuite import script breaks and I'm troubleshooting on the first or second of the month, which is the worst time. I've asked for change notifications on the export schema. Sometimes I get them, sometimes I don't. That inconsistency is the harder thing than the changes themselves.

**[turn-15] R:** And the second?

**[turn-16] P:** The flow for handling held transactions during close. When a transaction is held — pending receipt, pending approval, pending policy review — it sits outside the export until it clears. If a transaction is still held on the close date, it accrues to the next period. That's correct accounting but it means I have a small population of trailing transactions every month that I have to consciously track and reconcile against the period they actually belong to. There isn't a clean report for that today.

**[turn-17] R:** Have you raised it?

**[turn-18] P:** Yes. There's a feature request open. Not urgent for me — I have a workaround — but it would save me about half a day a month.

**[turn-19] R:** How's the approval-side situation affecting your work?

**[turn-20] P:** Indirectly. The lag Yvette has been managing for partner-tier approvals means I have transactions sitting unapproved longer than they used to. When a transaction is approved late, it sometimes lands in my export across a period boundary and I'm doing reclassification journal entries. That has gotten worse since January. Not catastrophic, but noticeable.

**[turn-21] R:** What's your reclassification volume looking like?

**[turn-22] P:** Maybe ten to fifteen entries a month. Pre-January it was three or four. So a real increase that traces back to the approval timing.

> [Note: another quantified downstream impact of the approver-side mobile lag. The reclassification work is a hidden cost of the lag — not visible in any approval-cycle-time metric but felt at AP.]

**[turn-23] R:** What did you use before Outlay?

**[turn-24] P:** Ramp. The migration to Outlay was driven by the NetSuite integration depth, which has paid off. Ramp's NetSuite story was thinner at the time. The thing I miss from Ramp is the vendor-spend rollup view, which everybody mentions.

**[turn-25] R:** I keep hearing that.

**[turn-26] P:** It's the consistent ask from the Ramp cohort.

**[turn-27] R:** Anything on the audit-log side?

**[turn-28] P:** Strong. I don't have specific complaints. My team uses the change-history view when we're investigating an exception and it's reliable.

**[turn-29] R:** Last question. If we shipped one improvement in the next two quarters specifically for the AP seat, what should it be?

**[turn-30] P:** Schema-change notifications I can actually rely on. That's the one. Every other ask I have I can work around. The export schema breaking my import on the first of the month with no warning is the one that costs me real time and risks my close.

**[turn-31] R:** That's a fair ask. Thank you, Augustin.

---

**Researcher post-notes (Maya, 2026-05-15):** Strong AP voice — precise, procedural, clearly competent. Two important data points: (1) downstream cost of the approver-side lag — reclassification journal entry volume up from 3–4/mo to 10–15/mo at Pinnacle, traced directly to approval timing ([turn-20]–[turn-22]); (2) the export-schema change-notification ask in [turn-14] and [turn-30] is the operational issue that costs him real time. Proactive-sync-notification ask in [turn-12] echoes Priya (INT-014), Carmen (INT-003), several others. Ramp refugee — vendor-spend rollup miss is universal across the Ramp cohort.
