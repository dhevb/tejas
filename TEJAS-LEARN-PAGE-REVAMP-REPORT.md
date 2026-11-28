# TEJAS — Learn Page Revamp Report

**PR:** https://github.com/dhevb/tejas/pull/75  
**Branch:** `feat/learn-revamp-syllabus-nav-parent-journey` (from PR #74 tip)  
**Commit:** `46a7b72`  
**Preview URL:** https://tejas-git-feat-learn-revamp-syllabus-nav-pa-da9e92-dhe-projects.vercel.app  
**Environment:** Vercel Preview only — Production and backup HOLD untouched  
**Date:** 2026-11-28

## Summary

`/learn` was rewritten as a parent-facing Hindi + English guide. Obsolete “one stream only” marketing was removed. Publication claims come only from live `PublicationStatus` / `publicBookPublication()`. Payment is documented as starting from the signed-in dashboard (`/learn/pay`), matching backend behaviour (₹49 per unpaid stream; one UTR per stream; reported ≠ verified).

## Changed routes / files

| Route / area | Change |
|---|---|
| `/learn` | Full revamp: 7-step journey, price/eligibility, live publication, common mistakes, support contacts, syllabus strip |
| `/learn/register` | Syllabus quick links; note that form does not take payment |
| `/syllabus` | Clearer three-choice labels (English / Mathematics / Future Tech) |
| `/schools/register` | Syllabus strip + school ≠ e-book separation callout |
| Homepage | E-book + Syllabus CTAs in Learning section |
| Olympiad EN/Math/FT | Hero CTA: Syllabus · पाठ्यक्रम + E-book guide |
| Nav / footer | Top-level Syllabus mega-menu; locale-aware labels; footer learning links |

Key files: `app/learn/page.tsx`, `components/shared/SyllabusQuickLinks.tsx`, `config/navigation.ts`, `components/layout/TejasNavbar.tsx`, `components/layout/MegaMenu.tsx`, `features/home/HomeLanding.tsx`, `app/schools/register/page.tsx`, `components/olympiads/OlympiadPortal.tsx`.

## Preview verification (browser)

| Check | Result |
|---|---|
| `/learn` title “E-book and mock tests — parent guide” | PASS |
| Section “How to Register and Access E-books” + Hindi title | PASS |
| Steps reference `/learn/register`, `/learn/login`, `/learn/pay` | PASS |
| ₹49 / multi-stream / no second charge for purchased streams | PASS |
| “Payment reported” ≠ verified wording | PASS |
| Live publication block present (no hardcoded “all published”) | PASS |
| Common mistakes + `tejas@dhe.org.in` + published phones | PASS |
| No “one stream only” wording | PASS |
| Auth / UTR / entitlement / PDF / mock security code paths | Unchanged (UI/docs only) |

## Screenshots

Stored under `qa-evidence/learn-revamp-pr75/`:

- `qa-mobile-menu-syllabus.png` — mobile menu with Syllabus / पाठ्यक्रम
- `qa-desktop-learn-header.png` — `/learn` hero (also used for mobile-width capture of hero CTAs)
- `qa-syllabus-english-classes.png` — English syllabus page with DOCX + class content

## Safety confirmation

- Preview only; **no Production merge or deploy**
- No Production SQL / migrations / PR #10
- No publication-state changes
- No payment / UTR / entitlement / student-record mutations
- No public Storage changes
- Backup remains **HOLD**

## Remaining blockers

1. Vercel Preview SSO auth wall blocks unauthenticated `curl`/CI HTML scrapes; browser session required for content QA.
2. No self-service forgot-password route exists — help copy correctly routes parents to support (not invented).
3. PR #75 bases on PR #74 branch; merge order should be #74 then #75 (or rebase onto `main` after #74 merges).
4. Authenticated dashboard payment UI was not re-exercised with a new synthetic payment in this pass (security/payment paths unchanged; copy verified against existing `/learn/pay` implementation).
