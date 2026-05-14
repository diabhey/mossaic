# New-Customer Onboarding Drop-off Survey, Q2 2026

**Researcher:** Diego Alvarez
**Survey window:** 2026-04-01 to 2026-05-08
**Respondents:** 142 customers in their first 30 days (response rate 38%)
**Channels:** in-app prompt + email follow-up
**Filed:** 2026-05-10

---

## Headline finding

**Day 14 is the single highest drop-off point** in the new-customer journey. 23% of survey respondents reported considering switching back to their previous expense tool during their second week, citing three repeat pain points.

## The three pain points (ranked)

### 1. "Where is my reimbursement?" (n=51, 36% of respondents)

New employees submit their first reimbursement, often for their own equipment purchases, see "approved," and then have no signal about when the money will arrive. Several reported putting the cost on their personal credit card and panicking about statement due dates.

> "I have no idea when it's going to actually hit my bank account... My statement is due in 12 days." [survey free text, matches verbatim of S3-09]

### 2. Card declined unexpectedly (n=39, 27%)

The default card spend limit at issuance is below the threshold for common first-week purchases such as vendor lunches, equipment, and conference travel. New employees described declined transactions in front of clients or vendors, with no in-app explanation of why.

> "It declined in front of four people from my team. I just used my personal card and made a joke about the new card system." [S3-09]

### 3. Receipt scanner read the wrong vendor (n=29, 20%)

Mostly during the first week of use, before the user has built any trust in the auto-extraction. First-impression damage is durable: users who hit an OCR misread in week 1 report 2.3x more friction in the survey overall versus those who didn't.

> "It picked Starbucks even though the photo was clearly an Italian place." [S3-09]

---

## What participants liked

- Card arrival speed (mentioned by 64% as a positive)
- Slack reminders (49%)
- Visual design and overall feel (37%)

## What we tried that did and didn't help

- The 3-day "first reimbursement check-in" email cut "where is my money" support tickets by 22% in the test cohort.
- Adding a "tip: verify the extracted amount" banner did NOT move misread-related tickets. People dismiss banners.

---

## Recommendations

1. **Ship a reimbursement timeline tracker.** Submitted → Approved → Scheduled → Paid, with a target date. Modeled as the single biggest 30-day NPS lift available.
2. **Raise default first-30-days spend limit**, with policy-team safeguards. Or push admins to set limits before first use, with a hard prompt during setup.
3. **OCR confidence affordance during first 5 captures.** Stronger signal that the user needs to verify, since first-impression damage is durable.

---

## Methodology note

This is a self-report survey, not behavioral data. The "considered switching" number should be read as an attitudinal signal, not a churn predictor. Cross-reference with the actual Q2 retention dashboard for the conversion read.

---

*@diego — filed in #mossaic-knowledge for cross-team reference.*
