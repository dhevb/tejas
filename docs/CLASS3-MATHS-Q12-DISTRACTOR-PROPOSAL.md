# Class 3 Mathematics Q12 distractor — owner-approved fix

**Status:** Owner approved 1 Dec 2026 — **implemented on Preview branch** `content/complete-remaining-qa` (also on `content/class3-q12-proposal`).  
**Source question id:** `TEJAS-MATH-03-MT03-Q012` · catalog test `mat-c03-mt03` · Q12  
**Source booklet:** `content/portal/sources/math-class-03-mocks.docx` (updated)

---

## Live values (after owner approval)

| | Value |
|--|--|
| Prompt | What is 7/10 − 3/10? |
| A | 10/10 |
| B | 3/7 |
| C | **4/10 (correct, unchanged)** |
| D | **3/10** (was `4/0`) |

Reasoning unchanged: same denominator → subtract numerators → (7−3)/10 = 4/10. Distractor D `3/10` is the subtrahend over the common denominator (students who report the amount taken away).

## Updated representations

- `content/portal/catalog.json`
- `content/portal/subject-catalog-fragment.json`
- `content/portal/sources/math-class-03-mocks.docx` (+ matching `sourceSha256` on all five `mat-c03-*` tests: `3b32ebd8adcde18ada1889dd547c70cb5f45f331d415d8ba9c63968bfb4a9dde`)
- Preview page `/preview/class3-maths-q12-distractor` (applied state via `loadCatalog()`)
- Test: `lib/portal/class3-q12-distractor.test.ts`

## Unchanged

- Correct answer remains **C**
- No unrelated questions
- No scoring API / schema changes
- All 18/90 remain `publicationStatus: awaiting_approval`
