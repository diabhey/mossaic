---
id: INT-040
type: interview
date: 2026-04-02
study: Enterprise-Deep-Dive-2026-Q2
persona: cfo
segment: mid-market
company: Lumen Ophthalmology Group
company_size: 150
vertical: healthcare
interviewer: Jordan Park
prior_tool: concur
participant_name: Saoirse Brennan
participant_role: CFO
tags: [budgets, accounting-integration]
---

# INT-040 — Saoirse Brennan, CFO @ Lumen Ophthalmology Group

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-02
**Interviewer:** Jordan Park
**Duration:** 33 min
**Context:** Lumen runs nine outpatient ophthalmology clinics. Saoirse came over from a hospital-system CFO role two years ago. Lumen switched off Concur about fourteen months back; QuickBooks Enterprise shop.

---

**[turn-1] R:** Saoirse, thanks for the time. Quick intro — what's your day look like and where does Outlay fit?

**[turn-2] P:** I'm CFO for a nine-clinic group. So my day is half operations, half finance. Outlay is a tool my controller owns. I'm the audience for the budget reports and the variance flags. I open the app maybe once a week.

**[turn-3] R:** When you do open it, what are you looking at?

**[turn-4] P:** Department budgets. Each clinic has a quarterly equipment-and-supplies pool plus a smaller miscellaneous spend pool. I'm checking who's tracking, who's running hot, and whether the corporate office is being a good citizen.

**[turn-5] R:** Anyone running hot right now?

**[turn-6] P:** The Naperville clinic is at ninety-two percent of their Q2 supplies budget and we're six weeks in. So I'm having a conversation with that clinic director this week. The flag fired correctly. That part of the tool works.

> [Note: Budgets-by-location working well at Lumen scale. Worth contrasting with enterprise scale later.]

**[turn-7] R:** What doesn't work?

**[turn-8] P:** The QuickBooks integration is — fine. Mostly fine. We had a stretch in February where the sync got stuck on three transactions for almost a week. My controller noticed during the mid-month flash and we cleared it, but I had to explain to my audit committee why our February flash report was off. That's the kind of thing I shouldn't be explaining.

**[turn-9] R:** What was the root cause?

**[turn-10] P:** A merchant got recategorized on Outlay's side and the GL mapping on our side hadn't caught up. So three transactions sat in a holding state with no error and no notification. We found them by tying the bank to the GL and noticing the gap.

**[turn-11] R:** Have you raised that with support?

**[turn-12] P:** My controller has. The response was constructive — they fixed our mapping, they explained what happened. What I want is a notification when something falls into that bucket. Don't make my team find sync gaps by accident.

**[turn-13] R:** Got it. Switching gears — controls posture. How do you think about auto-approve?

**[turn-14] P:** I'm permissive on small transactions from known merchants. Under fifty dollars at Staples on a card in good standing, auto-approve. I trust the upstream rules. We're a hundred and fifty people. The cost of friction is higher than the cost of an occasional miscoded transaction at that size.

**[turn-15] R:** That's a different posture than I usually hear from healthcare.

**[turn-16] P:** Healthcare at scale is different. At a two-thousand-person hospital system you'd be reckless to auto-approve anything. At nine clinics with one clinical-supplies vendor and a handful of office vendors, the risk profile is just different. I think the rule is — auto-approve makes sense when you can name every merchant in the auto-approved set. Once you can't, you can't.

> [Note: Saoirse cleanly articulates the contradiction — auto-approve scales inversely with company size. File this against the enterprise CFO posture.]

**[turn-17] R:** What about audit?

**[turn-18] P:** Audit log is solid. Our external auditors pulled, I think, twenty samples in our last review and we had everything they asked for in two clicks. That's a real change from the Concur days where I'd be exporting CSVs and stitching them together.

**[turn-19] R:** Anything you'd add on the budget side?

**[turn-20] P:** A rolling forecast view. Right now budgets are quarterly buckets and I see actuals against them. What I'd love is — based on the burn rate, here's what we project for end of quarter, and here's the variance to plan. The math isn't hard. I do it in a spreadsheet every Monday. Just bring it in-app.

**[turn-21] R:** Anything else?

**[turn-22] P:** Per-clinic burn comparisons. Right now I can see each clinic against its own budget. I'd love to see them on a single chart, normalized for patient volume, so I can spot the outliers without doing the math myself. We use that view for operational decisions, not just finance ones.

**[turn-23] R:** What about mobile? You mentioned you open the app once a week.

**[turn-24] P:** Mobile is for triage. If my controller pings me that a big approval is sitting, I'll clear it on my phone. Otherwise I'm desktop. The mobile redesign in January was a real improvement — I noticed it without anyone telling me to. The forms loaded faster.

**[turn-25] R:** Have your clinic directors noticed?

**[turn-26] P:** A few have. Mostly the ones who submit a lot themselves. The directors who delegate to office managers, no, they wouldn't notice.

**[turn-27] R:** Last one. If you could change one thing about how Outlay serves your CFO seat in the next two quarters, what would it be?

**[turn-28] P:** The rolling forecast view I mentioned. Three lines, every Monday morning, here's where each clinic lands at quarter-end at current burn. That's the dashboard I'd actually open.

**[turn-29] R:** Crisp. Thank you, Saoirse.

---

**Researcher post-notes (Jordan, 2026-04-02):** Mid-market CFO at a multi-location healthcare group. Permissive on auto-approve and articulates the company-size contradiction crisply in [turn-16] — useful counterpoint for the enterprise interviews this wave (INT-043, INT-048). QuickBooks sync hole in [turn-10] echoes the proactive-alerts ask we keep hearing. Two product ideas: rolling forecast view ([turn-20]), per-clinic normalized comparisons ([turn-22]). Notes positive but understated reaction to mobile v2 — the executive-via-controller pattern continues.
