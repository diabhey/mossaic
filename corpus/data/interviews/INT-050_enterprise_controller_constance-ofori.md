---
id: INT-050
type: interview
date: 2026-05-06
study: Enterprise-Deep-Dive-2026-Q2
persona: controller
segment: enterprise
company: Pinnacle Capital Partners
company_size: 650
vertical: professional services
interviewer: Jordan Park
prior_tool: ramp
participant_name: Constance Ofori
participant_role: Controller
tags: [policy-ambiguity, month-end-close, onboarding]
---

# INT-050 — Constance Ofori, Controller @ Pinnacle Capital Partners

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-05-06
**Interviewer:** Jordan Park
**Duration:** 37 min
**Context:** Constance is one of two controllers at Pinnacle. She owns the associate/analyst population — the deal teams below the partner tier. Recently onboarded a cohort of twelve new associates for the 2026 hiring class.

---

**[turn-1] R:** Constance, thanks for the time. Where do you fit in the Pinnacle finance org?

**[turn-2] P:** I'm one of two controllers here. Yvette — who I think you spoke with last week — owns the partner population and the firm-level reporting. I own the deal teams below partner. Associates, analysts, the operating support roles. Probably four hundred and twenty active cardholders in my population.

**[turn-3] R:** Got it. What's been on your plate this quarter?

**[turn-4] P:** Two things, mostly. First, I just onboarded a new associate class — twelve people. Their first month is a lot of card setup, policy onboarding, the first round of "what can I expense" questions. That's been my April. Second, there's a policy ask that's been bubbling up from the associates that I've been chewing on.

**[turn-5] R:** What's the policy ask?

**[turn-6] P:** They want — and this is their language — "a daily allowance and be done" for travel weeks. Their argument is, when they're on a road show or at a portfolio company for four days, every meal and every coffee turns into a receipt photo and an entry. They'd rather just have a flat number per day, no receipts under that number, and move on with their lives.

> [Note: Daily-allowance v5 — controller side, enterprise PE/professional services. "A daily allowance and be done" — verbatim phrasing. Never names the feature. Same latent need surfaced by Bashir (INT-008), Sasha (INT-019), Tobias (INT-031), Marcus (INT-027), Kenji (INT-044).]

**[turn-7] R:** How often is this coming up?

**[turn-8] P:** Constantly from the associate cohort. The new class — three of the twelve raised it in their first two weeks. It's clearly something they had at prior firms — a couple of them were at investment banks before, and the banks do this.

**[turn-9] R:** What's your reaction?

**[turn-10] P:** Honestly — it's a reasonable ask. I get it. The current system creates a lot of friction for the high-frequency travelers. The reason I haven't moved on it is that it would require a real policy overhaul on our side, not just a tooling change. We'd need to set the cap, decide how it interacts with our actual-receipt policy, get partner buy-in — which is its own conversation — and figure out the audit posture.

**[turn-11] R:** Does Outlay support what they're asking for today?

**[turn-12] P:** Not really, not natively. We could build something with category caps and a memo-required workaround, but that's not the same thing. What I'd actually want is a structured "trip allowance" — say a hundred dollars per day for incidentals, the system tracks per-trip, anything over that needs receipts, anything under is auto-approved with a single line item. If the tool offered that as a feature, the policy conversation on my side would be much easier because I could point at it.

> [Note: Constance is articulating the productized "daily allowance" feature precisely — same shape Kenji described in INT-044 with the defense-industry framing. Five interviews now triangulating to this latent need.]

**[turn-13] R:** That's a clean description of the feature. Is the ask in your formal feedback loop with Outlay?

**[turn-14] P:** I've mentioned it to our CSM in passing. I haven't formally raised it because — same reason — I don't want to push for a feature when I haven't done the internal policy work. But yes, the demand is there.

**[turn-15] R:** Let's talk about the onboarding cohort. What did setting up twelve new associates look like?

**[turn-16] P:** A lot of repeated work. Each one needed a card, a profile, policy assignment, approval-chain configuration. I have a checklist but each one took me about twenty minutes of clicking. So that's four hours of setup spread across two days, plus the time my associates spent waiting on me to provision them.

**[turn-17] R:** Anything that would help there?

**[turn-18] P:** A bulk-onboarding flow. Upload a CSV with names, emails, role, manager, approval tier — and have the system provision the cohort. I've asked. I think it's on a roadmap somewhere.

**[turn-19] R:** Tell me about the first week — what questions do new associates ask most?

**[turn-20] P:** "Can I expense this." Always. Every variation of it. The policy doc is forty pages and they don't read it, which I don't blame them for — they're in their first week, they're slammed. So I'm the policy in those first weeks. I get a Slack DM every couple of hours.

**[turn-21] R:** Is there a way the tool could help?

**[turn-22] P:** A "policy lookup" inside the app at the moment of swipe would be the dream. Like, before you tap "pay," the system tells you "this category is allowed up to $X, requires a memo above $Y." That doesn't exist today, or if it does it's not where I'd look. So the policy lives in my Slack DMs.

> [Note: same "policy lives where I'm asked, not where it's published" pattern Carmen (INT-003), Devon (INT-004), and several others have raised. Onboarding amplifies it.]

**[turn-23] R:** What about month-end close? Anything you'd flag?

**[turn-24] P:** Close is generally clean. The NetSuite integration is reliable for us. The only thing that bumps close is when partners haven't approved their queues — which is Yvette's territory more than mine, but it rolls into my close too.

**[turn-25] R:** Has the post-January mobile experience helped or hurt your close?

**[turn-26] P:** For the associate population, helped — they're submitting faster and more cleanly. For the partner approvals, hurt — but that's Yvette's pain. My close is mostly held up by partner-approval lag rather than anything in my own workflow.

**[turn-27] R:** Got it. Last one. If we shipped one improvement in the next two quarters that would help you specifically, what would it be?

**[turn-28] P:** The structured trip-allowance feature I described, honestly. It would let me solve a real associate-experience problem and it would simplify the policy conversation we keep almost having. That's the one.

**[turn-29] R:** Clear. Thanks, Constance.

---

**Researcher post-notes (Jordan, 2026-05-06):** Fifth instance of the unnamed daily-allowance feature — Constance's framing in [turn-6] ("a daily allowance and be done") and her productized articulation in [turn-12] are both quotable. Pair with INT-008, 019, 031, 044, and the latent-need cluster is solid. Two secondary themes: onboarding pain at scale ([turn-16]–[turn-18]) — twelve new associates, four hours of manual provisioning, clear bulk-onboarding gap; and the "policy lookup at moment of swipe" idea in [turn-22] which keeps surfacing across personas. Worth tagging onboarding as secondary on this interview.
