---
id: INT-020
type: interview
date: 2025-11-26
study: Mobile-Beta-2025-Q4
persona: controller
segment: mid-market
company: Lumen Ophthalmology Group
company_size: 150
vertical: healthcare
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Naveen Krishnamurthy
participant_role: Controller
tags: [month-end-close, accounting-integration, onboarding]
---

# INT-020 — Naveen Krishnamurthy, Controller @ Lumen Ophthalmology Group

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-11-26
**Interviewer:** Maya Rodriguez
**Duration:** 37 min
**Context:** Naveen is the controller at Lumen Ophthalmology, a 150-person multi-clinic specialty practice across six locations in the Southwest. Migrated from Concur about fourteen months ago. He's not a mobile beta user himself but reviews the data coming through.

---

**[turn-1] R:** Naveen, thank you for joining. Could you start by describing the financial close at Lumen?

**[turn-2] P:** Sure. We're on QuickBooks Enterprise. Close runs from the first business day through the seventh. I have one staff accountant, and between us we own the close, the audit prep, and the practice-level reporting that our medical directors look at. Outlay slots into close because card spend is a meaningful chunk of our operating expenses — supplies, meals during long surgical days, continuing-medical-education travel, that sort of thing.

**[turn-3] R:** Where does Outlay help, and where does it slow you down?

**[turn-4] P:** It helps in that the GL coding mostly happens upstream — the submitters or my staff accountant code at the time of submission, and the QuickBooks sync pushes it cleanly. Where it slows me down is the exceptions. When a transaction doesn't sync, it sits in a holding pen, and I have to manually intervene. That's usually one or two a day, which adds up.

**[turn-5] R:** What kinds of sync failures are you seeing?

**[turn-6] P:** Mostly category mismatches. We added two new GL accounts in Q3 — one for diagnostic equipment, one for a specific clinical training program — and the mapping in Outlay didn't carry those over automatically. So anything coded to the new accounts errored at sync. Took us a couple weeks to notice the pattern and then a CSM call to get the mapping updated.

> [Note: Mapping table drift when GL accounts change. Echoes Priya's complaint in INT-014. Strong cross-controller theme.]

**[turn-7] R:** Tell me about a recent close that was rough.

**[turn-8] P:** September close was rough. We had — let me think — about forty exceptions sitting in the queue on the second day of the month. Some of those were the mapping issue I mentioned. Some were missing receipts. Some were policy flags that nobody had cleared. My staff accountant and I worked through it Monday and Tuesday and we still closed on time, but I felt like I was running.

**[turn-9] R:** Is on-time close the standard?

**[turn-10] P:** It is. The close doesn't wait — our medical directors expect their P&Ls on the eighth. If I'm late, I'm answering questions about why.

**[turn-11] R:** Tell me about onboarding new cardholders. You mentioned new clinical staff.

**[turn-12] P:** Onboarding is a thing I want to talk about, actually. We hire physicians on a rolling basis — usually one or two a quarter — and getting them onto an Outlay card takes about a week longer than it should. The form is fine, but I have to coordinate with HR, with the office manager at their location, and with the physician themselves, who is usually in clinic and doesn't respond quickly. The card arrives, then it sits in a drawer until someone activates it. By the time the physician is actually using it, they've already paid for things out of pocket for two weeks.

**[turn-13] R:** Are they getting reimbursed for those out-of-pocket expenses?

**[turn-14] P:** Yes, through a different reimbursement workflow. Which is — that's a parallel system that I'd love to eliminate. If the card setup were faster I'd run everything through Outlay.

**[turn-15] R:** What would make the setup faster?

**[turn-16] P:** A self-serve onboarding flow that I can hand off. Today the controller initiates the card request. I'd love a path where HR can initiate it from their onboarding checklist, the physician confirms identity on their phone, and the card is in the mail the same day. Take me out of the middle.

> [Note: Onboarding friction at hire-in. Echoes Jiyoung in INT-007. Worth tagging.]

**[turn-17] R:** Let me ask about the audit log. How are you using it?

**[turn-18] P:** Mostly for our internal QA. We have a compliance officer who pulls samples quarterly to make sure we're not running afoul of any healthcare regulations around continuing-education spend. The audit log gives her what she needs — who approved, when, business purpose memo, attached receipt. She's never come back with a gap she couldn't fill.

**[turn-19] R:** That's good to hear. What about approvals — any chronic issues?

**[turn-20] P:** Our medical directors are the bottleneck. They approve expenses for the clinical staff at their locations, and they don't open the queue regularly. I send a Tuesday morning email with the outstanding items and most of them get cleared by Thursday. It's a workaround, but it works.

**[turn-21] R:** Have you considered auto-approve for small items?

**[turn-22] P:** I've thought about it. Under twenty-five dollars from a known merchant on a card in good standing — that's roughly thirty percent of our volume. I think we'd be safe to auto-approve those. I just haven't had the bandwidth to set up the rule and document the change with our compliance officer.

**[turn-23] R:** Tell me about the integration to QuickBooks specifically. Where could it be better?

**[turn-24] P:** Two places. One — when a sync fails, the error message is generic. "Mapping error" doesn't tell me which mapping. I'd love a more specific error: "Transaction 12345 attempted to map to GL account 7050, which does not exist in QuickBooks." Then I know exactly what to fix. Two — I'd love a retry-on-fix. When I fix the mapping, the failed transactions should automatically retry, not require me to manually re-trigger.

**[turn-25] R:** Those are concrete asks. If you could change one thing in the next quarter, what would it be?

**[turn-26] P:** The error specificity on syncs. That alone would save me hours every month.

**[turn-27] R:** Are you involved at all in the mobile beta?

**[turn-28] P:** Not personally. A handful of our physicians and a few admin staff are. I've seen the submissions coming through and the data quality is — I think slightly better. Hard to say with a small sample.

**[turn-29] R:** Anything you want me to ask the submitters in your population?

**[turn-30] P:** Ask them if they actually read the policy. I bet they don't.

**[turn-31] R:** [laughs] That's a consistent finding. Last question — anything you wish I'd asked?

**[turn-32] P:** Maybe just — at a multi-location practice, the cost-center coding matters a lot. Each clinic is its own P&L. When a transaction is miscoded to the wrong clinic, my medical director questions it, and I have to dig through to find the right one. Anything you can do to make cost-center selection harder to get wrong on submission would help.

**[turn-33] R:** Noted. Thank you, Naveen.

---

**Researcher post-notes (Maya, 2025-11-26):** Naveen is a calm, organized controller voice — useful for the mid-market healthcare slice. Two strong product asks: (1) more specific sync error messages with retry-on-fix ([turn-24] / [turn-26]) — small, concrete, would clearly save him time, and (2) self-serve onboarding flow with HR-initiated card requests ([turn-16]) — addresses an onboarding gap that Jiyoung also flagged in INT-007. Mapping drift when GL accounts change ([turn-6]) echoes Priya in INT-014; that's now a cross-controller pattern worth elevating. Multi-location cost-center coding ([turn-32]) is a healthcare/hospitality-specific concern that may also surface in Floriana's interview next week.
