---
id: INT-015
type: interview
date: 2025-10-22
study: Mobile-Beta-2025-Q4
persona: cfo
segment: mid-market
company: Tidewater Software
company_size: 240
vertical: tech
interviewer: Jordan Park
prior_tool: ramp
participant_name: Eitan Goldstein
participant_role: CFO
tags: [budgets, audit-log]
---

# INT-015 — Eitan Goldstein, CFO @ Tidewater Software

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-10-22
**Interviewer:** Jordan Park
**Duration:** 28 min
**Context:** Eitan is the CFO at Tidewater, a 240-person B2B SaaS company. Tidewater migrated from Ramp to Outlay roughly a year ago. He's not on the mobile beta but agreed to a finance-leader conversation alongside the submitter cohort.

---

**[turn-1] R:** Eitan, thanks for the time. I'll keep it tight — I know we have thirty minutes. Where does Outlay sit in your day?

**[turn-2] P:** It doesn't, mostly. I look at the spend dashboard maybe twice a week. Most of the time my controller is the one in the tool. I'm the audience for the output, not the user of the interface.

**[turn-3] R:** What does "the output" look like for you?

**[turn-4] P:** I want one number. Don't give me a hundred line items — give me a category and a trend. If T&E is up fifteen percent month-over-month, I want to see that on one screen. If software spend is creeping, same. I don't need the granularity. I need the signal.

> [Note: This is the line. Verbatim. CFO persona anchor.]

**[turn-5] R:** Are you getting the signal you want today?

**[turn-6] P:** Partially. The dashboard gives me category roll-ups and a thirty-day trend. What I don't get is the variance call-out — like, "this category is materially off plan." I have to eyeball it. Which I do, but it's not the most efficient use of a CFO.

**[turn-7] R:** What would the right call-out look like?

**[turn-8] P:** An exception view. "Here are the three categories most off from last month, and here's the delta in dollars." Three rows. That's the morning email. Anything else is for the controller.

**[turn-9] R:** Got it. Let's talk about controls. How do you think about approval policy?

**[turn-10] P:** We have a tiered structure. Under five hundred, manager approves. Five hundred to five thousand, VP. Over five thousand, me or the controller. Honestly at our size most things are under five hundred so I almost never see approvals.

**[turn-11] R:** Anyone advocating for auto-approve under a threshold?

**[turn-12] P:** My controller has floated it. Auto-approve anything under a hundred bucks from a known merchant on a card in good standing. I'm — open to it but cautious. The whole reason we have controls is the controls are doing work. If I let small things flow through I'm trusting the upstream rules more than I currently do. We're not there yet.

> [Note: Mid-market CFO leaning toward — but not committing to — auto-approve. Different posture from enterprise (see INT-017).]

**[turn-13] R:** What about the audit log side?

**[turn-14] P:** Audit log is fine. I've never been asked something I couldn't answer. Last audit, our auditors pulled — I don't know, fifteen samples — and we had the receipt, the approval chain, the GL coding, all in one click. That's the standard.

**[turn-15] R:** Any pain points in the audit-log experience?

**[turn-16] P:** The reporting layer is — I'll be generous and call it functional. If I want a custom slice I'm exporting to a spreadsheet. Which is fine for me but not a great look when our board asks something off-script.

**[turn-17] R:** Has your board asked something off-script?

**[turn-18] P:** Last quarter they asked what we were spending on AI tools. Which is not a category in our chart of accounts. So I had to manually pull the GL detail, search by merchant — OpenAI, Anthropic, a few others — and roll it up. Took me an afternoon. I'd love a dynamic tag I could apply and pull by.

**[turn-19] R:** That's a good ask. What about budgets — do you set them in Outlay?

**[turn-20] P:** Department-level budgets, yes. Each department has a quarterly T&E pool and a software pool. The tool tracks against those. When a department is at eighty percent I get a notification. That part works.

**[turn-21] R:** Any feature gaps on budgets?

**[turn-22] P:** Per-project budgets. We do a lot of customer-facing work that's billable, and I'd love to tag spend to a project and get the budget burn-down for that project alone. Right now it's department-only.

**[turn-23] R:** Anyone using a workaround?

**[turn-24] P:** My controller uses tags but the tags don't roll up into a budget view. So it's a coding tag, not a budget tag. Same word, different thing.

**[turn-25] R:** Got it. You came from Ramp. Anything from Ramp you actively miss?

**[turn-26] P:** The vendor spend view. Ramp would show me — for any vendor — total spend, trend, who at the company was paying them. That was useful. Outlay shows me merchant transactions but not the rolled-up vendor story.

**[turn-27] R:** Last question. If we shipped one CFO-targeted thing in the next six months, what should it be?

**[turn-28] P:** The exception email I mentioned. Three lines, every Monday morning, here's where you're off plan. I'd open that every week.

**[turn-29] R:** Clear. Thanks Eitan.

---

**Researcher post-notes (Jordan, 2025-10-22):** Strong CFO persona signal. [turn-4] is the anchor — "I want one number, give me a category and a trend." That captures the entire posture. Two product asks worth elevating: weekly variance exception email ([turn-8] / [turn-28]), and per-project budgets ([turn-22]). Note also the auto-approve posture in [turn-12] — mid-market CFO leaning permissive but cautious; this contrasts cleanly with the enterprise-controller posture I expect to hear in INT-017. Eitan does not use mobile and barely uses the dashboard interface itself — confirms the executive-delegated pattern.
