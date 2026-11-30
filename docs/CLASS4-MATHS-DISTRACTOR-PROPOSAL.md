# Class 4 Mathematics distractor — owner review proposal (NOT implemented)

**Status:** Preview / report only. **Do not merge into live `catalog.json` until the owner explicitly approves.**  
**Branch:** `content/owner-approved-improvements`  
**Source question id:** `TEJAS-MATH-04-MT04-Q014` · catalog test `mat-c04-mt04` · Q14  
**Source booklet:** `content/portal/sources/math-class-04-mocks.docx` (unchanged)

---

## Side-by-side

| | **Original (live / source-backed)** | **Proposed (NOT live)** |
|--|--------------------------------------|-------------------------|
| Prompt | What is 9/11 − 4/11? | What is 9/11 − 4/11? *(unchanged)* |
| A | 5/22 | 5/22 *(unchanged)* |
| B | 13/11 | 13/11 *(unchanged)* |
| C | 5/11 **(correct)** | 5/11 **(correct, unchanged)** |
| D | **5/0** | **4/11** |
| Explanation | Correct: subtract numerators over the common denominator → (9−4)/11 = 5/11. | Same correct reasoning. Distractor D `4/11` is the minuend’s leftover-looking numerator (students who keep 4 instead of computing 9−4), without a zero denominator. |

---

## Why a change is proposed

Option D `5/0` is present in the source booklet but is a zero-denominator expression. The owner asked to address the Class 4 Mathematics source issue after inspecting a replacement first.

## What was **not** done

- No edit to `content/portal/catalog.json`
- No edit to `subject-catalog-fragment.json`
- No edit to the source DOCX
- No change to scoring / submit APIs

## Owner action required

Reply with one of:

1. **Approve `4/11`** — then implement in catalog + tests on a follow-up Preview PR  
2. **Choose a different distractor** — supply the exact option text  
3. **Keep `5/0`** — leave source-backed value as-is  
