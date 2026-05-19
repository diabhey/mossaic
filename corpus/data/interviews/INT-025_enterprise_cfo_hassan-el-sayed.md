---
id: INT-025
type: interview
date: 2026-01-14
study: Post-Launch-2026-Q1
persona: cfo
segment: enterprise
company: Atlas Federated Insurance
company_size: 1500
vertical: financial services
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Hassan El-Sayed
participant_role: CFO
tags: [budgets, audit-log]
---

# INT-025 — Hassan El-Sayed, CFO @ Atlas Federated Insurance

**Study:** Post-Launch-2026-Q1
**Date:** 2026-01-14
**Interviewer:** Maya Rodriguez
**Duration:** 47 min
**Context:** Hassan is CFO of Atlas Federated, a 1,500-person regional insurance carrier. Atlas migrated off Concur in 2024 and now runs Outlay company-wide. This interview was scheduled two days after the mobile v2 launch — he had not opened the new app himself.

---

**[turn-1] R:** Hassan, thank you for the time. To start — how do you think about Outlay's role at Atlas?

**[turn-2] P:** Outlay is a control surface. That's the framing I keep coming back to. We are a regulated entity. We have an audit committee that takes its job seriously. So when I look at a tool like this, the first question I ask is not "is it convenient" — the first question is "does it produce a defensible trail." Convenience is a tiebreaker.

**[turn-3] R:** And does it?

**[turn-4] P:** Yes. The audit log is the strongest part of the product, in my view. I can answer the questions an examiner asks. Who approved this. When. Under what threshold. Was the policy overridden, and if so by whom. That's table stakes for us but a lot of tools don't do it well.

**[turn-5] R:** Tell me about a time the audit log earned its keep.

**[turn-6] P:** Last August. We had a state insurance examiner request a sample of expense approvals over a six-month window — looking for segregation-of-duties issues. I pulled the report in about twenty minutes. The previous time we'd done that exercise, on Concur, it was a two-week project for my AP lead. So that was a real number, a real hour-savings number, that I could put in front of the audit committee.

> [Note: enterprise audit-log win — concrete time saved on a regulator request. Strong artifact for sales/CS.]

**[turn-7] R:** What about the controls side — approval workflows, spend limits?

**[turn-8] P:** Mostly good. We've configured thresholds carefully. Anything over a thousand dollars routes to a VP. Anything over ten thousand routes to me. Anything that triggers a policy exception routes to my controller before it can be cleared. The routing engine does what we tell it.

**[turn-9] R:** I want to ask about auto-approval. I know that's a topic in the industry right now.

**[turn-10] P:** It is and I have strong opinions. Auto-approve at our scale is reckless. The whole point of having controls is that they're, you know, controlling things. If I let the system rubber-stamp anything under a hundred dollars, I have effectively told my managers that the policy is advisory. That's not the message I want to send in a regulated business.

> [Note: enterprise-CFO contradiction surfacing — mid-market CFOs see auto-approve as efficiency, enterprise CFOs see it as risk. Hassan is articulating the enterprise side cleanly.]

**[turn-11] R:** Have you been pitched on auto-approval as a feature?

**[turn-12] P:** Yes. Our CSM mentioned it in our last QBR — framed it as a way to reduce approval lag. I said the same thing I just said to you. Approval lag is a behavior problem. Don't solve it by removing the approval. Solve it by making the approver do their job.

**[turn-13] R:** Have you talked about it with your peers in the industry?

**[turn-14] P:** I talk to a couple of other CFOs at carriers our size. We are in agreement on this. There is a version of auto-approve I could imagine — narrow categories, low dollar amounts, with a sampled audit afterwards — but the version that gets pitched is broader than that. So I'm a no for now.

**[turn-15] R:** Let me shift to budgets. How do you use Outlay on the budget side?

**[turn-16] P:** Department spend limits are set monthly, by my FP&A team. They sync from our budget model into Outlay. Department heads see their burn against limit in their dashboard. When a department crosses eighty percent of monthly limit, the relevant VP gets a notification and a copy of me. When they cross a hundred, new card swipes start requiring an override.

**[turn-17] R:** Does that work in practice?

**[turn-18] P:** It works for the departments that pay attention. Two departments — I will not name them — have crossed a hundred percent three months running and just kept asking for overrides. Which is a conversation I'm having with the department heads, not with the tool. The tool is doing what we asked.

**[turn-19] R:** Have you used the mobile app at all?

**[turn-20] P:** I have not. My executive assistant handles anything I would put on a card. I don't expense things. I sign expense reports.

> [Note: standard exec pattern — confirms the EA-blind-spot finding from prior waves.]

**[turn-21] R:** Fair. Do you know if your EA has opened the new mobile app?

**[turn-22] P:** She has. She mentioned it in passing this morning. She said the new version was — I think the word she used was "competent." Which from her is high praise.

**[turn-23] R:** What about the controllers and the AP team at Atlas? Are you hearing anything early on the v2 launch?

**[turn-24] P:** Too early. Two days in. Ask me in March. I will say my controller is watching the approval-queue behavior carefully — there's a hypothesis floating around that mobile push notifications might make managers worse at approving, not better, because they read the notification and forget about it. I don't know if that's real yet. We'll see.

> [Note: Hassan is already aware of the v2 controller-side hypothesis — interesting that the concern is propagating upward. Worth tracking whether it lands.]

**[turn-25] R:** What's on your wish list for the product?

**[turn-26] P:** Two things. One — better dashboards for board reporting. I still build my board slides in PowerPoint by exporting Outlay data to Excel and reformatting. I'd love a board-ready export, or a presentation view, that I could pull without my controller in the loop. Two — vendor concentration analysis. I want to know which vendors we're spending the most with across all departments, ranked, with trend. We have that for AP but not for cards.

**[turn-27] R:** That's useful. Last one — anything I should have asked?

**[turn-28] P:** Maybe just — I am the executive sponsor on this. I made the call to leave Concur. I have a personal stake in this working. So when I push back on auto-approve or ask for more dashboards, that's why. I want this to be the answer for the next five years. I don't want to be doing this evaluation again.

**[turn-29] R:** That's a clear stake. Thank you, Hassan.

---

**Researcher post-notes (Maya, 2026-01-14):** Strong enterprise-CFO voice. The auto-approve pushback in [turn-10] is the cleanest enterprise-side articulation of the bifurcation we've been tracking — pair with Joaquin Méndez ([[INT-035]]) for the mid-market contrast when his interview lands. Audit-log regulator anecdote in [turn-6] is concrete and quotable. Note also Hassan's awareness of the v2 controller hypothesis in [turn-24] — the post-launch concern is already in CFO conversation, two days into the launch.
