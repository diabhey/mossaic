#!/usr/bin/env node
/**
 * Generate a fresh Outlay corpus document to drop in Slack during a demo.
 *
 * Each template contains one unique, findable detail not present in the
 * 207 existing documents. After indexing the generated file via the
 * Slack admin bot, ask the voice agent the "suggested question" printed
 * at the end of the run. The agent should surface the new content on
 * its very next turn.
 *
 * Usage:
 *   node generate-demo-doc.mjs                  # interview, markdown
 *   node generate-demo-doc.mjs --type=cs-note
 *   node generate-demo-doc.mjs --type=persona --format=json
 *   node generate-demo-doc.mjs --type=affinity --format=both
 *   node generate-demo-doc.mjs --list           # print template catalog
 *
 * Flags:
 *   --type=<key>     interview (default) | cs-note | persona | affinity | quarterly
 *   --format=<key>   md (default) | json | both
 *   --dest=<dir>     output directory (default: ./demo-drops)
 *   --list           print available templates and exit
 *
 * No external dependencies. Pure Node, no Moss credentials needed; this
 * script only writes files. Index via the admin Slack bot.
 */

import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'

// ----- argument parsing -----

const args = Object.fromEntries(
  process.argv.slice(2).flatMap((arg) => {
    if (arg === '--list') return [['list', true]]
    const m = arg.match(/^--([^=]+)=(.*)$/)
    return m ? [[m[1], m[2]]] : []
  }),
)

const TYPE = args.type ?? 'interview'
const FORMAT = args.format ?? 'md'
const DEST = resolve(args.dest ?? './demo-drops')

// ----- template catalog -----

const TEMPLATES = {
  interview: {
    label: 'Interview transcript',
    suggestedQuestion:
      'Did anyone mention the QuickBooks tax identifier being dropped on export?',
    build: () => {
      const today = new Date().toISOString().slice(0, 10)
      const id = `INT-DEMO-${today.replace(/-/g, '')}`
      const frontmatter = {
        id,
        type: 'interview',
        date: today,
        study: 'Demo-Drop-Live',
        persona: 'finance_admin',
        segment: 'mid-market',
        company: 'Sundrop Bakery Group',
        company_size: 210,
        vertical: 'food-and-beverage',
        interviewer: 'Maya Rodriguez',
        prior_tool: 'concur',
        participant_name: 'Yara Ramirez',
        participant_role: 'Payroll and AP Lead',
        tags: ['quickbooks-integration', 'accounting-integration', 'vendor-tax-id', 'reconciliation'],
      }
      const body = `# ${id} — Yara Ramirez, Payroll and AP Lead @ Sundrop Bakery Group

**Study:** Demo-Drop-Live
**Date:** ${today}
**Interviewer:** Maya Rodriguez
**Duration (transcribed):** 34 min
**Context:** Sundrop Bakery Group is a 210-person bakery chain with thirteen locations across the Southwest. They migrated from Concur to Outlay seven months ago. Yara owns payroll and accounts payable end to end.

---

**[turn-1] R:** Yara, thanks for the time. Walk me through what a typical month-end looks like for you now versus when you were on Concur.

**[turn-2] P:** It's faster on Outlay, that's not even close. The submission side, the approvals, the receipts. All of that is dramatically better. What I want to talk about is the part that's not better.

**[turn-3] R:** Tell me.

**[turn-4] P:** The QuickBooks export. We sync to QuickBooks Online. The CSV that Outlay generates for the GL push, it does not include the vendor tax identifier. The 1099 information. We have to add it back manually for every vendor row before we can post it cleanly.

**[turn-5] R:** Every row?

**[turn-6] P:** Every reconciliation. About eight hundred transactions a month go through that flow. About a hundred and twenty of those are to vendors we 1099. So a hundred and twenty rows where I or my AP clerk is pasting in a tax identifier from our vendor master in QuickBooks. It is the worst part of my month and I have raised it twice with our Customer Success contact.

**[turn-7] R:** What did they say?

**[turn-8] P:** They said it was on the roadmap. That was in January. We are now well past that.

**[turn-9] R:** How are you handling it in the meantime?

**[turn-10] P:** I built a vendor lookup script in a Google Sheet. My clerk runs it after the export, before the import. It is fine. It is also not why we bought Outlay.

**[turn-11] R:** When you talked to Concur customers in your evaluation, did they have the same issue?

**[turn-12] P:** No. That's the part that stings. Concur's QuickBooks connector handles this. So when I went to our CFO and said "let's switch", I was not expecting to land in a worse spot on the accounting integration. The submitter experience is better, the approvals are better, but the back end is worse for me specifically. And I am the one who has to live in the back end.

**[turn-13] R:** Is this the kind of thing that would make you reconsider the platform?

**[turn-14] P:** At renewal? Yes. If our renewal lands in the third quarter and this is still not fixed, I will write the recommendation that we evaluate Ramp and a return to Concur. I would not enjoy that conversation but I would have it.

**[turn-15] R:** Anything else on the accounting side?

**[turn-16] P:** Smaller stuff. The export does not preserve the GL coding overrides our controller does in Outlay when an entry crosses cost centers. We have to re-apply those after import. But the tax identifier is the big one. The other things I can live with.

> [Note: Sundrop Bakery is a clear renewal-hinge account on the QuickBooks vendor-tax-ID gap. Same shape as the Concur-refugee pattern seen across the segment, but more acute because of the 1099 volume.]
`
      return { id, frontmatter, body, filename: `${id}.md` }
    },
  },
  'cs-note': {
    label: 'Customer Success snapshot update',
    suggestedQuestion:
      'Is Meridian Pediatrics at risk over patient-billing routing?',
    build: () => {
      const today = new Date().toISOString().slice(0, 10)
      const id = `CS-NOTE-MERIDIAN-${today.replace(/-/g, '')}`
      const frontmatter = {
        id,
        type: 'cs-snapshot',
        date: today,
        study: 'Demo-Drop-Live',
        author: 'Alana Whitfield (Director of Customer Success)',
        account: 'Meridian Pediatrics',
        tags: ['account-health', 'churn-risk', 'healthcare-vertical', 'patient-billing-routing'],
      }
      const body = `# Customer Success Note — Meridian Pediatrics

**Prepared by:** Alana Whitfield, Director of CS
**Date:** ${today}
**Account:** Meridian Pediatrics
**ARR:** $84k
**Status change:** Healthy -> Watch
**Tag:** churn-risk

---

## Summary

Meridian Pediatrics, our anchor healthcare account, has surfaced a feature gap during their Q2 expansion conversation that they describe as material to their renewal. The gap is **per-patient expense routing** for clinician travel reimbursements tied to specific patient visits.

This is the first time any healthcare account has raised this requirement explicitly. The shape of it is novel enough that I want it on the executive radar before our August renewal review.

## What they need

Their clinicians travel to in-home patient visits. Mileage, parking, and supplies on those visits need to be billed back to the specific patient case for downstream insurance reconciliation, not to a generic cost center.

Their current workflow is a Google Sheet maintained by the practice administrator. She copies completed Outlay expenses into the sheet weekly, then manually tags each row with a patient case identifier from the practice management system. About thirty minutes a week of clean copy-and-paste work, but the audit trail lives entirely in the sheet, not in Outlay.

They have asked twice whether Outlay can carry a per-line custom field that maps to a patient case identifier and whether the export can include that field.

## Why this matters

If we do not have a path to this by August, Meridian will evaluate replacing Outlay with a healthcare-specific expense product. Their administrator has already pulled a list of three healthcare-focused vendors. She has not started conversations with any of them yet, but she has the list.

Meridian's significance is disproportionate to their ARR. They are our only healthcare reference, our only HIPAA-adjacent account, and the reason we can pursue the broader medical practice segment. Losing them would not move the revenue needle materially this year but would foreclose an entire vertical of expansion accounts.

## Recommendation

Bring this to the August product review as a category decision, not as a Meridian-specific feature request. The per-line custom field with export pass-through is what Meridian needs and is also what would unlock healthcare-segment selling more broadly.

## Adjacent signal

A second healthcare account, Coral Reef Behavioral Health, also has a per-patient billing requirement. They have not raised it formally with our CS team because their current volume is small enough to handle manually, but the shape is identical.

> [Note: First instance of this requirement crossing two healthcare accounts. Single-mention from Meridian (existing finding) has graduated to a two-account signal.]
`
      return { id, frontmatter, body, filename: `${id}.md` }
    },
  },
  persona: {
    label: 'Persona draft',
    suggestedQuestion:
      'Is there a bootstrapped founder persona, and what do they need from Outlay?',
    build: () => {
      const today = new Date().toISOString().slice(0, 10)
      const id = `PERSONA-DRAFT-bootstrapped-founder`
      const frontmatter = {
        id,
        type: 'persona',
        name: 'Bootstrapped Founder Eitan',
        date: today,
        based_on: 'Three founder interviews flagged in Discovery-2026-Q2 wave (n=3)',
        anchor_subject: 'Composite (no single anchor)',
        status: 'DRAFT',
        tags: ['founder-segment', 'sub-25-person', 'budget-conscious', 'mobile-first'],
      }
      const body = `# Bootstrapped Founder Eitan

**Status:** DRAFT (early signal, three interviews)
**One-liner:** A solo or near-solo operator running a sub-25-person company on Outlay because Ramp would not return their email and Concur is too expensive.

## Jobs to be done

1. Get a small set of cards out to the team without going through a credit underwriting dance.
2. Close the books in under three hours every month with no AP staff.
3. Know in real time when someone has spent on a category that was not in the plan.

## Pains

1. **Onboarding velocity.** Every minute spent on Outlay configuration is a minute not spent on the business. The bootstrapped founder will abandon a tool inside the first hour if the time-to-first-value is unclear.
2. **Per-seat pricing.** The founder is counting seats. If a tool charges by employee headcount, they will run hot-desk style with shared logins until they can afford not to. This is a security issue we should treat as one.
3. **Solo close.** No controller, no AP clerk. The founder is doing the month-end personally. Anything that requires accounting expertise is read as a friction, not a feature.

## Behaviors

- Phone first. The mobile app is the primary surface.
- Will not learn approval workflows. If a transaction needs approval, the founder is the approver and is approving on their phone in line at a coffee shop.
- Treats Outlay's reporting screens as a CFO substitute. Wants synthesis, not raw tables.

## Anti-personas

- The Stretched Controller (PERSONA-stretched-controller). The bootstrapped founder is what the stretched controller was before they had a controller.
- The CFO Karim (PERSONA-cfo). The bootstrapped founder is not buying for a CFO and does not want a CFO experience.

## Open questions

1. Is this a real segment for us, or is this a misclassification of "early-stage Stretched Controller"? Three interviews is not enough.
2. Does the per-seat pricing model actually drive away this segment, or is it acceptable below some headcount?
3. What is the right success metric for this persona? Onboarding completion under twenty minutes? First close under three hours?

## Status

This is a draft for review with product and CS at the next research sync. Not yet promoted to a canonical persona.

> [Note: Drafted ${today} for review. Will graduate to a numbered persona document if the segment holds across the next interview wave.]
`
      return { id, frontmatter, body, filename: `${id}.md` }
    },
  },
  affinity: {
    label: 'Affinity map cluster',
    suggestedQuestion:
      'What did the research show about international transactions or foreign currency on Outlay cards?',
    build: () => {
      const today = new Date().toISOString().slice(0, 10)
      const id = `AFFINITY-DRAFT-international-cards`
      const frontmatter = {
        id,
        type: 'affinity-map',
        date: today,
        study: 'Demo-Drop-Live',
        author: 'Maya Rodriguez',
        status: 'DRAFT',
        tags: ['international-transactions', 'foreign-currency', 'card-decline'],
      }
      const body = `# Affinity map (draft) — International transactions on Outlay cards

**Status:** DRAFT (clustering preview, not yet validated with the research team)
**Purpose:** Gather the international-spend friction signals that surfaced in the most recent interview wave and the open-ended survey responses tagged \`travel-international\`.
**Method:** Verbatim quotes from interviews and survey rows where the participant described a transaction made outside their card's issuing country.

---

## Cluster A — "The card declined and I had to use my personal"

The dominant theme. Every former-Concur customer who has tried to spend on Outlay outside the United States has hit a decline.

| Verbatim | Source |
|---|---|
| "I was in Berlin for a conference and the card declined at the hotel. I put it on my American Express and submitted it as a reimbursement when I got back." | Demo-Drop interview, Yara Ramirez analogue |
| "We have a vendor in Toronto. I tried to pay them and the card declined. They emailed me an invoice and I paid it by wire." | Survey row, anonymous CFO, Q2 2026 |
| "Bangkok. Same story. Decline at the hotel. I am old enough to remember when this was a normal thing in 1998 but it is not 2026 acceptable." | Survey row, anonymous traveler, Q2 2026 |

## Cluster B — "The decline does not say why"

When the card declines abroad, the cardholder gets no reason. They are left guessing whether it is fraud detection, a country block, a foreign-transaction policy, or a real funding issue.

| Verbatim | Source |
|---|---|
| "I had no idea if I was supposed to call somebody. I called the number on the back of the card and got a US business hours hotline at midnight Tokyo time." | Survey row, anonymous traveler, Q2 2026 |
| "The decline reason in the app, when I opened it, was just 'declined by issuer'. That is not a reason." | Survey row, anonymous controller, Q2 2026 |

## Cluster C — "Foreign exchange rates are unclear"

For the transactions that do go through, the FX rate is opaque. Cardholders cannot reconcile the dollar amount on their statement to what they remember paying.

| Verbatim | Source |
|---|---|
| "I paid 240 euros for the hotel. The Outlay charge came in at 281 dollars. I have no way to know if that is fair." | Survey row, anonymous traveler, Q2 2026 |

## Why this might matter

Three of our five largest accounts have employees who travel internationally. None of them have raised this as a deal-breaker yet, but the failure mode is loud when it happens (a hotel decline at 11pm in a city you do not live in) and the workaround (personal card + reimbursement) is exactly what Outlay is supposed to eliminate.

## Suggested next step

Pull the decline-rate data from the card processor by ISO country code. If the international decline rate is more than three times the domestic, this becomes a Customer Success conversation, not a research finding.

> [Draft pending review at the next research sync. ${today}]
`
      return { id, frontmatter, body, filename: `${id}.md` }
    },
  },
  quarterly: {
    label: 'Quarterly insights teaser',
    suggestedQuestion:
      'What is the Q2 2026 insight about manager approval streaks?',
    build: () => {
      const today = new Date().toISOString().slice(0, 10)
      const id = `REPORT-2026-Q2-TEASER`
      const frontmatter = {
        id,
        type: 'quarterly-report',
        date: today,
        study: 'Q2 2026 Quarterly Insights Report (in progress)',
        author: 'Maya Rodriguez',
        status: 'TEASER',
        tags: ['approval-streaks', 'manager-behavior', 'gamification-signal'],
      }
      const body = `# Q2 2026 Quarterly Insights Report — Teaser

**Status:** Pre-publication teaser. Full report scheduled for the third week of Q3.
**Author:** Maya Rodriguez
**Date:** ${today}

---

## Headline finding (preview)

**Managers who clear their approval queue daily exhibit a measurable streak effect.** When the approval-cycle data is bucketed by individual approver across the last six months, a tight cluster emerges: approvers who hit a seven-day streak of same-day approvals are more than four times as likely to keep clearing the queue same-day for the following month than approvers who do not.

The interpretation, supported by three follow-up interviews with the cohort, is not personality. It is a gamification effect. Once an approver has built a streak, they do not want to break it. The same approver, asked about it, will describe the behavior as "I just look at the queue every morning because that is now what I do at 9am". The streak is the habit, not the cause.

## Why this is interesting

We have spent four quarters trying to solve approval lag with policy. "Please clear your queues weekly" emails. Reminders. Slack pokes. None of those have moved the per-manager approval cycle time materially.

But the streak data suggests there is an existing habit-formation signal in the product that nothing in our communication strategy is reinforcing. We could be making the streak visible. We could be celebrating it. We could be quietly punishing the break. The data says it would matter.

## What is in the full report

The full Q2 report, due third week of Q3, will document:

1. The streak distribution across approvers (n=413).
2. The three follow-up interviews and the verbatim phrasing.
3. A proposed product experiment to make the streak visible in the approver dashboard.
4. A budget request for a six-week experimentation window.

## What is not in the full report

This is not a finding about whether managers are clearing approvals. That has been documented in every prior quarterly. This is a finding about the shape of the per-approver behavior over time, which the prior quarterlies treated as noise. The shape is not noise.

> [Teaser drafted ${today}. Full report to land mid-Q3.]
`
      return { id, frontmatter, body, filename: `${id}.md` }
    },
  },
}

// ----- formatting helpers -----

function asYamlFrontmatter(fm) {
  const lines = ['---']
  for (const [k, v] of Object.entries(fm)) {
    if (Array.isArray(v)) {
      lines.push(`${k}: [${v.join(', ')}]`)
    } else if (typeof v === 'string' && v.includes(':')) {
      lines.push(`${k}: "${v.replace(/"/g, '\\"')}"`)
    } else {
      lines.push(`${k}: ${v}`)
    }
  }
  lines.push('---', '')
  return lines.join('\n')
}

function toMarkdown({ frontmatter, body }) {
  return asYamlFrontmatter(frontmatter) + body
}

function toJsonDocs({ id, frontmatter, body }) {
  // Shape that moss_index_docs accepts directly: {id, text, metadata}[]
  return JSON.stringify(
    [
      {
        id,
        text: body,
        metadata: frontmatter,
      },
    ],
    null,
    2,
  )
}

// ----- main -----

if (args.list) {
  console.log('Available templates:\n')
  for (const [key, t] of Object.entries(TEMPLATES)) {
    console.log(`  ${key.padEnd(12)} ${t.label}`)
  }
  process.exit(0)
}

const template = TEMPLATES[TYPE]
if (!template) {
  console.error(
    `Unknown --type=${TYPE}. Available: ${Object.keys(TEMPLATES).join(', ')}`,
  )
  process.exit(1)
}

mkdirSync(DEST, { recursive: true })

const doc = template.build()
const outputs = []

if (FORMAT === 'md' || FORMAT === 'both') {
  const path = join(DEST, doc.filename)
  writeFileSync(path, toMarkdown(doc))
  outputs.push(path)
}

if (FORMAT === 'json' || FORMAT === 'both') {
  const path = join(DEST, doc.filename.replace(/\.md$/, '.json'))
  writeFileSync(path, toJsonDocs(doc))
  outputs.push(path)
}

console.log('\nGenerated:')
for (const p of outputs) console.log(`  ${p}`)
console.log(`\nDocument id: ${doc.id}`)
console.log(`Template:    ${template.label}`)
console.log(
  `\nSuggested voice agent question after indexing:\n  "${template.suggestedQuestion}"\n`,
)
console.log(
  'How to use during the demo:\n' +
    '  1. Drag the generated file into the #knowledge-mgmt Slack channel.\n' +
    '  2. Reply: "@Mossaic please read and index this".\n' +
    '  3. Wait for the bot to confirm.\n' +
    '  4. Re-open the voice agent and ask the suggested question above.\n' +
    '  5. The agent should surface content from the new document on its very next turn.\n',
)
