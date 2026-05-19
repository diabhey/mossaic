---
id: INT-035
type: interview
date: 2026-03-25
study: Post-Launch-2026-Q1
persona: cfo
segment: mid-market
company: Brightline Analytics
company_size: 95
vertical: tech
interviewer: Jordan Park
prior_tool: concur
participant_name: Joaquin Méndez
participant_role: CFO
tags: [budgets, audit-log]
---

# INT-035 — Joaquin Méndez, CFO @ Brightline Analytics

**Study:** Post-Launch-2026-Q1
**Date:** 2026-03-25
**Interviewer:** Jordan Park
**Duration:** 45 min
**Context:** Joaquin is CFO of Brightline Analytics, the 95-person analytics SaaS company where Carmen Okafor ([[INT-003]]) is controller and Renata Silva ([[INT-002]], [[INT-026]]) is an account executive. Brightline migrated off Concur in early 2024. Joaquin has been CFO for about two years.

---

**[turn-1] R:** Joaquin, thanks for the time. Let me start with — how do you feel about Outlay as a tool, broadly?

**[turn-2] P:** Honestly? I almost forget about it most days. Which is a compliment. The tool I think about is the tool that's broken. Outlay just runs.

**[turn-3] R:** That's a strong starting point.

**[turn-4] P:** It wasn't always that way. The first year we were on it, I was watching it pretty closely because we'd come from Concur and I wasn't sure the controls were going to hold up at our growth rate. We've doubled headcount since we switched. So I was nervous. But it's held up.

**[turn-5] R:** Tell me about a moment that made you trust it.

**[turn-6] P:** Yeah, this is the story I tell people. Last September. We had an employee — I won't name him — a mid-level account manager. He'd been with us about two years. The policy engine started flagging his client-meal expenses. Specifically — and this is the part that surprised me — it wasn't flagging individual transactions. The amounts were always under our per-meal limit. It was flagging a pattern. Frequency, day-of-week, geographic clustering. Something about the shape of his expenses didn't look like the other AEs.

**[turn-7] R:** What did the pattern look like?

**[turn-8] P:** Lots of "client dinners" at restaurants near his house. On weekends. Receipts with two or three people on them — he'd list them as prospects with company names that, when you Googled, didn't exist, or were defunct, or were different prospects than he'd claimed in the CRM. The total dollar amount over a quarter was — let me get this right — about eight thousand dollars of family meals being charged as business development.

> [Note: fraud-caught story. The pattern-detection angle is the key product flattering moment — it wasn't a single transaction, it was the pattern that the policy engine caught.]

**[turn-9] R:** How did Outlay surface it to you?

**[turn-10] P:** Carmen — our controller — got an alert in her exceptions dashboard. The system flagged "unusual expense pattern, sustained for 90+ days." She brought it to me. We pulled the audit log together, cross-referenced with the CRM and his calendar. The picture came together in about an hour. The audit log is unambiguous — every transaction, every attendee claim, every memo, every approval. We had everything we needed.

**[turn-11] R:** What happened next?

**[turn-12] P:** We met with him with HR. He admitted it. We terminated. Quietly. We didn't pursue beyond that because the dollar amount was — it's not nothing, but it's not worth the litigation. We just closed it.

**[turn-13] R:** How did that change your view of the tool?

**[turn-14] P:** The fraud thing actually caught it. That was the moment I stopped worrying about this tool.

> [Note: CFO persona anchor. Verbatim. This goes in the CFO persona doc as Joaquin's anchor quote.]

**[turn-15] R:** That's a powerful line.

**[turn-16] P:** I mean it. Look, when you buy a controls tool, you buy it because you want controls. You don't actually know if the controls work until they need to work. Most days they don't need to work — most days everyone is honest and the receipts are real and the dinners happened. So you're paying for an insurance policy you can't test. Then once in a while, the insurance policy actually pays out. The September thing was the payout. The tool earned its budget for the year in one afternoon.

**[turn-17] R:** Have you been able to take that story to your board?

**[turn-18] P:** I have. Not in lurid detail — we have an obligation to the former employee not to publicly defame him — but the audit committee got the gist. It also gave me cover to spend a little more on adjacent controls infrastructure. So yes, it's been useful internally beyond the immediate event.

**[turn-19] R:** Let me shift to the budgets side. How are you using Outlay there?

**[turn-20] P:** Department-level budget caps, set quarterly. Sales has a quota for client meals, marketing has a budget for events, R&D has a number for tooling. Each department head can see their burn-to-date in their dashboard. If they cross eighty percent before quarter-end, my email gets a copy.

**[turn-21] R:** Has that workflow held up as you've grown?

**[turn-22] P:** Mostly. The dashboards are functional. The one thing I'd like is a real predictive view — like, "based on burn trajectory you'll exceed budget by April 14th if this rate continues." Right now I see current burn and I have to do the trajectory math in my head, or in Excel. Cheap feature, would save me time.

**[turn-23] R:** What about the auto-approve conversation in the industry — I know that's a topic.

**[turn-24] P:** At our scale I'm pro-auto-approve for very narrow categories. Anything under twenty-five dollars at a known merchant — coffee shops, transit — auto-approve, sampled audit, done. Why am I making a manager click "approve" on a six-dollar coffee at Blue Bottle. That's absurd. I trust the controls to flag the weird stuff.

> [Note: mid-market CFO posture on auto-approve, in clear contrast to Hassan El-Sayed ([[INT-025]]) at Atlas Federated. The bifurcation by company size is real and articulated by both sides this wave.]

**[turn-25] R:** Hassan El-Sayed at Atlas — enterprise CFO — said almost the opposite. He called auto-approve "reckless."

**[turn-26] P:** I'd say to Hassan — at fifteen hundred employees and a regulated business, sure, you've got different risk math. At ninety-five people in tech I want my managers reviewing the things that actually matter, not rubber-stamping coffees. We're optimizing for different things. Both views are right, in their context.

**[turn-27] R:** Has the v2 mobile launch hit your radar?

**[turn-28] P:** Yeah, Carmen mentioned it. The submitter side is loving it — I've seen Slack messages from our AEs that are unusually positive about an internal tool, which is rare. Carmen flagged that the approval-queue behavior has shifted in a way she's watching, but she said she's handling it. So it hasn't crossed my desk as a problem yet.

**[turn-29] R:** Last question — magic-wand feature.

**[turn-30] P:** The predictive burn view. Tell me when I'm going to exceed a category budget before I get there. That's the next thing I'd buy.

**[turn-31] R:** Thank you, Joaquin. Really appreciate the time and the fraud story.

**[turn-32] P:** Tell whoever built the anomaly detection that they paid for their own salary last September.

---

**Researcher post-notes (Jordan, 2026-03-25):** This is the fraud-caught story in full, and it is exactly as strong as advertised — pattern detection over 90+ days, audit log made the investigation tractable, clean resolution. The "fraud thing actually caught it" line in [turn-14] is the CFO persona anchor. Also a clean articulation of the mid-market CFO auto-approve posture in [turn-24], in direct contrast to Hassan El-Sayed at enterprise ([[INT-025]]). This pair — Hassan and Joaquin — is the cleanest dyad we have on the auto-approve bifurcation. Note also Joaquin is aware of the v2 controller-side concern from inside Brightline via Carmen but considers it handled — useful temperature check from a CFO who isn't panicked. Strong product ask: predictive burn view ("you'll exceed budget by X date if trajectory holds"). Flatter Outlay in any Q1 report summary; this story sells the controls value prop.
