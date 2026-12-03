# Phase 6 — Final Owner report: E-book & Mock-Test Explanation Quality (STOP FOR OWNER REVIEW)

Executed 3 Dec 2026. **No PR merged; nothing applied to the catalog; no publication, answer-key,
scoring, attempt, payment or entitlement change; no Production deployment; no migration applied.
Bracket decision honoured: PR #125 untouched and unmerged, branch + held migration preserved.**

## 1. Verified inventory (recounted this phase, not carried over)

18 books · 90 mock tests · **2,250 questions** (English 8 books/40 tests, Mathematics 8/40,
Future Tech 2/10). Production https://tejas.dhe.org.in unchanged; `origin/main` still
`eb7e7bbe13d04760b14c1fcc6778481f58fa6027`; `vercel.json` gate intact.

## 2. Subject-wise genuine vs placeholder (re-verified)

Genuine: **250** (all Future Tech). Placeholder: **2,000** — English 1,000, Mathematics 1,000
(125 per Eng/Maths book). Phase 4/5 counts confirmed exactly.

## 3. The pre-existing 64 drafts (PR #126) — final status

All **64 re-verified** against their real questions and stored keys, recomputation rerun, language
sampled: **64 kept, 0 rejected, 0 needing correction of substance** (one Phase 6 guard later forced
exact-answer wording in 10 English curated drafts — see §4). They remain unapplied drafts.

## 4. New drafts this phase — 203 new (267 total)

- **Maths +46** (110 total): ~25 exactly-recomputable families (arithmetic incl. decimals/signed,
  HCF/LCM, divisibility, remainder, factors, primes, percentages, squares/cubes, unit conversions,
  perimeter, °F formula, sum-&-difference, AP, midpoint, standard sin, Roman, 24-hour time…).
- **English +157**: 62 vocabulary/idiom drafts curated word-by-word; 72 reading-comprehension
  drafts quoting the **actual passage sentence** carrying the answer (passages from PR #123);
  23 rule-derived grammar drafts (plurals, spelling, question tags, simile).
- Files: `docs/phase6-explanation-drafts-maths.json`, `docs/phase6-explanation-drafts-english.json`
  (PR #127). Every draft: `draft_machine_verified_needs_human_review` — **none is expert-approved,
  none is in the catalog.**

## 5. Independently verified

Every machine-generated draft exists only where exact recomputation matched the stored key
uniquely; vocabulary drafts are key-checked; RC drafts quote verbatim passage text. The guard suite
re-verifies all of this in CI-style tests (see §9).

## 6. Remaining for subject experts — 1,733

`docs/phase6-expert-review-queue.json`, each `SUBJECT_EXPERT_REVIEW_REQUIRED` with reason:
English grammar 770 · Mathematics non-computable (word problems/geometry/multi-step) 890 ·
English reading inference/grammar-in-passage 42 · English vocabulary 31. Largest gaps:
mat-class-09 (122 remaining) and mat-class-10 (119) — prioritise senior Maths experts.

## 7. Wrong stored answers / ambiguous questions

**No stored-key discrepancy was found** in any machine-checkable family (0 cases). Non-checkable
items were not certified either way; independent key verification is part of the expert queue's
brief. No answer was changed anywhere. Ambiguous-by-design items (e.g. number-sequence "next
number" prompts) were routed to the expert queue rather than guessed.

## 8. Book/mock completion

Full table in `docs/PHASE-6-EXPLANATION-PROGRESS.md` (PR #127). Summary: drafts per Eng/Maths book
range 3–29 of 125; Future Tech complete (genuine). No book is "complete" — completion requires
human review + Owner publication approval, neither of which happened.

## 9. Tests — real counts

PR #127 branch (`editorial/explanations-phase6`): **npm test 269/269 PASS** (265 from the #126 base
+ 4 new Phase 6 guards), `tsc` clean, lint clean, production build PASS. Guards prove: drafts match
stored keys; drafts are **not applied** (catalog still shows placeholders); 267 + 1,733 + 250 =
2,250 accounting; publication/review state pinned. Two draft-quality failures the guards caught
during the phase (paraphrased answer text) were fixed in the drafts, never by weakening tests.

## 10. Branches / commits / PRs (all OPEN & UNMERGED)

- PR **[#127](https://github.com/dhevb/tejas/pull/127)** — `editorial/explanations-phase6`
  (stacked on #126): `8f53c51` Maths drafts, `1e61066` English drafts, `07d25d3` queue+guards,
  `cea48f1` + `6f3b393` guard-driven draft fixes.
- PR **#126** preserved as the base (not replaced). PR **#125** (Bracket) untouched, unmerged.
- PR **#119** — this report.

## 11. Preview QA evidence

This phase changes no UI and no catalog, so there is nothing new to render: the production build
passes and the branch Preview is a byte-equivalent site. Evidence is therefore test/build-based
(§9), stated plainly rather than dressed as visual QA.

## 12. Production unchanged — confirmed

Main, deployment, alias, database, records, publication states, SSO: all untouched (final live
re-verification in the chat report).

## 13. Remaining work (explicit)

1. Human review of 267 drafts (wording/class level) → Owner decision → only then write approved
   explanations into the catalog (test-by-test, when all 25 are genuine, may a test's
   `explanationAvailable` flip under D-23).
2. Subject-expert drafting of the 1,733 queue items (per book: draft → independent key verify →
   review), senior Maths first.
3. Bracket line stays parked unless the Owner reopens it (decision recorded: not in the 2026–27
   programme).

**FINAL STOP — no merge, no catalog publication, no Production change without the next explicit
Owner instruction.**
