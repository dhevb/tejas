# Class 3 Mathematics Q12 distractor — source audit & correction proposal

**Status:** **PROPOSAL — NOT APPLIED.** Preview / report only.  
**Owner authorization:** 1 December 2026 (investigation + proposal only).  
**Branch:** `content/class3-q12-proposal` (from `origin/main` @ `246b814`).  
**Do not merge / publish / apply** until the owner explicitly approves a distractor.  
**Publication:** all 18 books / 90 mocks remain `awaiting_approval` (unchanged by this work).

---

## 1. Exact target

| Field | Value |
|-------|--------|
| Test ID | `mat-c03-mt03` |
| Question | Q12 |
| Source ID | `TEJAS-MATH-03-MT03-Q012` |
| Problematic option | **D = `4/0`** |
| QA gate | `qa.noZeroDenominatorOptions` |
| Prior gate summary | 22/23 PASS, 1 FAIL (this item; Class 4 `5/0` is a separate source issue still on `main`) |

---

## 2. Read-only source audit

### 2.1 Catalog / fragment (live, source-backed)

| Field | Value |
|-------|--------|
| Prompt | What is 7/10 − 3/10? |
| A | 10/10 |
| B | 3/7 |
| C | **4/10 (correct)** |
| D | **4/0** |
| Answer key | **C** (`correct`, `correctCompact`, `correctExplanationRow`) |
| Catalog explanation field | `See the official answer key booklet.` |
| Chapter / difficulty (catalog) | empty strings (detail lives in DOCX answer key) |
| Book | `mat-class-03` |
| Source file | `content/portal/sources/math-class-03-mocks.docx` |
| `sourceSha256` (all five `mat-c03-*` tests) | `f544e6a3c9036ac757195ce3f9a570e9269ed1efee08400c23122c38b7c17f0a` |
| `publicationStatus` | `awaiting_approval` |

`content/portal/subject-catalog-fragment.json` matches the same prompt, options, correct **C**, source ID, and D=`4/0`.

### 2.2 Authoritative DOCX evidence

Plain-text extraction from `word/document.xml` (Mock Test 3 item stem):

```
12.  What is 7/10 − 3/10?
(A)  10/10
(B)  3/7
(C)  4/10
(D)  4/0
```

Raw XML contains a single run with literal text `4/0` under option `(D)` (table cell). **Count of `4/0` in the booklet: 1.**

File hash of the DOCX bytes = `f544e6a3c9036ac757195ce3f9a570e9269ed1efee08400c23122c38b7c17f0a` — **matches** catalog `sourceSha256`.

### 2.3 Official answer key + solution (same DOCX)

From **Answer Key – Class 3, Mock Test 3**:

| | |
|--|--|
| Key | **Q12 → C** |
| Topic | Fractions – Subtraction of Fractions |
| Difficulty | Moderate |
| Solution | Same denominator, so subtract the numerators: 7 − 3 = 4. The answer is **4/10**. |
| Question ID | `[TEJAS-MATH-03-MT03-Q012]` |

### 2.4 Was `4/0` introduced by extraction?

**No.** It is present in the authoritative source DOCX as option D. Catalog and fragment faithfully mirror the booklet. This is a **source content defect** (zero denominator), not a transform/OCR artifact unique to the JSON pipeline.

### 2.5 Surrounding questions (unchanged; context only)

| Q | Prompt (abbrev.) | Correct |
|---|------------------|---------|
| 11 | Rangoli petals fraction red | A `3/8` |
| **12** | **7/10 − 3/10** | **C `4/10`** |
| 13 | Compare 1/3 vs 1/5 | A |

No other Class 3 MT03 options use a zero denominator. Across the full catalog, zero-denominator options on `main` are only:

1. `mat-c03-mt03` Q12 D = `4/0` (**this proposal**)  
2. `mat-c04-mt04` Q14 D = `5/0` (separate Class 4 track; not modified here)

### 2.6 Mathematical intent

Same-denominator fraction subtraction for Class 3:

\[
\frac{7}{10} - \frac{3}{10} = \frac{7-3}{10} = \frac{4}{10}
\]

Intent: keep the common denominator and subtract numerators. Correct answer **must remain C (`4/10`)** — confirmed by stem arithmetic **and** the official solution text.

Existing distractors (source-backed):

| Option | Value | Plausible error model |
|--------|-------|------------------------|
| A | 10/10 | Add numerators (7+3) over common denominator |
| B | 3/7 | Build a fraction from the two numerators (3 and 7) |
| C | 4/10 | Correct |
| D | 4/0 | Uses the correct numerator **4** with an **undefined** denominator |

---

## 3. Why `4/0` is invalid

- Division by zero is undefined; it is not a valid rational number.
- It fails the content QA gate `qa.noZeroDenominatorOptions`.
- It is unsuitable as a scored MCQ choice for Class 3 learners.

---

## 4. Proposed replacement (NOT APPLIED)

| | **Original (source-backed / live catalog)** | **Proposed (NOT live)** |
|--|---------------------------------------------|-------------------------|
| Prompt | What is 7/10 − 3/10? | *(unchanged)* |
| A | 10/10 | *(unchanged)* |
| B | 3/7 | *(unchanged)* |
| C | **4/10 (correct)** | **4/10 (correct, unchanged)** |
| D | **4/0** | **3/10** |
| Key | C | C *(unchanged)* |

### 4.1 Mathematical reasoning for `3/10`

1. **Parallel to the Class 4 owner-approved distractor pattern** for the twin zero-denominator item (`9/11 − 4/11`: live D was `5/0` → approved replacement `4/11`). In both stems, live D is `{correct numerator}/0`. The approved Class 4 fix replaced D with the **subtrahend written over the common denominator** (students who report “how much was taken away” instead of the difference).
2. For this stem, that parallel distractor is **`3/10`** (the subtracted fraction itself).
3. **`3/10` does not duplicate** A (`10/10`), B (`3/7`), or C (`4/10`).
4. It is a **mathematically valid** fraction (non-zero denominator) at Class 3 difficulty.
5. It is **not** a guess from rewriting `4/0` digit-by-digit alone; it is derived from (a) confirmed correct difference `4/10`, (b) the documented error models already present in A/B, and (c) the established Class 4 same-family fix.

### 4.2 Alternatives considered (not recommended unless owner prefers)

| Candidate | Rationale | Why not default |
|-----------|-----------|-----------------|
| `4/7` | Correct numerator over minuend numerator | Different error family; weaker match to Class 4 precedent |
| `7/3` | Numerator swap | Already covered in spirit by B’s numerator play |
| `4/3` | Difference over subtrahend numerator | Valid but less aligned with approved Class 4 pattern |
| Keep `4/0` | Source-faithful | Fails QA; mathematically invalid |

### 4.3 Correct answer confirmation

**Correct answer remains C (`4/10`).** Source answer key and solution explicitly state that. No evidence supports changing the key.

---

## 5. Files that would need updating **after** owner approval

*(Not edited in this proposal branch.)*

1. `content/portal/sources/math-class-03-mocks.docx` — change option D text `4/0` → `3/10` (or owner-chosen text).
2. `content/portal/catalog.json` — `mat-c03-mt03` Q12 option D; refresh `sourceSha256` on **all five** `mat-c03-*` tests that share the DOCX.
3. `content/portal/subject-catalog-fragment.json` — same Q12 option D + matching SHAs.
4. Automated regression test (new or extended) asserting D ≠ zero-denominator and equals the approved text.
5. Preview page can then switch from PROPOSAL to APPLIED (separate change).
6. Re-run `scripts/_owner_dec1_content_qa.mjs` (or equivalent) — publication still requires a **separate** owner approval after full 18/90 PASS.

**Do not change:** scoring APIs, unrelated questions, `publicationStatus`, entitlements, Production data.

---

## 6. Consistency findings

| Check | Result |
|-------|--------|
| DOCX ↔ catalog options/key | Match (including invalid D) |
| Fragment ↔ catalog | Match |
| DOCX SHA ↔ catalog `sourceSha256` | Match |
| Answer key Q12 | C — consistent |
| Extraction introduced `4/0`? | **No** — present in DOCX |
| Other questions modified? | **No** (proposal only) |

---

## 7. Owner action required

Reply with one of:

1. **Approve `3/10`** — implement on a follow-up Preview branch (still no publish without separate 18/90 QA approval).  
2. **Choose a different distractor** — supply the exact option text.  
3. **Keep `4/0`** — leave source-backed value (QA gate remains FAIL).

---

## 8. Confirmations (this branch)

| Requirement | Status |
|-------------|--------|
| Correction applied to catalog/DOCX/fragment? | **No** |
| `publicationStatus` for 18/90 | All remain **`awaiting_approval`** |
| Production data / SQL / migrations / payments | **Untouched** |
| `main` modified? | **No** (proposal branch only) |
| Registration | Remains open |
| D7 / D9 / held SQL / P9 | HOLD |
| Compression claimed complete? | **No** |
