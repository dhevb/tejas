# Phase 4 — 18-book / 90-mock-test audit + passage recreation (D-24)

Branch: `phase4/mock-passages-audit` (Preview only; **no live content changed** — catalog edits exist
only on this branch; publication/review status untouched, asserted by test).

## Inventory — PASS

| Stream | Books | Tests | Questions |
|---|---|---|---|
| English | 8 (Classes 3–10) | 40 | 1,000 |
| Mathematics | 8 (Classes 3–10) | 40 | 1,000 |
| Future Tech | 2 (Books 1–2) | 10 | 250 |
| **Total** | **18** | **90** | **2,250** |

5 tests per book; every test's `bookId` resolves; test/book `assignedClasses` agree everywhere.

## Passage recreation (D-24, from PR #83) — PASS

- Ported onto current main (not merged from the stale stack): `PortalPassage` type +
  `PortalTest.passage`, `hasReadingComprehension()`, test-runner passage panel (shown at the first
  Section C question), `scripts/extract-english-rc-passages.mjs`,
  `lib/portal/mock-test-quality.test.ts` (adapted, see below).
- Passages are copied **verbatim from the repository's own source documents**
  (`content/portal/sources/eng-class-NN-mocks.docx`) — nothing invented, nothing copied from
  copyrighted external sources. Content is Indian-context: Panchatantra (The Monkey and the
  Crocodile), Pongal in Tamil Nadu, The Gift of Zero, Aryabhata and the Aryabhatiya (499 CE, age 23,
  pi ≈ 3.1416, Earth's rotation — all factually correct), and peers across regions/topics.
- Result: **40 passages** (every English Section C test; Phase 2's "30" was an undercount).
  Extraction is idempotent (`--check` passes). No passage swallowed a question/option (test-asserted).
- **D-23 guardrail kept:** PR #83's relaxed `contentChecked` (answer-key-only opening) was **not**
  adopted. `contentChecked` still requires genuine explanations and now additionally requires the
  passage for Section C tests.

## Structural audit (all 2,250 questions, automated) — PASS with notes

| Check | Result |
|---|---|
| Declared question count = actual (25/test) | PASS, all 90 |
| Exactly 4 options, keys A–D, non-empty | PASS, all 2,250 |
| Duplicate option values within a question | 0 |
| Full duplicate question (prompt+options) within a test | 0 |
| Answer key present; `correct` = `correctCompact` = `correctExplanationRow` | PASS, all 2,250 |
| Zero-denominator options | 0 |
| Class/subject mapping (book ↔ test) | PASS |
| Placeholder explanations | 2,000 questions (English+Maths) — all flagged `explanationAvailable:false` (D-23 honest gate); Future Tech has genuine explanations throughout |

Notes (not defects): 19 English grammar items share a generic prompt inside a test (e.g. "Choose the
correct sentence.") with different options — legitimate item format, verified not full duplicates.
Repeated generic prompts across different tests/classes are the same item format at different levels.

## Answer verification

- **Mathematics:** every machine-checkable arithmetic item (26 fraction/integer computations) was
  independently recomputed with exact fraction arithmetic — **0 mismatches** (one parser artefact:
  option uses U+2212 minus). Spot-verified: 7/10−3/10 = 4/10 (mat-c03-mt03 Q12, key C) and
  9/11−4/11 = 5/11 (mat-c04-mt04 Q14, key C). PR #83's two zero-denominator distractor defects are
  already corrected on current main, so its `apply-p6-mock-quality-fixes.mjs` was **not** ported
  (it would have errored, and no invented distractor was introduced).
- **Future Tech:** no placeholder explanations; terminology/facts are asserted by the existing
  portal test suites, which pass unchanged on this branch.
- **English:** RC questions were checked against their passages in samples across junior and senior
  classes (Q23–Q25 each test); grammar/vocabulary keys pass the consistent-key structural checks.
  Full human proofreading of 1,000 English items is recorded as a remaining editorial task, not
  claimed here.

## What was NOT done

- No publication/review status changed (`published` / `checked_awaiting_organisational_approval`
  stored state on this branch equals main; a test pins it).
- Live Production content was not replaced. If the Owner merges this branch later, English tests
  gain passages in the runner; English/Maths tests remain non-republishable until real explanations
  exist (D-23 as decided).
- Remaining editorial backlog: writing genuine explanations for the 2,000 placeholder items and a
  full human proofread pass — content work for a later, separately-scoped effort.

## Evidence

- `npm test` on this branch: **348/348 PASS** (338 integrated + 10 new quality tests).
- `npx tsc --noEmit`: clean. `npm run lint`: no errors. Production build: PASS (see PR).
