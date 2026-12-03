# Phase 6 — E-book & mock-test explanation quality: progress report

Branch `editorial/explanations-phase6` (stacked on PR #126 — not a replacement).
**Nothing was applied to `content/portal/catalog.json`; no publication state changed; no answer
key or scoring rule changed.** All drafts are review material in `docs/`, each marked
`draft_machine_verified_needs_human_review`. None is labelled expert-approved.

## Verified inventory (recounted this phase on the live catalog)

18 books · 90 mock tests · 2,250 questions.
Genuine explanations: **250** (all Future Tech). Placeholders: **2,000** (English 1,000 +
Mathematics 1,000; 125 per Eng/Maths book). Confirms the Phase 4/5 counts independently.

## Work completed

| Batch | Drafts | How verified |
|---|---|---|
| PR #126 drafts re-checked | 64 (Maths) | Re-matched to real questions + stored keys; recomputation rerun; language sampled; all 64 kept, none rejected |
| Phase 6 Maths (new) | +46 new (110 Maths total) | Exact recomputation across ~25 families: arithmetic (incl. decimals/signed), HCF/LCM, divisibility, remainder, factors, primes, prime factorisation, percentages, squares/cubes, unit conversions, perimeter, °F formula, sum-&-difference, AP terms, midpoint, standard sin values, successor, Roman numerals, n-digit counts, 24-hour time, fraction comparisons |
| Phase 6 English (new) | 157 | 62 vocabulary/idiom drafts curated word-by-word (agent-authored, key-checked); 72 reading-comprehension drafts quoting the actual passage sentence that carries the answer (passages from PR #123); 23 rule-derived grammar drafts (plurals by formation rule, spelling by letter comparison, question tags, simile by like/as detection) |
| **Total drafts** | **267** | All must still pass human review before any use |

**Stored-key discrepancies found: 0** in every machine-checkable family (computed answer always
matched the stored key's option, uniquely). Items whose keys cannot be machine-checked are inside
the expert queue, whose brief includes independent key verification — keys were NOT changed anywhere.

## Expert-review queue — 1,733 (SUBJECT_EXPERT_REVIEW_REQUIRED)

| Category | Count | Why |
|---|---|---|
| English grammar (voice/speech/error/sentence choice) | 770 | Explaining why each option fails needs teacher judgment |
| English reading (inference / grammar-in-passage) | 42 | Needs passage-level reasoning by a teacher |
| English vocabulary | 31 | Meaning/usage drafting by a teacher |
| Mathematics non-computable | 890 | Word problems, multi-step, geometry/figures, concepts — teacher must show working |

Queue file: `docs/phase6-expert-review-queue.json` (book, class, question, stored key, reason).

## Book-wise completion (drafted / placeholder total)

| Book | Drafted | Remaining | Book | Drafted | Remaining |
|---|---|---|---|---|---|
| eng-class-03 | 21 | 104 | mat-class-03 | 15 | 110 |
| eng-class-04 | 19 | 106 | mat-class-04 | 29 | 96 |
| eng-class-05 | 17 | 108 | mat-class-05 | 23 | 102 |
| eng-class-06 | 18 | 107 | mat-class-06 | 12 | 113 |
| eng-class-07 | 18 | 107 | mat-class-07 | 9 | 116 |
| eng-class-08 | 23 | 102 | mat-class-08 | 13 | 112 |
| eng-class-09 | 16 | 109 | mat-class-09 | 3 | 122 |
| eng-class-10 | 25 | 100 | mat-class-10 | 6 | 119 |
| ft-book-1 | — (250 genuine across FT) | 0 | ft-book-2 | — | 0 |

Senior Maths books (9–10) have the fewest machine-verifiable items — their queue is the largest
and should be prioritised for subject experts.

## Gates

- New guard suite `lib/portal/phase6-explanations.test.ts` (4 tests): draft/key consistency,
  nothing applied, 2,250-question accounting (267 + 1,733 + 250), publication state pinned.
- Full suite, TypeScript, lint, production build: see PR (all run on this branch).
- Indian-context passages were NOT rewritten (per instruction); RC drafts only quote them.

## Remaining work (explicit)

1. Human review of the 267 drafts (wording, class level) — then a separate Owner decision before
   any draft is written into the catalog.
2. Subject-expert drafting of the 1,733 queue items (per book: draft → independent key verify →
   review), starting with mat-class-09/10 and English grammar.
3. Only after a test's 25 explanations are genuine and approved may `explanationAvailable` flip
   for it (D-23) — a separate authorized publication step, not part of this phase.
