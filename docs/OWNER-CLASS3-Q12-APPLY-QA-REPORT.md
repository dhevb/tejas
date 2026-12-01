# Class 3 Q12 apply — Preview QA report

**Branch:** `content/class3-q12-proposal` · commit `35c03d2`  
**Owner approval:** 1 Dec 2026 — D `4/0` → `3/10`; correct remains C `4/10`  
**Mode:** Preview only · no publication · no merge to main · no Production changes

### Preview URL

https://tejas-git-content-class3-q12-proposal-dhe-projects.vercel.app/preview/class3-maths-q12-distractor  

Preview evidence: Applied status; live catalog D=`3/10`; C=`4/10` (correct); answer key remains C; `awaiting_approval` noted.

---

## Correction evidence

| Item | Result |
|------|--------|
| `mat-c03-mt03` Q12 D | **3/10** |
| Correct | **C = 4/10** |
| Prompt / A / B | Unchanged |
| DOCX SHA256 | `3b32ebd8adcde18ada1889dd547c70cb5f45f331d415d8ba9c63968bfb4a9dde` |
| Catalog + fragment SHAs (all `mat-c03-*`) | Synced |
| Regression | `lib/portal/class3-q12-distractor.test.ts` — 3/3 PASS |

## Content QA (`node scripts/_owner_dec1_content_qa.mjs`)

| Gate | Result |
|------|--------|
| Inventory 18 / 90 | PASS |
| Sources / mappings / keys / explanations / eligibility | PASS |
| Class 3 owner checks | PASS |
| All publicationStatus `awaiting_approval` | PASS |
| `qa.noZeroDenominatorOptions` | **FAIL** — remaining: `mat-c04-mt04` Q14 D=`5/0` (Class 4; out of this Class 3 apply scope on this `main`-based branch) |
| Compression | **Not claimed** |

**publicationGate:** FAIL (Class 4 residual). **Do not publish 18/90.**  
Machine report: `docs/_owner-dec1-content-qa.json` — 23/24 PASS, 1 FAIL.

## Tooling results

| Check | Result |
|-------|--------|
| `npx tsx --test lib/portal/class3-q12-distractor.test.ts` | **PASS** (3/3) |
| `lib/portal/content-qa.test.ts` (with Class3 tests) | **PASS** |
| `npm run lint` | **PASS** (exit 0; existing `<img>` warnings only) |
| `npm run build` | **PASS** (exit 0; includes `/preview/class3-maths-q12-distractor`) |
| `npx tsc --noEmit` | Stale `.next/types` noise possible before rebuild; **build typecheck PASS** |

## Confirmations

- No `publicationStatus` changes (18 books / 90 mocks = `awaiting_approval`)
- Registration remains open
- D7 / D9 / held SQL / P9 HOLD
- Production / `main` untouched by merge or deploy
- Class 3 Q12 zero-denominator removed; Class 4 `5/0` still present on this branch