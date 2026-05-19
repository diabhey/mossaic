---
id: INT-017
type: interview
date: 2025-11-05
study: Mobile-Beta-2025-Q4
persona: controller
segment: enterprise
company: Cascade Defense Systems
company_size: 850
vertical: manufacturing
interviewer: Maya Rodriguez
prior_tool: none
participant_name: Roderick Beaumont
participant_role: Senior Controller
tags: [audit-log, approval-delays]
---

# INT-017 — Roderick Beaumont, Senior Controller @ Cascade Defense Systems

**Study:** Mobile-Beta-2025-Q4
**Date:** 2025-11-05
**Interviewer:** Maya Rodriguez
**Duration:** 41 min
**Context:** Roderick is the senior controller at Cascade, an 850-person defense manufacturer. Cascade had no prior dedicated expense tool — they ran on internal spreadsheets, paper, and a corporate Amex feed. He's been at the company sixteen years.

---

**[turn-1] R:** Roderick, thank you for the time. To start — could you give me a sense of your role and how Outlay fits in?

**[turn-2] P:** I'm the senior controller. I'm responsible for monthly close, audit readiness, and the controls framework around discretionary spend. Outlay sits inside that controls framework. It's not the whole framework — we also have purchase orders, supplier contracts, a procurement function — but for discretionary card spend, Outlay is the system of record.

**[turn-3] R:** And you came onto Outlay from — internal spreadsheets, is that right?

**[turn-4] P:** Spreadsheets, paper receipts, and an Amex GL feed that we coded manually. It was a mess. The implementation onto Outlay was a project. Took us about five months. Worth it.

**[turn-5] R:** What's the controls posture at Cascade — generally?

**[turn-6] P:** Conservative. We're a defense contractor. Our customers are the government. We get audited by DCAA, by our external auditors, by internal audit. Anything we cannot defend is a liability. So the answer to "should we add a control" is almost always yes.

> [Note: Strong enterprise-controls posture. Sets up the auto-approve contradiction.]

**[turn-7] R:** Have you been asked to enable auto-approve for small dollar amounts?

**[turn-8] P:** Yes. By a couple of our department heads. They want anything under fifty dollars to flow through without manager review. I've said no every time.

**[turn-9] R:** Walk me through your reasoning.

**[turn-10] P:** Two reasons. First, our audit standard doesn't care if it's a five-dollar coffee or a five-thousand-dollar dinner — every transaction needs an approval and a documented business purpose. If we let things flow through unreviewed, we've broken the chain. Second — and this is the practical one — fraud at our scale is a real risk. We had a former employee, before my time, who ran almost forty thousand dollars through small recurring charges over eighteen months. None of them individually would have tripped a threshold. Together they were a problem.

**[turn-11] R:** That's a sobering example.

**[turn-12] P:** It is. So when somebody tells me auto-approve will save the managers time, I tell them the managers are paid to spend the time. That's the job.

**[turn-13] R:** Are managers generally getting through their queues?

**[turn-14] P:** Some are. Some aren't. Our chronic offenders sit at the VP level — people who are busy and view approvals as a low-priority email. I send a weekly nudge with a list of overdue items. That helps. The escalation policy is that anything sitting more than ten business days bumps up to me, and I approve or reject it directly. I'd rather make the decision than have it sit.

**[turn-15] R:** How often do you end up making those decisions?

**[turn-16] P:** Maybe four or five a week. Not enormous, but not nothing.

**[turn-17] R:** Do you wish the tool did more to chase the approvers?

**[turn-18] P:** I'd take a more aggressive notification cadence. Right now, the system sends one email when an approval is created and one reminder a few days later. I'd like a daily reminder, escalating in tone. And I'd like a manager-level dashboard that says "here is your queue, and here is the queue of everyone who reports to you." Make peer pressure work for me.

**[turn-19] R:** That's a vivid framing. Let me ask about the audit log.

**[turn-20] P:** Audit log is the strongest part of the product for us. I can pull any transaction, see who initiated it, who approved it, when the receipt was attached, when the GL coding was applied. For our purposes that meets the standard. What I'd improve is the export — when our external auditors ask for a population sample, I'd love to hand them a single PDF per transaction with the receipt, approval chain, and GL coding bundled. Today it's three separate exports that I stitch.

**[turn-21] R:** How long does that stitching take?

**[turn-22] P:** For an audit sample of fifty? A morning. For a full annual audit population? A real chunk of time.

**[turn-23] R:** Tell me about a recent friction point.

**[turn-24] P:** Two months ago we had an issue where a manager approved an expense that was clearly out of policy — first-class flight that didn't have VP sign-off, which is required. The audit log showed me the manager had clicked approve, but the policy engine hadn't flagged it for some reason. Turned out there was a misconfigured rule on our side. Our error. But the takeaway was — the audit log told me what happened, but the policy engine should have prevented it from happening. I want the prevention layer to be louder.

> [Note: Wants the policy engine to be more aggressive about blocking, not just flagging. This is the enterprise posture distilled.]

**[turn-25] R:** Are you involved in the mobile beta?

**[turn-26] P:** Not personally. A handful of our submitters are. I get the data on the back end — their transactions come through the same queue. I haven't noticed anything different yet, good or bad. I'll know in a month.

**[turn-27] R:** Anything you specifically want from the mobile launch?

**[turn-28] P:** Approval on mobile, for approvers. Right now if a VP is traveling, they can't easily approve from their phone. They wait until they're back at a laptop. I'd like the manager experience on mobile to be as good as the submitter experience.

**[turn-29] R:** Got it. If you could change one thing in the next quarter, what would it be?

**[turn-30] P:** Bundled audit packets. Per transaction. PDF export. That's the unsexy ask but it's the one that would save me real time during external audit.

**[turn-31] R:** Last question — anything you wish I'd asked?

**[turn-32] P:** Just — I appreciate that you're talking to controllers. The product is a controller's tool dressed in a submitter's interface. Both populations matter, but the controls are the foundation. Don't lose that as the mobile app gets shinier.

**[turn-33] R:** Noted. Thanks, Roderick.

---

**Researcher post-notes (Maya, 2025-11-05):** Strong enterprise-controller voice. Roderick anchors the "anti-auto-approve" enterprise posture cleanly — [turn-10] with the fraud-pattern story is the kind of detail that makes the position concrete, not abstract. Contrast this with Eitan in INT-015 who's mid-market and leaning permissive. Three product asks worth elevating: (1) bundled audit packets for external audit, (2) more aggressive approval notification cadence, (3) approver experience on mobile (which Wave 3 should investigate post-launch). Final line in [turn-32] is a nice cautionary note for product direction.
