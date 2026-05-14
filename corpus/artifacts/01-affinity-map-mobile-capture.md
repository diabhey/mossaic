# Affinity Map: Mobile Receipt Capture v2

**Study:** S1 — Mobile Receipt Capture v2 Usability
**Synthesis by:** Maya Chen, Senior UX Researcher
**Sessions analyzed:** S1-01 through S1-12 (n=12)
**Date:** 2026-03-04
**Distribution:** Product, Design, Mobile Engineering

---

## How to read this doc

Each cluster below is a recurring theme that surfaced across at least 4 of the 12 sessions. Quotes are direct, lightly cleaned for disfluencies. Session IDs in brackets so you can trace back to raw transcripts. Themes are ordered by severity, not by frequency.

---

## Cluster 1 — Receipt scanner accuracy is the #1 trust killer

This came up in 9 of 12 sessions, including 4 where it was unprompted. Participants almost never trust the scanned amount on first glance anymore.

> "It pulled the amount as $48. Just $48. Not 487." [S1-04, Sofia R., AE]

> "The app said it was, like, $1.27, which is obviously wrong because no Uber is $1.27." [S1-04]

> "The amount has been wrong twice. Once it picked up the subtotal instead of the total with tip. Once it had a totally weird number, like $13.42 when the receipt was $43.12. I think it was reading upside down." [S3-09, Jin P., engineer]

**Behavioral signal:** users have developed a habit of staring at the auto-extracted total before submitting. Three participants described this as "training" themselves to verify. The product promise of "snap and forget" is broken for road warriors.

**Frequency by persona:** Employee ICs report 1-2 misreads per week. Managers seeing downstream errors report 5-10 per month across their team's submissions.

---

## Cluster 2 — Offline + post-flight = data loss

Five of the twelve participants had lost receipts on flights or at hotels with bad wifi. This is not a minor edge case for AEs and CSMs.

> "I lost five receipts on the way back from Singapore... the photos are gone." [S1-04]

> "Now I just take screenshots in iOS and deal with it the next day, which is dumb because the app is literally for that." [S1-04]

**Workaround pattern:** Frequent travelers have abandoned the mobile app for travel sessions and rebuilt their flow around iOS notes / screenshots / native camera roll. This is a regression to behavior pre-Outlay.

---

## Cluster 3 — Policy warnings have lost meaning

Eight participants mentioned the in-app policy warnings as annoying, condescending, or ignored. None changed a behavior because of one.

> "The little popup feels like a disappointed teacher." [S1-04]

> "I dismiss them all. Probably some are real and I'm not even reading them anymore." [S1-04]

> "Most of the flags are noise." [S5-07, Devon W., engineering manager]

**Risk:** Boy-who-cried-wolf effect is well-developed. Real compliance signals are now invisible to most users.

---

## Cluster 4 — No one looks at submission status after submit

Of the 12 participants, only 1 reported ever returning to a submitted expense to check its status. The submission is fire-and-forget for most, which means downstream delays (sync, reimbursement) are invisible until they become problems.

---

## Recommended next steps

1. **Investigate OCR confidence threshold.** Surface a "double-check this" affordance when extraction confidence is low, inline at the capture screen rather than as a dismissable banner.
2. **Offline-first capture queue.** Save the photo and the typed amount locally; sync when reconnected. Stop losing artifacts.
3. **Rewrite policy warning copy and add per-user dismiss memory.** Treat warnings as a budget, not a guarantee.
4. **Post-submission status badge.** Visible by default on the home screen. Closes the perception gap on "where did my expense go."

---

*Filed in #mossaic-knowledge by @maya for indexing.*
