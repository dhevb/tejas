# TEJAS 2026–27 master completion tracker

Updated: 2026-12-08. This file records evidence. A row is not complete merely because code exists.

Privacy Policy (`/privacy`) and Refund Policy (`/refund-policy`) are EXCLUDED from this drive. Their files were not edited.

PR #138 stays OPEN and unmerged. Gate 10 BLOCKED. Gate 12 NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Gate 15 BLOCKED. Phase 16 freeze unchanged. No gate status was edited.

No Production database, student, or payment record was modified.

## Workstream A — PR #142 Future Tech senior books

| Field | Record |
| --- | --- |
| Item | A / PR #142 |
| Original issue | Public pages said Senior Group uses Book 2 only. Official scope is Book 1 and Book 2. |
| Evidence | Owner instruction; official syllabus HTML; Book 1 and Book 2 chapter lists. Entitlement code was not changed. |
| Status | QA PASS on Preview. Merged. Production deploy not completed. |
| Files | `app/learn/dashboard/page.tsx`, `content/olympiads/technology.ts`, `content/syllabus/official-2026-27.ts`, `content/syllabus/official-2026-27.test.ts`, `features/home/HomeLanding.tsx` |
| Tests | `npx tsc --noEmit` exit 0. `npm run lint` exit 0 (two existing `<img>` warnings). `npm test` 317 passed, 0 failed, 0 skipped. `npm run build` exit 0. |
| Preview | Deployment 8369467384, SHA `6bfa404fb7daa19435310d3b7e4ce5754a9c2fd1`, READY `https://tejas-5b0m9oj9f-dhe-projects.vercel.app`. Homepage, subject page, roadmap, FAQ, and syllabus HTML checked in the browser at 390px and 1280px. Senior row is 7 chapters and names both books. |
| Production | Squash merge `8ff4ecec0b076a56374aff62fcde4e5db0d349fa` on main at 2026-12-08T06:14:08Z. Parent `aca3502f6d8a27fbd94e753a063e1afce24ed87b`. `vercel.json` disables Git deployment of `main`. The Production CLI deploy was not completed. Live Production remains the earlier deployment 8368726636, SHA `aca3502f6d8a`. |
| Remaining risk | Public Production pages still show the older exclusive Book 2 wording until this merge commit is deployed. Signed-in Student Library was not opened: no Preview Student account. The library sentence is in the server component, and the existing portal test still locks Book 1 mock tests for Classes 9–10 (`wrong_class`) while Book 1 reading stays available. Hindi strings were updated in source. The public site renders English only. |

## Workstream B — PR #109 navigation, footer, results

| Field | Record |
| --- | --- |
| Item | B / PR #109 / SSR Register Now / `/results` |
| Original issue | Server HTML showed “Register Now” while registration is closed, because the client hook started as open. `/results` did not exist. |
| Evidence | `isOlympiadRegistrationOpen` cutoff `2026-12-01T13:00:00+05:30`. `RESULT_PAGE_SENTENCE` is “Results to be declared on 12 January 2027”. |
| Status | IMPLEMENTED locally. Preview not yet deployed. |
| Files | `components/registration/useRegistrationOpen.ts`, `app/results/page.tsx`, `config/navigation.ts`, `app/sitemap.ts`, `lib/registration/registration-window.test.ts` |
| Tests | `npx tsc --noEmit` exit 0. `npm run lint` exit 0 (same two existing warnings). `npm test` 318 passed, 0 failed, 0 skipped. `npm run build` exit 0, including `/results`. |
| Not taken from PR #109 | `app/privacy/page.tsx` and `app/refund-policy/page.tsx` were not copied. `/terms` was not created: the old draft is labelled “Draft — under review” and is not approved wording. |
| Remaining risk | Preview HTML and Production still need verification. Footer “School registration” still opens the closed registration page, which is the information page, not a new registration. |

## Excluded and held

| Item | Status | Why |
| --- | --- | --- |
| `/privacy` | EXCLUDED | Owner excluded the Privacy Policy. |
| `/refund-policy` | EXCLUDED | Owner excluded the Refund Policy. |
| `/terms` | OWNER INPUT REQUIRED | No approved terms text is in the repository. |
| PR #138 | BLOCKED | Merge hold. Gates 10 and 15 blocked. Gate 12 is not a release pass. |

## Workstream B — PRs #110, #112, #113, and #116 public copy

| Field | Record |
| --- | --- |
| Item | Printed-book wording, subject-page claims, FAQ HTML, SEO metadata |
| Original issue | Homepage and About implied a current printed-book payment. Subject pages used National Top Achievers, Levels B–E, QR verification, and an admit-card instruction. FAQ answers were omitted from server HTML when the accordion was closed. The default metadata and footer used “National Talent Development Ecosystem”. |
| Evidence | Brochure prize sentence in `app/documents/page.tsx`. Registration fee and ₹49 facts in `content/current-cycle.ts`. Future Tech senior scope already on main. |
| Status | IMPLEMENTED. Local checks passed. Preview not yet recorded. |
| Files | `content/current-cycle.ts`, `features/home/HomeLanding.tsx`, `features/home/WhatIsTejasSection.tsx`, `app/about/page.tsx`, `content/olympiads/english.ts`, `content/olympiads/mathematics.ts`, `content/olympiads/technology.ts`, `components/ui/accordion.tsx`, `config/seo.ts`, `components/layout/TejasFooter.tsx`, `app/contact/page.tsx`, `app/sitemap.ts`, `app/rankings/page.tsx`, `content/brand.ts`, `public/llms.txt`, `content/current-cycle.test.ts` |
| Tests | `npx tsc --noEmit` exit 0. `npm run lint` exit 0 (two existing `<img>` warnings). `npm test` 319 passed, 0 failed, 0 skipped. `npm run build` exit 0. |
| Not changed | `/privacy`, `/refund-policy`, entitlement code, official PDFs, Hall of Fame school names, PR #138. |
| Remaining | Preview HTML and browser check. “Talent Development Ecosystem” is website-authored copy in the metadata and footer, not a Google Business Profile edit. Google’s cached snippet is not claimed to have changed. Hall of Fame school names stay absent where no new approved record was supplied. |

## Still open

PR #109’s permitted navigation and results work is already live in PR #143. Its privacy, refund, and draft terms files were not brought forward. PR #114 timer persistence and PR #115 owner-review reconciliation are not in this commit. PR #115 dialogs already shipped with PR #141 and were not reopened for a live payment action.
