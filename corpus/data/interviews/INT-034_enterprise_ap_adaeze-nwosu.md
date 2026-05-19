---
id: INT-034
type: interview
date: 2026-03-18
study: Post-Launch-2026-Q1
persona: ap
segment: enterprise
company: Atlas Federated Insurance
company_size: 1500
vertical: financial services
interviewer: Maya Rodriguez
prior_tool: concur
participant_name: Adaeze Nwosu
participant_role: Senior AP Specialist
tags: [month-end-close, accounting-integration]
---

# INT-034 — Adaeze Nwosu, Senior AP Specialist @ Atlas Federated Insurance

**Study:** Post-Launch-2026-Q1
**Date:** 2026-03-18
**Interviewer:** Maya Rodriguez
**Duration:** 42 min
**Context:** Adaeze is the senior AP specialist at Atlas Federated, the 1,500-person regional insurer where Hassan El-Sayed ([[INT-025]]) is CFO. She manages the QuickBooks-side sync queue for all of Outlay's transactions across Atlas's twelve branches. Came from Concur.

---

**[turn-1] R:** Adaeze, thank you for the time. Could you walk me through what a normal day looks like?

**[turn-2] P:** Of course. I'm at my desk by seven-thirty. The very first thing I do is pull the previous day's sync log from Outlay to QuickBooks. I look at three numbers: how many transactions came across, how many synced cleanly, how many landed in the exception queue. On a good day the exception queue is single digits. On a bad day it's forty, fifty, sometimes worse.

**[turn-3] R:** What kinds of things land in the exception queue?

**[turn-4] P:** Most common is a missing GL mapping — Outlay categorized a transaction under a code that doesn't match a live account in QuickBooks. That happens when someone in finance adds a new category in Outlay without telling me to add the mirror in QuickBooks. Second most common is a duplicate — same transaction tries to sync twice, usually because someone re-submitted after editing. Third is a currency thing — we have a small Canadian operation and the conversion handling is occasionally weird. Those are the big three.

**[turn-5] R:** How long does it take you to work through a normal exception queue?

**[turn-6] P:** Maybe ninety minutes on a clean day. On a close day, four or five hours, because I can't move on until they're cleared.

**[turn-7] R:** Tell me about a recent bad day.

**[turn-8] P:** Last close. February 28th. The sync ran at midnight as it always does, and when I came in on March 1st there were two hundred and twelve transactions sitting in the exception queue. Two hundred and twelve. The cause was an Outlay-side schema change on one of the merchant-category mappings that hadn't been mirrored to our integration config. So basically every transaction at certain types of medical-clinic merchants — and we have a fair number of those because we're an insurance company — bounced.

**[turn-9] R:** What did you do?

**[turn-10] P:** I emailed support at 6:47 AM. Then I started manually re-mapping the rejected transactions, because I couldn't wait for the answer — close was active and the controller was already asking me where things stood. I worked through them one by one until support replied at like 10:30 with a bulk fix. By then I'd hand-corrected about ninety of them. The remaining hundred and twenty-two got fixed by the bulk script. We cleared the queue by end of day but I was a mess.

**[turn-11] R:** That sounds genuinely awful.

**[turn-12] P:** When QuickBooks sync breaks at month-end, that's the day I learn new swears.

> [Note: AP persona anchor. Verbatim. This is the line to lift into the AP persona doc.]

**[turn-13] R:** [laughs] That's the most accurate description of AP I've ever heard. Have you had a conversation with Outlay about preventing this?

**[turn-14] P:** I have. Our CSM is great. We had a long call after the February incident. The ask I keep making is — tell me before you change anything on your side that affects the schema. Don't push a merchant remapping into production without a heads-up. I would happily test it in our sandbox first.

**[turn-15] R:** Has that happened — the heads-up?

**[turn-16] P:** It's gotten better. Earlier last year there was zero communication. Now I get a Slack message from our CSM when something is shipping that might touch us. It's not consistent — it's our CSM personally being on top of it, not a process. So if she's on vacation, I'm flying blind.

**[turn-17] R:** What would a real version of that look like?

**[turn-18] P:** A formal release-notes feed for integration changes, separate from the product release notes. Filtered to just the stuff that affects sync — schema changes, merchant remappings, new categories, deprecated fields. I'd subscribe and I'd actually read every one. Right now the general release notes are a marketing document and the useful stuff is buried.

**[turn-19] R:** Let me ask about the mobile v2 launch in January. Has that affected your work at all?

**[turn-20] P:** Indirectly, but yes. Receipt quality is way up. The scan errors I used to chase — wrong totals, wrong dates, wrong merchant — are noticeably down. Maybe a forty percent reduction in the kind of cleanup work I'd do on receipt mismatches. So my queue feels lighter on the receipt side.

**[turn-21] R:** Anything negative from the launch?

**[turn-22] P:** Approvals are slower, which I hear from my controller. Doesn't directly hit my work — I don't approve — but it bleeds into close timing because if approvals are slow, the GL entries can't be locked. So I'm working with stale data later in the month than I used to.

**[turn-23] R:** Tell me about the NetSuite — sorry, you're QuickBooks. About the QuickBooks integration generally. Has it gotten better over the time you've used it?

**[turn-24] P:** Slowly. The bulk-edit features have gotten better — I can correct fifty miscoded transactions in a few clicks instead of one at a time. The error messages have gotten more specific, which helps. The reconciliation reporting is still — I export to Excel and reconcile in Excel. The in-product reconciliation view doesn't have the columns I need. So I work around it.

**[turn-25] R:** Is the Excel workaround a problem?

**[turn-26] P:** It's a tax. It's like an hour a week of my time that I could be using on more interesting work. Not a five-alarm thing. But the math has to tie, and Excel is where I'm confident it ties.

> [Note: echo of Priya Ramachandran's "math has to tie" line ([[INT-014]]). AP persona voice is stable across companies.]

**[turn-27] R:** What's on your top-of-list for product asks?

**[turn-28] P:** One — formal integration-changes feed, like I mentioned. Two — better in-product reconciliation view, with the columns we actually need for QuickBooks specifically. Three — a sandbox environment where I can test schema changes before they hit production. We've asked. It's been on a roadmap, I think, but nothing yet.

**[turn-29] R:** Last question — anything I should have asked?

**[turn-30] P:** Maybe just — AP is the last line of defense before something hits the GL. When you talk to product, remind them that every choice they make upstream lands on someone's desk downstream. Usually mine. Make the upstream choices with the downstream in mind.

**[turn-31] R:** That's a perfect closing. Thank you, Adaeze.

---

**Researcher post-notes (Maya, 2026-03-18):** Adaeze is a textbook AP persona voice — precise, procedural, generous with detail. The "learn new swears" line in [turn-12] is the AP persona anchor; it's already referenced in the AP persona doc as the carrier quote, and this interview is its source. The February 28th incident in [turn-8] is concrete and quotable — 212 transactions, schema change, hand-correction, weekend ruined. Strong product asks: integration-changes release-notes feed, in-product reconciliation columns matching QuickBooks need, sandbox for schema testing. Note also the v2 spillover in [turn-20] — Adaeze independently confirms ~40% reduction in receipt-cleanup work, useful evidence for the mobile-v2 net-win story even as controllers complain about approvals.
