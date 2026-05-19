---
id: INT-047
type: interview
date: 2026-04-28
study: Enterprise-Deep-Dive-2026-Q2
persona: controller
segment: enterprise
company: Pinnacle Capital Partners
company_size: 650
vertical: professional services
interviewer: Maya Rodriguez
prior_tool: ramp
participant_name: Yvette Beauchêne
participant_role: Controller
tags: [approval-delays, audit-log]
---

# INT-047 — Yvette Beauchêne, Controller @ Pinnacle Capital Partners

**Study:** Enterprise-Deep-Dive-2026-Q2
**Date:** 2026-04-28
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 36 min
**Format:** Video call, transcript edited lightly for clarity
**Context:** Pinnacle is a 650-person private equity / professional services firm — partners, associates, deal teams, plus a corporate function. Migrated from Ramp about eighteen months ago. NetSuite shop. Yvette has been controller for four years.

---

**[turn-1] R:** Yvette, thanks for the time. Let's start with what your portfolio of users looks like.

**[turn-2] P:** We have three populations. Partners — the senior dealmakers — who travel constantly and submit a lot. Associates and analysts who travel with the partners. And a corporate function — finance, legal, IT, the operating partners — whose expensing is mostly office stuff. The partners are the volume. The partners are also the hardest to wrangle on approvals.

**[turn-3] R:** Tell me about that.

**[turn-4] P:** Partners do not like to be told to do things on their phones. Their inbox is overflowing. Their calendar is overflowing. Approving expense reports is — I will be generous — not their top priority. And they ignore push notifications specifically. Email at least sits in their inbox. A notification on a phone gets swiped away in two seconds.

**[turn-5] R:** Is the push-notification thing new?

**[turn-6] P:** The pattern got worse after the January mobile redesign. Pre-January, the partners would do approvals — grudgingly, slowly, but they'd do them — at their laptops at night. Post-January, the app is so much nicer that the firm narrative was "now you can approve from your phone." Which is true, except the partners don't open the notifications. So now nothing happens on the laptop either, because the assumption is the phone is handling it.

> [Note: post-v2 lag, plus a specific dynamic — the existence of the mobile path changed behavior in a way that undermined the laptop habit. Worth flagging.]

**[turn-7] R:** That's a useful nuance. Quantify it for me if you can.

**[turn-8] P:** My average days-to-approval for partner-tier transactions used to sit around five days. It's now closer to twelve. Some partners run a perpetual backlog of forty-plus items. I get an exception report every Monday and I send a polite escalation Tuesday morning. It does — sometimes — clear the queue for a day. Then it builds back up.

**[turn-9] R:** Have you considered changing the approval routing?

**[turn-10] P:** Yes. We've started routing partner-tier approvals to the COO for anything under fifty thousand dollars on a deal expense. The COO opens her queue. So that helps. But the policy still requires the partner of record to approve large items, and that's where we're stuck.

**[turn-11] R:** Anything you've asked for from us on this?

**[turn-12] P:** Two things. An aggressive escalation policy — if an approval sits more than five business days, auto-escalate to the next level up. That would force movement. And a real "approve from your phone in one tap" workflow that doesn't require opening the app to a queue and clicking into each item. Make it look like a Slack approval — context in the notification, approve button right there, done.

> [Note: same ask as Cordelia (INT-045) and Beatrix (INT-041) — approver-side mobile redesign. Yvette adds the auto-escalation idea — that's new.]

**[turn-13] R:** Got it. Let me ask about audit log.

**[turn-14] P:** Audit log is reliable. We get external scrutiny — both audit and LP-side requests on fund-level financial detail — and the audit trail holds up. No complaints.

**[turn-15] R:** What about the reporting layer?

**[turn-16] P:** Adequate. I'd like a real query builder rather than export-to-Excel. That's a perennial ask. Not urgent.

**[turn-17] R:** Policy enforcement?

**[turn-18] P:** Mostly handled. Our policy has hard caps and clear rules for partners versus associates versus staff. The system enforces it. The gray cases I handle manually but they're not high volume.

**[turn-19] R:** What about the NetSuite integration?

**[turn-20] P:** Solid. We've had one mapping issue in the past year. It got fixed same-day. Not a complaint zone for me.

**[turn-21] R:** What did you use before Outlay?

**[turn-22] P:** Ramp. We were on Ramp for two years before Outlay. The reason for the switch was mostly the accounting integration story — at our size we needed NetSuite-native, and Outlay was further along there.

**[turn-23] R:** Anything from Ramp you actively miss?

**[turn-24] P:** The vendor-spend rollup view. That was useful for CFO conversations. We do that in a spreadsheet now.

**[turn-25] R:** Has the v2 mobile improvement landed for your associates and analysts?

**[turn-26] P:** Yes, very much. The submitter side of v2 is — I'll say it — actually great. The associates were thrilled. The partners haven't noticed.

**[turn-27] R:** [laughs] Of course not.

**[turn-28] P:** [laughs] If a partner notices an app it's because something's wrong.

**[turn-29] R:** Last one. If we shipped one improvement in the next two quarters, what should it be?

**[turn-30] P:** Approver-side experience on mobile. Same answer you're getting from every enterprise controller, probably. Make it so a partner can clear a stack of expenses from his phone between meetings without opening the app at all. Notification-level approve. That's the fix.

**[turn-31] R:** That is what I'm hearing. Thank you, Yvette.

---

**Researcher post-notes (Maya, 2026-04-28):** Another quantified version of the post-v2 approval lag (5 days to 12 days) at PE/professional-services context. Useful population nuance — partners specifically ignore push notifications, and the existence of the mobile path actually killed the laptop-evening-approval habit ([turn-6]). The auto-escalation idea ([turn-12]) is novel — pair with the approver-side mobile ask. NetSuite integration healthy here (contrast Northwind's QuickBooks). Ramp refugee — vendor-spend rollup is the one consistent miss across our Ramp population. Will pair with INT-050 (Constance) and INT-054 (Augustin) for full Pinnacle picture.
