# Class 4 Mathematics distractor — owner-approved fix

**Status:** Owner approved 1 Dec 2026 — **implemented on Preview branch** `content/complete-remaining-qa`.  
**Source question id:** `TEJAS-MATH-04-MT04-Q014` · catalog test `mat-c04-mt04` · Q14  
**Source booklet:** `content/portal/sources/math-class-04-mocks.docx` (updated)

---

## Live values (after owner approval)

| | Value |
|--|--|
| Prompt | What is 9/11 − 4/11? |
| A | 5/22 |
| B | 13/11 |
| C | **5/11 (correct, unchanged)** |
| D | **4/11** (was `5/0`) |

Reasoning unchanged: subtract numerators over the common denominator → (9−4)/11 = 5/11. Distractor D `4/11` is the minuend’s leftover-looking numerator without a zero denominator.

## Updated representations

- `content/portal/catalog.json`
- `content/portal/subject-catalog-fragment.json`
- `content/portal/sources/math-class-04-mocks.docx` (+ matching `sourceSha256` on all five `mat-c04-*` tests: `283c56894a7f2abdbd9ded2559250bdb014888756d1ed49376886b4be33672f0`)
- Preview page `/preview/class4-maths-distractor` (shows applied state)
- Test: `lib/portal/class4-distractor.test.ts`

## Unchanged

- Correct answer remains **C**
- No unrelated questions
- No scoring API / schema changes
