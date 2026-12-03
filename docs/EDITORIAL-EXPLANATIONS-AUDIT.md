# Phase 5 — Editorial audit: placeholder explanations (separate from Bracket work)

Branch `editorial/placeholder-explanations-audit` (from `origin/main`). **No catalog content was
modified and no publication status changed.** Drafts live in
`docs/editorial-explanation-drafts.json` as review material only.

## Inventory (verified on current main's catalog)

| Subject | Genuine explanations | Placeholder ("See the official answer key booklet.") |
|---|---|---|
| English | 0 | **1,000** (8 books × 125) |
| Mathematics | 0 | **1,000** (8 books × 125) |
| Future Tech | 250 | 0 |
| **Total** | **250** | **2,000** |

- Every placeholder sits in the `explanation` field of its question; on this main baseline the
  question-level `explanationAvailable` flags still read true (the D-23/M2 flag correction lives in
  the unmerged PR #114 / cluster PR #121 — when that lands, these questions are honestly hidden
  rather than shown as teaching material).
- No non-placeholder English/Maths explanation text exists to salvage: the placeholder is the only
  text present, so nothing genuine was mixed in or lost.
- Alignment: placeholders carry no question-specific content at all, so there is no mis-aligned
  genuine explanation to repair — the gap is absence, not corruption.

## Drafts produced — 64, machine-verified only

Method: a script recomputes the answer exactly (fraction/integer arithmetic, HCF, LCM, percentage,
squares, factor counts, primes-in-range, divisibility, prime factorisation) and writes a draft
**only when the recomputed answer matches the stored key**. Each draft states the working and the
correct option, and is marked `draft_machine_verified_needs_human_review`.

- Coverage: 64 of 2,000 (Mathematics Classes 3–8 mostly; simple verifiable items).
- Guard test (`lib/portal/explanation-drafts.test.ts`): drafts match stored keys, still unapplied
  (catalog still shows the placeholder), Mathematics-only.
- These drafts were **not** written into `content/portal/catalog.json`. Applying them is an Owner
  decision after human review of wording/level.

## Flagged for subject-expert writing — 1,936

Everything else needs a human: all 1,000 English items (grammar/vocabulary/comprehension reasoning),
~936 Mathematics word problems, geometry, data-handling and reasoning items whose explanation
requires pedagogy, not just computation. Recommended workflow: subject teachers draft per
book (125/book), a second teacher verifies the key independently, then an authorized PR flips
`explanationAvailable` per test only when all 25 explanations are genuine — at which point the
D-23 gate lets those tests be published again.

## Not done, deliberately

- No fabricated or template-guessed explanations for unverifiable items.
- No catalog edits, no `explanationAvailable` flips, no publication changes on this branch.
