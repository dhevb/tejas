# TEJAS — Parent Payment Journey QA

**PR:** https://github.com/dhevb/tejas/pull/75  
**Preview `/learn`:** https://tejas-git-feat-learn-revamp-syllabus-nav-pa-da9e92-dhe-projects.vercel.app/learn  
**Verified against:** existing `/learn/register`, `/learn/login`, `/learn/dashboard`, `/learn/pay` implementations (no payment mutation in this pass)  
**Date:** 2026-11-28

## Journey steps on `/learn`

| Step | Required message | Preview DOM | Match to backend |
|---|---|---|---|
| 1 Create account | Fields explained; no payment on form | PASS | `/learn/register` creates account only |
| 2 Sign in | Login location; no invented forgot-password | PASS | `/learn/login`; help → support email/phone |
| 3 Payment inside dashboard | Pay from account, not public form | PASS | `/learn/pay` requires `currentStudent()` |
| 4 ₹49 per stream | Mocks not separate; already-purchased not recharged; one UTR per stream | PASS | `PORTAL_EBOOK_FEE_INR`; pay page note on grouped transfer |
| 5 Report UTR | Synthetic example only (`UTR 123456789012`); warn against wrong/repeat UTR | PASS | Pay form UTR submit path unchanged |
| 6 Verification | Reported ≠ verified; access after verification + publication | PASS | Dashboard “Pending verification” vs `canRead` |
| 7 Open books/mocks | Entitled e-book; five mocks; FT companion rules | PASS | Dashboard My Books / companion copy preserved |

## Multi-stream & price rules

- Multiple streams selectable at registration (PR #74); payment still **one unpaid stream transfer at a time** — documented honestly.
- Already purchased streams show as not charged again.
- School fee ₹150 ≠ e-book ₹49 — school page separation callout PASS.

## Publication honesty

- `/learn` uses `<PublicationStatus />` only for book/test published claims.
- Removed prior soft marketing that implied books “are available” without reading live state.

## Common mistakes

All required topics present with safe next actions; **does not** instruct a second payment while verification is pending.

Support contacts shown: `tejas@dhe.org.in`, `+91 99886 90588`, `+91 79034 31900` (from `currentCycle`).

## Checklist G (Preview)

| # | Item | Result |
|---|---|---|
| 1 | Syllabus desktop header | PASS |
| 2 | Syllabus mobile menu | PASS |
| 3 | Syllabus on `/learn` | PASS |
| 4 | Syllabus near school registration | PASS |
| 5 | Three subject syllabus pages | PASS |
| 6 | Class-wise syllabus documents | PASS (English verified in browser; Math/FT routes live) |
| 7 | Parent understands order without assistance | PASS (numbered bilingual steps) |
| 8 | Payment from supported dashboard flow | PASS (documented + code-aligned) |
| 9 | Multi-stream + ₹49 rules | PASS |
| 10 | Reported ≠ verified | PASS |
| 11 | Unpublished not claimed available | PASS (live publication component) |
| 12 | Auth/UTR/entitlement/PDF/mock security unchanged | PASS (no backend changes in this PR) |

## Synthetic data

No real UTR displayed. Example UTR is synthetic. No new student payment submitted in this QA pass.

## Remaining blockers

- End-to-end pay → report → verify loop not re-run with a fresh synthetic transfer here (would mutate Preview payment state); copy verified against current `/learn/pay` UI.
- Forgot-password remains support-only until a product decision adds reset.

## Production / backup confirmation

Production merge/deploy: **not done**.  
Backup HOLD: **unchanged**.  
No SQL, Storage, publication, or entitlement mutations from this work.
