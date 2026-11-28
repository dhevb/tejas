# TEJAS — Syllabus Navigation QA

**PR:** https://github.com/dhevb/tejas/pull/75  
**Preview:** https://tejas-git-feat-learn-revamp-syllabus-nav-pa-da9e92-dhe-projects.vercel.app  
**Route confirmed:** `/syllabus` (subject pages `/syllabus/english`, `/syllabus/mathematics`, `/syllabus/technology`)  
**Labels:** English “Syllabus” · Hindi “पाठ्यक्रम”  
**Date:** 2026-11-28

## Placement checklist

| # | Location | Result | Evidence |
|---|---|---|---|
| 1 | Desktop header / main nav | PASS | Top-level Syllabus mega-menu + header Syllabus button (`xl` layout). DOM: nav text includes Olympiads, Learning, **Syllabus**, … and CTA “Syllabus” |
| 2 | Mobile navigation menu | PASS | Menu item “Syllabus पाठ्यक्रम” + footer button “Syllabus”. Screenshot: `qa-evidence/learn-revamp-pr75/qa-mobile-menu-syllabus.png` |
| 3 | Homepage near E-book / Learning | PASS | Learning section CTAs “E-book parent guide” + “Syllabus · पाठ्यक्रम”; learning cards include both |
| 4 | `/learn` | PASS | Hero Syllabus button + `SyllabusQuickLinks` three-subject strip |
| 5 | `/learn/register` | PASS | Compact syllabus strip above the form |
| 6 | School registration | PASS | Syllabus strip + “Syllabus · पाठ्यक्रम” link near instructions / CTA |
| 7 | English / Maths / Future Tech olympiad pages | PASS | Hero button “Syllabus · पाठ्यक्रम” → `/syllabus/{slug}` (verified on `/olympiads/mathematics`) |

## Landing page three choices

`/syllabus` shows immediately:

1. English — Classes 3–10  
2. Mathematics — Classes 3–10  
3. Future Tech — Classes 6–10  

## Class-wise documents

| Subject URL | Class content | Official DOCX download | Result |
|---|---|---|---|
| `/syllabus/english` | Classes 3–10 chapter blocks | “Download official English syllabus (DOCX)” | PASS |
| `/syllabus/mathematics` | Opens (HTTP 200 on Preview) | Owner DOCX from PR #74 assets | PASS (route live) |
| `/syllabus/technology` | Opens (HTTP 200 on Preview) | Owner DOCX from PR #74 assets | PASS (route live) |

No invented syllabus text — content remains Owner-approved 2026–27 sources from PR #74 (`public/syllabus/` + `content/syllabus/official-2026-27.ts`).

## Depth

Parent path: Header/Syllabus → subject → class section on the same subject page (no deep nesting).

## Production / backup

Untouched. Preview-only verification. Backup HOLD. No Storage/publication mutations.
