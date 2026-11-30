# Owner Dec 1 — Content QA report (18 books / 90 mocks)

**Branch:** `content/owner-approved-dec-1` · commit `80b3b9e`  
**Mode:** Preview-first · **no Production publication** · **no merge to main** without separate owner approval  
**Gate script:** `node scripts/_owner_dec1_content_qa.mjs` → `docs/_owner-dec1-content-qa.json`

### Preview URL

- Alias: https://tejas-git-content-owner-approved-dec-1-dhe-projects.vercel.app  
- Class 4 evidence: https://tejas-git-content-owner-approved-dec-1-dhe-projects.vercel.app/preview/class4-maths-distractor  
- Deployment: `dpl` via Vercel Preview for `80b3b9e` (Deployment Protection may require team SSO for anonymous HTTP)

---

## Publication readiness recommendation

**DO NOT PUBLISH** the 18/90 inventory on this pass.

| Gate | Result |
|------|--------|
| Inventory 18 / 90 | PASS |
| Source files + mappings | PASS |
| Answer keys + explanations | PASS |
| Class 4 owner fix (`mat-c04-mt04` Q14 D=`4/11`, correct C) | PASS |
| Zero-denominator options | **FAIL** — `mat-c03-mt03` Q12 D = `4/0` (Class 3; **out of Dec 1 Class 4 scope**) |
| Compression complete | **NOT CLAIMED** — not verified end-to-end |

All books/tests remain `publicationStatus: awaiting_approval`.

---

## Inventory checklist

| Stream | Books | Mocks | Result |
|--------|------:|------:|--------|
| English | 8 | 40 | PASS |
| Mathematics | 8 | 40 | PASS |
| Future Tech (`technology`) | 2 | 10 | PASS |
| **Total** | **18** | **90** | PASS |

Evidence: unique book/test IDs; each book maps to 5 mocks; no orphan tests; `assignedClasses` present; PDF/DOCX sources present and non-empty; book SHA matches when declared.

---

## Class 4 Maths correction (owner-approved)

| Item | Expected | Evidence |
|------|----------|----------|
| Test / Q | `mat-c04-mt04` Q14 · `TEJAS-MATH-04-MT04-Q014` | catalog + fragment |
| Prompt | What is 9/11 − 4/11? | PASS |
| Correct | C = 5/11 | PASS |
| Option D | **4/11** (was 5/0) | PASS in catalog, fragment, DOCX |
| DOCX SHA256 | `283c56894a7f2abdbd9ded2559250bdb014888756d1ed49376886b4be33672f0` | all five `mat-c04-*` tests synced |
| Scoring / unrelated Qs | unchanged | PASS |
| Automated test | `lib/portal/class4-distractor.test.ts` | included in `npm test` |
| Preview page | `/preview/class4-maths-distractor` | **PASS on Preview** — live catalog shows D=`4/11`, C=`5/11` (correct), prompt `9/11 − 4/11` |

---

## Structural QA (90 mocks)

| Check | Result | Notes |
|-------|--------|-------|
| Source files present | PASS | ebook PDFs + mock sources |
| Catalog ↔ source mappings | PASS | 5 mocks/book |
| Answer keys (4 options + correct) | PASS | 0 failures |
| Explanations present | PASS | 0 missing |
| Class / stream eligibility fields | PASS | |
| Missing / duplicate / mismatched IDs | PASS | |
| Zero-denominator options | **FAIL** | Class 3 `mat-c03-mt03` Q12 D=`4/0` only |
| Mobile/desktop Preview access | PASS (desktop authenticated Preview) | Class 4 page verified in browser; Deployment Protection blocks anonymous curl |
| Compression | **Separate / incomplete** | Do not claim complete |

---

## Remaining blockers (exact list)

1. **Class 3 Maths zero-denominator distractor** — `mat-c03-mt03` Q12 option D = `4/0` (correct remains C). Blocks `qa.noZeroDenominatorOptions`. **Not authorized** in this Dec 1 Class 4 decision; needs separate owner approval before fix + publish.
2. **Publication flip** — keep all 18/90 at `awaiting_approval` until zero-denom (and any new QA) PASS and owner gives **separate** publish approval.
3. **Compression** — not evidenced as complete; report separately when measured.
4. **Merge to main / Production deploy** — HOLD pending separate owner release decision.
5. **D7, D9, held SQL proposals, P9** — remain HOLD.
6. **Registration** — remains open; no payment/data mutation.

---

## Strict boundaries observed

- Fresh branch from current `main` (`246b814`).
- No Production SQL / migrations / data writes / manual deployment.
- No merge to main in this workstream.
- PAN masked; no student/payment PII in deliverables.
