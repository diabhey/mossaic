---
id: INT-023
type: interview
date: 2025-12-17
study: Mobile-Beta-2025-Q4
persona: controller
segment: mid-market
company: Quill & Quire Publishing
company_size: 130
vertical: media
interviewer: Maya Rodriguez
prior_tool: ramp
participant_name: Imani Walters
participant_role: Controller
tags: [audit-log, month-end-close]
---

# INT-023 — Imani Walters, Controller @ Quill & Quire Publishing

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-12-17
**Interviewer:** Maya Rodriguez
**Duration:** 46 min
**Context:** Imani is the controller at Quill & Quire, a 130-person independent publishing house. They switched from Ramp to Outlay about a year ago. Imani requested the interview rather than being recruited — she said she had things to say.

---

**[turn-1] R:** Imani, thank you for making time, and thank you for reaching out. Where would you like to start?

**[turn-2] P:** I want to be honest with you. I've been frustrated for several months. I asked for this conversation because I think Outlay's research team should hear that directly, not through a CSM filter.

**[turn-3] R:** I appreciate that. Tell me what's been frustrating.

**[turn-4] P:** Several things. Most of them go back to the mobile experience, which is a problem for us because our editors and our sales team are mobile. Acquisitions editors are at lunches with agents. Sales reps are at bookstores and trade shows. Our submitter population is genuinely mobile-first. And our submitters have been unhappy for months.

**[turn-5] R:** Unhappy how?

**[turn-6] P:** Receipt capture has been unreliable. Submission flow has been clunky. The amount of receipts they hand to me in paper form because they "couldn't get the app to work" has crept up over the year. Which means I'm processing more manual entries, which means more errors, which means more time on close. The trend has been the wrong direction.

> [Note: Pre-v2 mobile pain has eroded confidence over time. Account is showing strain. Mobile beta wasn't extended to them — they're on production.]

**[turn-7] R:** Are any of your submitters on the v2 beta?

**[turn-8] P:** No. We weren't included. Which — I asked, and I was told we'd be looped into the launch. So we've been on the production app this whole time, hearing about the beta but not on it. That's been part of the frustration.

**[turn-9] R:** That's a fair point. I'll flag it. Tell me about the close cycle for you.

**[turn-10] P:** Close runs the first through the seventh. I'm a one-person finance team — I have a part-time bookkeeper but on close it's me. The volume isn't enormous, but the exception handling is what eats my time. Right now my exception queue averages maybe twenty to twenty-five items going into close, between missing receipts, miscoded transactions, and sync errors.

**[turn-11] R:** What's the dominant exception type?

**[turn-12] P:** Missing receipts. We have a fifty-dollar threshold for required receipts and we're constantly chasing. Some of that is submitter behavior — people forget. But a meaningful chunk is the app not capturing successfully the first time, and then the receipt doesn't get retried.

**[turn-13] R:** Tell me about the audit log side.

**[turn-14] P:** Audit log is fine. I can pull what I need. The reporting layer around it is — it's not where I want it. I want to slice by approver, by submitter, by category, by date range, all combined. Today I'm exporting to a spreadsheet and pivoting it myself. Which is what I'd do in any tool, honestly, but for the price point I'd expect a more flexible report builder.

**[turn-15] R:** What about approvals?

**[turn-16] P:** Approvals are okay. Our publisher, who's our CEO, is good about clearing his queue. Our department heads — variable. I send weekly nudges. Standard pattern.

**[turn-17] R:** Tell me about a recent close that didn't go well.

**[turn-18] P:** November close. I had thirty-something exceptions in the queue, the QuickBooks sync errored on a batch of transactions because we'd renamed a GL account, and I had three submitters who hadn't responded to receipt requests from two weeks earlier. I closed on the ninth instead of the seventh. The CEO noticed.

**[turn-19] R:** What happened in that conversation?

**[turn-20] P:** He asked me, point blank, whether the tool is the problem or whether the process is the problem. Which is a fair question. I told him it's some of both — the tool isn't making the process easier in the way we expected. He asked what the alternatives are. That's where we're at.

> [Note: CEO is asking "what are the alternatives." Imani didn't say "evaluating" but the framing is clear. Account is at risk. Worth a CS heads-up.]

**[turn-21] R:** That's a serious conversation.

**[turn-22] P:** It is. I'm not — look, I'm not in a place where I want to switch tools. Switching is expensive. We did it once, we know what it cost. But I have to be able to answer the CEO's question honestly when he asks it. And the honest answer right now is "I'm not sure this tool is on track to solve the problems we hired it to solve."

**[turn-23] R:** What would change your answer?

**[turn-24] P:** If the mobile experience materially improved in the next quarter — and I mean materially, not incrementally — that would shift the conversation. Our submitters are the loudest voice in this story. If they stop complaining, the rest of the friction becomes manageable.

**[turn-25] R:** Have you been in conversation with your CSM about this?

**[turn-26] P:** Yes. She's good. She listens. She told me v2 is launching in January and I should hold judgment. I've been holding judgment for a year. I'll hold it another month, but I can't hold it forever.

**[turn-27] R:** That's clear. What else has been wearing on you?

**[turn-28] P:** Small things adding up. The QuickBooks sync error messages are too generic — I never know what specifically broke. The custom-field options aren't flexible enough for our project tagging. The audit log export is per-transaction rather than bundled. I could live with any one of these. The accumulation is the issue.

**[turn-29] R:** Are there things the tool does well, that you'd want to keep?

**[turn-30] P:** Yes — and I want to say this so it doesn't sound one-sided. The card-issuing piece is excellent. Card requests fulfill same-day. The spend-limit controls are flexible. The CSM relationship is genuinely good. If the mobile and the reporting caught up to where the card-issuing is, this would be a strong product.

**[turn-31] R:** That's a fair frame. If you had one ask for the next release, what would it be?

**[turn-32] P:** A mobile experience that doesn't lose receipts. That's the one. Everything else I can manage; that one is creating downstream pain I can't catch up on.

**[turn-33] R:** Last question — anything you wish I'd asked?

**[turn-34] P:** Just — please pass along that I asked for this conversation because I want this to work. I'm not a complainer by nature. When a controller asks for a research interview to vent, it usually means they're closer to a decision than they let on. Treat that as data.

**[turn-35] R:** I will. Thank you, Imani. This has been valuable, and I'm sorry it's where you are right now.

---

**Researcher post-notes (Maya, 2025-12-17):** This interview is going straight to the CS team. Imani is a year into Outlay, has been on production (not beta), and is visibly frayed. Her CEO has explicitly asked "what are the alternatives" ([turn-20]) — she didn't say they're formally evaluating, but the framing is unambiguous. Heavy mobile complaints from her submitter population ([turn-6]) are the proximate trigger; sync error specificity and reporting flexibility ([turn-28]) are accumulating frustrations. Two things to flag: (1) Quill & Quire was not included in the v2 mobile beta and she asked why ([turn-8]) — this is a real CS issue worth follow-up, and (2) [turn-34] is the line — controllers don't ask for research conversations to vent unless they're closer to a decision than they say. CS should treat this account as actively at risk.
