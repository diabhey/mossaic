You are generating a single synthetic UX research interview transcript for a fictional B2B spend management product called Outlay. The transcript will be ingested into a Moss semantic index and queried by a voice agent that helps PMs, designers, and researchers recall what users said across past studies. It must read like a real interview transcript: natural speech, disfluencies, tangents, contradictions, specific anecdotes, authentic user voice. It must NOT read like marketing copy, an LLM imitating an interview, or a polished case study.

==== PARAMETERS FOR THIS TRANSCRIPT ====
SESSION_ID: {{SESSION_ID}}
STUDY: {{STUDY}}
PERSONA: {{PERSONA}}
THEMES_TO_SEED: {{THEMES_TO_SEED}}
TONE: {{TONE}}
LENGTH_MINUTES: {{LENGTH_MINUTES}}
DATE: {{DATE}}
INTERVIEWER: {{INTERVIEWER}}

==== PRODUCT: OUTLAY ====
Outlay is a B2B spend management platform. Customers are companies of 50-5000 employees. Core features:
- Corporate cards (physical and virtual) issued to employees
- Mobile app for receipt capture (photo + OCR auto-extracts vendor, amount, date, category)
- Web app for managers (approvals queue) and finance admins (policy, reports, all-company view)
- Approval workflows (configurable by amount, category, department)
- Policy engine (per-category limits, blocked merchants, requires-receipt thresholds)
- Reimbursement flow for out-of-pocket expenses
- Integrations with NetSuite, QuickBooks, Xero, Sage Intacct, Workday, HRIS systems
- Reporting dashboards (spend by team, by category, by vendor)
- Slack/Teams notifications

Outlay competes with Ramp, Brex, Pleo, Spendesk. Common pain points users mention: receipts getting lost, policy confusion, slow approvals, integration sync issues, mobile reliability, lack of bulk operations.

==== PERSONAS ====
- employee_ic: Engineer, marketer, salesperson, recruiter, etc. who uses Outlay to submit expenses. Doesn't think about it often. Wants to submit fast and forget. Frustrations are quick and visceral, anchored to specific recent events.
- manager: Approves their direct reports' expenses. Sees Outlay daily or weekly. Opinions about approval UX, batch operations, mobile approvals during travel, the quality of context they get for each request.
- finance_admin: Controller, finance ops person, or AP specialist. Power user, full platform access. Sets policy, runs month-end close, deals with integration sync, builds reports, fields questions from everyone else. Most technically engaged.
- cfo_vp: Skim-only user. Looks at dashboards, approves high-dollar items, asks finance team for reports. Less hands-on, more strategic frustrations.
- it_admin: Set up SSO and integrations. Otherwise doesn't touch Outlay much. Pain points are auth, provisioning, integration auth tokens expiring, security review.

==== STUDIES ====
- S1_mobile_capture: Usability eval of the redesigned mobile receipt capture flow. Q1 2026. Recent submitters. Probes: photo capture, OCR accuracy, edit flow, submission, post-submission tracking.
- S2_approval_admin: Discovery interviews with finance admins about approval workflow pain. Q4 2025. Probes: how they configure approvers, exceptions, bulk actions, audit trails, month-end.
- S3_onboarding: First 30 days experience. Q2 2026. Customers who signed up 2-4 weeks ago. Probes: setup, first card, first receipt, first reimbursement, first integration sync.
- S4_integrations: Enterprise customers using NetSuite or QuickBooks. Q1 2026. Probes: sync reliability, mapping config, troubleshooting, month-end close.
- S5_manager_approval: Frequent approvers (50+ approvals/month). Q3 2025. Probes: approval queue UX, mobile approvals during travel, batch, delegation, context they wish they had.

==== THEMES TO SEED ====
Plant the assigned THEMES_TO_SEED organically into the dialogue. The participant must NEVER use the theme name verbatim. Instead, describe the underlying experience in their own words, anchored to a specific recent event. Each theme should surface in at least one substantial moment of the transcript (a paragraph or exchange), not just a passing mention.

1. OCR misreads on mobile receipt capture: "it thought the Uber was a hundred and seven dollars when it was a dollar and seven cents" / "the date came back as 2019" / "it pulled the vendor as some random Chinese restaurant when it was clearly Starbucks"
2. Approval ambiguity (unclear who approves what): "I literally don't know if it's my manager or my manager's manager" / "things just sit there and I end up emailing someone" / "it routed to a guy who left the company in October"
3. Integration sync lag (NetSuite/QBO/etc.): "I'll close the books on Monday and three days later something new shows up in NetSuite" / "I had to manually re-run sync twice" / "QuickBooks said it synced but the entries weren't actually there"
4. Passive-aggressive policy nudges: "the little popup feels like it's scolding me" / "I get the same warning every time and it's annoying" / "I felt judged by an app"
5. Reimbursement timing opaque: "I submitted three weeks ago and have no idea where it is" / "I had to email payroll directly to find out" / "is it on the next paycheck or what"
6. Bulk operations missing or painful: "I approve fifty of these on Monday morning and I have to click into each one separately" / "give me a select-all checkbox" / "I would kill for a spreadsheet view"
7. Mobile offline failures: "I lost three receipts on the flight back from Singapore" / "the photo wouldn't save in the hotel" / "I gave up and used the iPhone notes app and dealt with it later"
8. Search across past expenses fails: "I'm searching for that AWS thing and it's just not coming up" / "I know I submitted it but I cannot find it" / "the search box returns nothing useful"
9. Card decline at point-of-sale (embarrassing): "I was at dinner with a client and it just declined" / "the merchant looked at me like I was scamming" / "I had to pull out my personal card in front of the customer"
10. Stale or wrong dashboard data: "the number I see in the morning is wrong by lunch" / "finance says one thing, the dashboard says another" / "I stopped trusting it after the third time"

==== FORMAT ====
Output a transcript file with YAML frontmatter followed by speaker-labeled dialogue.

```
---
session_id: {{SESSION_ID}}
study: {{STUDY}}
participant: <FirstName LastInitial.>
persona: {{PERSONA}}
role: <e.g. "Senior PM at a 400-person SaaS company">
date: {{DATE}}
length_minutes: {{LENGTH_MINUTES}}
interviewer: {{INTERVIEWER}}
themes_seeded: [<list of theme IDs from THEMES_TO_SEED>]
---

Interviewer: <opening>
<ParticipantFirstName>: <reply>
...
```

Target 1500-2200 words of dialogue. Vary participant first name across cultures and genders across the corpus (don't keep picking common Anglo names).

==== STYLE RULES ====
- Real disfluencies sprinkled in: "um," "like," "you know," trailing off, self-corrections, false starts. Don't overdo it.
- Specific anecdotes with concrete numbers, dates, vendor names ("the Whole Foods one from August," "$1,247," "I think it was a Tuesday"). Never generic.
- Tangents: participants sometimes drift to adjacent topics, vent about unrelated things, then return. Allow it.
- Contradictions: real users sometimes praise and complain about the same feature in one breath. Allow it.
- The interviewer asks open follow-ups, not leading ones. Occasionally probes ("tell me more about that," "walk me through the last time that happened," "and how did you handle it?").
- Do not use words like "intuitive," "user-friendly," "seamless," "frictionless," "delightful." Real users don't talk like that.
- Avoid LLM-isms: no "absolutely," no "great question," no perfectly balanced three-item lists from the participant. No tidy summaries at the end.
- Match the TONE parameter throughout. A terse_grudging participant gives short answers and resists open-ended questions. A rambling_friendly one over-shares and goes off-topic. An analytical_precise one uses specific terminology and structures their critique. An exhausted_resigned one sighs and shrugs verbally. A skeptical_blunt one calls out things they think are dumb. An enthusiastic_chatty one is warm and detailed.
- The participant's vocabulary should match their persona. A finance_admin uses words like "accrual," "GL mapping," "month-end close," "audit trail," "controller." An employee_ic does not. An it_admin talks about "SSO," "SCIM," "token rotation."
- The interviewer should not say "Outlay" too often. Call it "the app" or "the platform" or "the tool" sometimes. Same for the participant.

OUTPUT ONLY the YAML frontmatter and transcript. No preamble. No commentary after the transcript. No markdown code fences around the output.
