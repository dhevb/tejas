# Owner-authorized 18/90 publication release

**Branch:** `content/complete-remaining-qa`  
**Owner approval:** 1 Dec 2026 — publish 18/90, merge to `main`, Production deploy  
**Base:** `main` @ `246b814`

## Publication mechanism (inspected)

| Item | Detail |
|------|--------|
| Schema | `PublicationStatus` = `awaiting_approval` \| `published` (`lib/portal/model.ts`) |
| Catalog base | `publicationStatus` on each book/test in `content/portal/catalog.json` |
| Live resolve | `publicationOf(catalogBase, overlay?)` — overlay from `tejas_learn_publication` (remote) or local map |
| Access | Book/test readable/startable only when published **and** entitlement/payment rules pass |
| This release | Catalog (and subject fragment) set to **`published`** for the approved inventory only |

No Production SQL. No payment/student data changes. Class 3/4 distractor fixes preserved.

## Counts flipped

| Stream | Books | Mocks |
|--------|------:|------:|
| English | 8 | 40 |
| Mathematics | 8 | 40 |
| Future Tech | 2 | 10 |
| **Total** | **18** | **90** |

Fragment (`subject-catalog-fragment.json`): eng+math 16/80 also set to `published` (FT lives in main catalog only).

## QA / tooling (local)

| Check | Result |
|-------|--------|
| Content QA gate | **PASS 30/30** (`docs/_owner-dec1-content-qa.json`) |
| Class 3 D=`3/10` / C=`4/10` | Preserved |
| Class 4 D=`4/11` / C=`5/11` | Preserved |
| Zero-denominator options | 0 |
| `npm test` | **PASS 187/187** |
| `npx tsc --noEmit` | **PASS** |
| `npm run lint` | **PASS** (existing `<img>` warnings) |
| `npm run build` | **PASS** |
| Compression | **UNVERIFIED** |

## HOLD (unchanged)

D7, D9, held SQL, P9, compression completion claim, registration closure.
