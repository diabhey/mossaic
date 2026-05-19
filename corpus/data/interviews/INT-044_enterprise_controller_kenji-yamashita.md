---
id: INT-044
type: interview
date: 2026-04-15
study: Enterprise-Deep-Dive-2026-Q2
persona: controller
segment: enterprise
company: Cascade Defense Systems
company_size: 850
vertical: manufacturing
interviewer: Maya Rodriguez
prior_tool: none
participant_name: Kenji Yamashita
participant_role: VP Controller
tags: [policy-ambiguity, audit-log]
---

# INT-044 — Kenji Yamashita, VP Controller @ Cascade Defense Systems

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-15
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 39 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Cascade is an 850-person defense contractor. Operates under DCAA-style audit requirements. Migrated to Outlay from a legacy spreadsheet-and-receipts process — no prior modern tool. Kenji has been VP Controller for six years.

---

**[turn-1] R:** Kenji, thanks for the time. Can you start by setting the operational context for me? Defense contracting has some particularities.

**[turn-2] P:** Yes. The short version is that almost every dollar we spend has to be traceable to a contract or an indirect cost pool, and the documentation requirements are not negotiable. We have field engineers who travel to test sites, government installations, manufacturing partner sites. Their expensing has to hold up to a government audit that may happen two or three years after the trip. So our standard is — every expense has receipt, business purpose, contract or pool allocation, and approval, all with timestamps that can be reconstructed.

**[turn-3] R:** That's a high bar.

**[turn-4] P:** It is the bar of the industry. Outlay has been good at the documentation layer — better than the spreadsheets we used to do. That part has been a real upgrade.

**[turn-5] R:** What's been harder?

**[turn-6] P:** The thing I want to talk to you about today is a request that has been coming up from our field engineering team and that I have been struggling with. They want, in their words, "a per-day number" for travel. They say — when I'm on site for three days, I shouldn't have to take a photo of every meal and every coffee, I should just get a flat number per day for incidentals and not bother with the documentation.

> [Note: Daily-allowance v4 — controller side, enterprise/defense. Kenji never names the feature. His engineers say "a per-day number." Industry context makes this much harder than at, say, a marketing agency.]

**[turn-7] R:** How often is this request surfacing?

**[turn-8] P:** Weekly. I had three engineers raise it at our quarterly town hall. I had one team lead put it in writing as a formal recommendation. It is not a fringe request anymore.

**[turn-9] R:** What's your honest reaction to it?

**[turn-10] P:** My honest reaction is — I understand the request, it is reasonable as a worker-experience matter, and I cannot give them what they want without compromising our audit posture. Under our contract-cost-accounting standards, indirect travel costs have to be substantiated. A flat daily number that isn't backed by actual incurred costs is — at best — going to raise an auditor's eyebrow, at worst going to get flagged as unallowable. So I'm in a position where I'm saying no to a reasonable-sounding ask for reasons that are not visible to the people asking.

**[turn-11] R:** Have you explained the why?

**[turn-12] P:** I've tried. The eyes glaze. It's the kind of thing where if you have not lived in DCAA-land, the constraints sound made up. They aren't made up, but they sound made up.

**[turn-13] R:** Is there any version of the flat-daily-number that would work for you?

**[turn-14] P:** Maybe. If a tool could support a structured allowance — a daily cap by location, by trip duration, with appropriate documentation of the policy and per-trip caps — and then automatically flag anything over the cap as needing a receipt, that might be a path. But the flat-rate-no-receipts version is not going to fly for us.

> [Note: Kenji is articulating exactly the productized daily-allowance feature that we don't have. He's not naming it. The audit constraint frames it differently than the SMB version.]

**[turn-15] R:** Has this come up with your CSM?

**[turn-16] P:** I've mentioned it in passing. I haven't formally requested anything because I wasn't sure what to ask for. The shape of the ask is — I want to give my engineers a faster workflow that I can still defend. I don't know if that fits your roadmap.

**[turn-17] R:** Let's switch to audit log. You mentioned it's been an upgrade.

**[turn-18] P:** It has. The most useful thing is the change history on a transaction. If a memo was edited, if a category was changed, if an approval was overridden — I can see who, when, and what the prior value was. That is the kind of thing my auditors care about. For us it's been a sea change from where we were.

**[turn-19] R:** Anything missing?

**[turn-20] P:** Contract allocation. We can put a transaction against a project tag, but the project tag isn't aware of our contract structure. So I'm doing a translation layer from Outlay tags to our cost-accounting system manually. A native field that maps to a contract number would save us hours every month.

**[turn-21] R:** That sounds vertical-specific.

**[turn-22] P:** It is. I know I'm asking for a defense-industry feature. I also know defense is not a tiny vertical for tools at this layer. But yes, vertical-specific.

**[turn-23] R:** What about policy enforcement?

**[turn-24] P:** Our policy is heavily structured. We have pre-approval requirements above certain thresholds, single-vendor concentration rules, prohibited categories. The system enforces most of it. The gap is the gray cases — and the per-day-number thing I already mentioned is really a special case of "policy that doesn't currently support a workflow people want."

**[turn-25] R:** What about the post-January mobile changes — has that affected your workflow?

**[turn-26] P:** Indirectly. Our submitters are happier. Our approvers — I've heard from a couple of regional managers that they're approving on their phones instead of opening the queue on a laptop, and things are taking longer. It hasn't blown up the close yet but I'm watching it.

> [Note: another data point on the v2 approver-side lag. Less severe at Cascade than at Northwind (INT-041) so far.]

**[turn-27] R:** Got it. Last one. If we shipped one Cascade-specific improvement in the next two quarters, what should it be?

**[turn-28] P:** The structured allowance I described. A daily cap by location and trip duration, with policy-aware overrides and receipt requirements above the cap. That would address the field-engineering ask and keep me on the right side of our auditors. Both of those things. That would be the win.

**[turn-29] R:** That's a thoughtful ask. Thank you, Kenji.

---

**Researcher post-notes (Maya, 2026-04-15):** Kenji is a careful, articulate enterprise controller working under a hard external compliance constraint (DCAA-style). The latent-need surface in [turn-6]–[turn-14] is the cleanest controller-side articulation of the daily-allowance-shaped feature we've heard, with the added dimension that he sees how to structure it ([turn-14]: "daily cap by location and trip duration with documentation of policy and per-trip caps"). Notably he never names the feature — same pattern as Bashir (INT-008), Sasha (INT-019), Tobias (INT-031), Marcus (INT-027). Defense-industry context makes the unstructured version unusable for him. Two other product asks: native contract-number field ([turn-20]) and the structured allowance ([turn-28]). Approver-side mobile lag mentioned but not yet acute at Cascade ([turn-26]).
