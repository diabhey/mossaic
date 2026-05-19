---
id: INT-012
type: interview
date: 2025-06-30
study: Discovery-2025-Q2
persona: ap
segment: enterprise
company: Vanguard Healthcare Network
company_size: 2000
vertical: healthcare
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Hattie Banks
participant_role: AP Specialist
tags: [month-end-close, policy-ambiguity, audit-log]
---

# INT-012 — Hattie Banks, AP Specialist @ Vanguard Healthcare Network

**Study:** Discovery-2025-Q2
**Date:** 2025-06-30
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 40 min
**Context:** Vanguard is a regional healthcare network — twenty-three clinics, two surgical centers, one hospital. Hattie is one of four AP specialists, focused on the corporate card spend coming through Outlay. Vanguard migrated from Concur about seven months ago. NetSuite shop.

---

**[turn-1] R:** Hattie, thank you for the time. Walk me through what your week looks like.

**[turn-2] P:** Sure. I have one job, really — make sure every Outlay card transaction is coded correctly, has a receipt and a memo, and lands in NetSuite under the right cost center by close. We have about thirteen hundred transactions a week across all our card holders. I'm one of four AP folks on this. So my share is about three-fifty a week.

**[turn-3] R:** Three-fifty a week. That's a volume.

**[turn-4] P:** It's a volume. The good news is most of them are clean — the submitter coded it right, attached the receipt, wrote a memo, my job is just to verify and approve. Those take maybe thirty seconds each. The bad news is the ones that aren't clean take all my time.

**[turn-5] R:** What does "not clean" look like?

**[turn-6] P:** All kinds of things. No memo. No receipt. Receipt attached but the amount on the receipt doesn't match the transaction. Wrong cost center coded. Category that doesn't make sense for the spender — like, our chief of medicine submitting a transaction coded as "Office Supplies" for what is, when I look at the receipt, clearly a working lunch.

**[turn-7] R:** What do you do when there's no memo?

**[turn-8] P:** I ping the submitter. "What was this $87 transaction on the 14th?" Sometimes they tell me right away. Sometimes they say "I don't remember." Sometimes I get no reply for a week and I have to escalate to their manager.

**[turn-9] R:** What if you can't get an answer?

**[turn-10] P:** Then I'm guessing. And I hate guessing. Look — garbage in, garbage out. If the submitter doesn't put a memo, I'm playing detective. I look at the merchant, the amount, the time of day, the location, and I make my best guess about what this was for. Then I write a memo myself — "AP-inferred: likely working lunch based on merchant and timing" — and code accordingly. That way at least my reasoning is on the record.

> [Note: GEM. Verbatim: "Garbage in, garbage out. If the submitter doesn't put a memo, I'm playing detective." This is going straight into the AP persona doc.]

**[turn-11] R:** That sounds exhausting.

**[turn-12] P:** It is. Most days I have maybe fifteen of those across my queue. Fifteen tiny detective stories. Each one is five to ten minutes if I'm efficient, longer if I'm chasing replies. Half my week is detective work and half is the legitimate AP job.

**[turn-13] R:** Tell me about the close cycle. What does month-end look like for you?

**[turn-14] P:** The last three business days of the month I'm sprinting. I'm trying to get every transaction with a posting date in the closing month coded, approved, and synced to NetSuite before our controller closes the period. We close on the fourth business day. So my deadline is the third — and that's a stretch, because submitters keep adding transactions through the very last day.

**[turn-15] R:** Submitters add transactions on the last day of the month?

**[turn-16] P:** Constantly. Somebody had a lunch on the 30th, they submit it on the 30th at 5 PM, the receipt scan is wrong, I have to chase a memo, and meanwhile I'm trying to close the period. The hardest part of close is the transactions that came in during close.

**[turn-17] R:** Has anyone tried to enforce a cutoff?

**[turn-18] P:** We've talked about it. The problem is — you can't really stop a submitter from submitting on the 30th. If they had a legitimate expense on the 30th, that's the date that has to go on it. So we just absorb it.

**[turn-19] R:** Tell me about the NetSuite sync. Is that working?

**[turn-20] P:** Mostly. The sync runs twice a day. The thing that breaks it is new categories or new cost centers — anything that hasn't been mapped yet just sits in a "needs mapping" bucket and doesn't sync. I check the error bucket every morning. If I miss a day, things back up.

**[turn-21] R:** Have you ever missed?

**[turn-22] P:** Once. April. I was out sick for three days, came back, the error bucket had about a hundred transactions in it because we had launched a new clinic with a new cost center and nobody had set up the mapping. So I had a hundred-transaction backlog on top of my regular work. Took me two days to recover.

**[turn-23] R:** What would have helped there?

**[turn-24] P:** Email me when something hits the error bucket. Right now I have to go look. If I'd gotten an email on day one of being out sick, I would have asked someone to cover. Instead it just piled up.

> [Note: fourth person this wave saying the same thing about proactive sync-error alerts. Pattern is now extremely well-established.]

**[turn-25] R:** Tell me about the audit-log side. You mentioned NetSuite — what about the Outlay audit trail itself?

**[turn-26] P:** I rely on it. When I need to know who approved a transaction and when, the audit log gives me that. When the auditors come in once a year and pull a sample, I'm pulling audit-log entries to satisfy their request. It's good.

**[turn-27] R:** Anything missing?

**[turn-28] P:** I'd want a search. Right now if I want to find "every transaction where the memo was changed after first submission," I can't really query that. I'd have to look transaction by transaction. So I just don't do it. But it's the kind of thing that would help me find patterns of behavior I should be paying attention to.

**[turn-29] R:** Tell me about policy. What's clear, what's gray?

**[turn-30] P:** Healthcare adds a layer. We have specific rules about patient-facing spending — things you can and can't expense if a patient is involved. Most submitters don't think about it. They take a doctor and a referring physician out to lunch and code it as "Client Meals," and I have to recategorize it because the rules are different. There's also the HIPAA piece — we can't have patient identifiers in memos. People put them in memos. I redact.

**[turn-31] R:** You're redacting patient identifiers from expense memos?

**[turn-32] P:** I am. I have to. If a memo says "lunch with Patient X to discuss follow-up care," that's a problem. I rewrite the memo. It's part of the job. Not a thing Outlay knows about.

> [Note: HIPAA-redaction workflow is its own thing — not a v1 product feature but worth surfacing for the healthcare segment story.]

**[turn-33] R:** Tell me about Concur. You said you came from there.

**[turn-34] P:** Concur was — okay, the AP side of Concur was actually pretty good. Strong workflow, deep audit trail, mature integrations. The submitter side was a disaster, which is why we moved. But I'll be honest — some of what Concur did for me at AP, Outlay doesn't quite do yet. The bulk-edit features in particular. On Concur I could code fifty similar transactions in one go. On Outlay it's one at a time, mostly.

**[turn-35] R:** That's a real productivity gap.

**[turn-36] P:** It is. I think it's the single biggest thing that would speed up my close. Let me select twenty transactions, all in the same category at the same merchant, and code them all at once.

**[turn-37] R:** Magic wand for one fix?

**[turn-38] P:** Bulk-edit. By a mile.

**[turn-39] R:** Second wish?

**[turn-40] P:** Email alert when something hits the sync-error bucket. And — okay, a third — a requirement that every transaction over fifty dollars has a memo at submit time. Stop letting submitters skip the field. Half my detective work disappears.

**[turn-41] R:** Thank you, Hattie. This was really useful.

---

**Researcher post-notes (Maya, 2025-06-30):** GEM landed in [turn-10] — "Garbage in, garbage out. If the submitter doesn't put a memo, I'm playing detective." This goes into the AP persona doc as an anchor. Hattie is the fourth interview this wave to ask for proactive sync-error alerting — pattern is overdetermined at this point. Strong asks for bulk-edit ([turn-36], [turn-38]) — note that Concur had this and Outlay does not, which is going to come up again as we talk to other Concur refugees. HIPAA-redaction workflow in [turn-30]–[turn-32] is a healthcare-vertical issue worth a deeper dive in a future study; not something to action now but to file away. The audit-log search ask in [turn-28] is one of the more sophisticated requests we've heard — Hattie is power-user-grade.
