# TEJAS — Publication Status & Schools Page Cleanup QA

> Historical record for PR #76 (29 November 2026). At that time the book and test rows in git were `awaiting_approval`. On `phase65-enforce-move-only` at `83f92c6`, those 18 book rows and 90 test rows have catalog base `published`. The unused top-level catalog `publicationStatus` is still `awaiting_approval` and is not read by the counter. Effective status is `publicationOf(base, overlay)`. Current explanation: `docs/TEJAS-PR138-PUBLICATION-OVERLAY.md`. The table below is the PR #76 record, not the current catalog.

**PR:** https://github.com/dhevb/tejas/pull/76  
**Branch:** `feat/publication-status-schools-cleanup`  
**Base:** tip of `feat/learn-revamp-syllabus-nav-parent-journey` (PR #75 stack)  
**Preview URL:** https://tejas-git-feat-publication-status-schools-cleanup-dhe-projects.vercel.app  
**Mode:** Preview only — no Production merge/deploy  
**Date:** 2026-11-29

## A. Publication status audit

### Authoritative fields

| Layer | Role |
|---|---|
| `content/portal/catalog.json` | Inventory defaults — all **18 books / 90 tests** are `awaiting_approval` in git |
| `tejas_learn_publication` (`kind`, `item_id`, `publication_status`) | **Live overlay** in remote/Preview/Production |
| `publicationOf(base, override)` | `override ?? base` — never invents `published` without an overlay row |
| `publicBookPublication()` | Maps catalog books + tests through the overlay for `/learn` |

Reading access (unchanged): verified entitlement/payment **and** published book (and published test for mocks). Public `/learn` does not expose book open links.

### Why Production can show 18× Published / 5/5 while Preview shows awaiting / 0/5

Both can be correct for their environments:

1. **Production** historically had approved overlays in `tejas_learn_publication` (see `TEJAS-ALL-CONTENT-PUBLICATION-AND-QA-ACCESS-REPORT.md`, 24 Nov 2026: 18 books / 90 mocks published on `tejas.dhe.org.in/learn`).
2. **Preview** inventory was re-closed after restricted QA (`awaiting_approval` for 18/90). Empty or closed overlay → UI correctly shows 0 published via `override ?? catalog base`.
3. Mapping bug was **not** found: the repetitive 18-line list was an accurate per-book dump of whatever the environment’s overlay returned. No hardcoded “Published” marketing remains.

This change does **not** mutate publication rows. It only changes how verified counts are displayed.

### UI change

- Replaced 18-item list with compact bilingual summary grouped by **English / Mathematics / Future Tech**.
- Shows published books and mock counts per subject + totals.
- Explains reading needs **verified** ₹49 payment **and** publication.
- On read failure: neutral “Status currently unavailable” (EN/HI) — never claims Published.

## B. Schools landing cleanup

| Change | Detail |
|---|---|
| Main/mobile nav | “Schools” → **School Registration** → `/schools/register` |
| `/schools` | Safe `redirect("/schools/register")` |
| Footer / home / olympiad CTAs | Point to `/schools/register` |
| Preserved | `/schools/register` form, fees ₹150, dates 3–30 Nov 2026, owner dashboard, registration data |

## C. Changed files

- `components/portal/PublicationStatus.tsx`
- `lib/portal/store.ts` (`streamId` on public summary rows)
- `app/schools/page.tsx`
- `config/navigation.ts`
- `app/sitemap.ts`
- `app/learn/page.tsx` (publication section intro)
- `features/home/HomeLanding.tsx`
- `features/home/ForSchoolsSection.tsx`
- `features/home/RegisterCTASection.tsx`
- `components/olympiads/OlympiadPortal.tsx`

## D. Local checks

| Check | Result |
|---|---|
| `tsc --noEmit` | PASS |
| Portal unit tests (`portal`, `entitlement-access`, `access-rules`) | PASS (22) |
| `npm run build` | PASS |
| Lint on edited files | PASS |

## E. Preview QA checklist

| # | Item | Result |
|---|---|---|
| 1 | Desktop nav has School Registration, not generic Schools landing | **PASS** (link `School Registration` → `/schools/register`) |
| 2 | Mobile menu same | **PASS** (screenshot `qa-evidence/publication-schools-pr76/qa-mobile-school-registration-nav.png`) |
| 3 | `/schools` redirects to `/schools/register` | **PASS** (final URL `/schools/register`) |
| 4 | `/schools/register` form + 2026–27 dates/fees intact | **PASS** (₹150 / ₹30 / ₹120; exam dates Dec 2026) |
| 5 | `/learn` publication = 3 subject cards, not 18 lines | **PASS** |
| 6 | Counts match live overlay | **PASS** — Preview closed: EN 0/8 + 0/40, Math 0/8 + 0/40, FT 0/2 + 0/10; **Total 0/18 books · 0/90 mocks** |
| 7 | No unpublished book links on `/learn` | **PASS** |
| 8 | School fee vs ₹49 e-book remain separate | **PASS** |
| 9 | Production / backup untouched | **PASS** by process |

Screenshots: `qa-evidence/publication-schools-pr76/`

## F. Safety

- Preview only; no Production SQL/migration/publication/payment/backup changes  
- No student or payment record mutations  
- Auth / entitlement / PDF / mock security unchanged  
