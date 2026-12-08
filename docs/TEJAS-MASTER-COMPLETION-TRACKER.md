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
| Status | PRODUCTION LIVE |
| Files | `app/learn/dashboard/page.tsx`, `content/olympiads/technology.ts`, `content/syllabus/official-2026-27.ts`, `content/syllabus/official-2026-27.test.ts`, `features/home/HomeLanding.tsx` |
| Tests | `npx tsc --noEmit` exit 0. `npm run lint` exit 0 (two existing `<img>` warnings). `npm test` 317 passed, 0 failed, 0 skipped. `npm run build` exit 0. |
| Preview | Deployment 8369467384, SHA `6bfa404fb7daa19435310d3b7e4ce5754a9c2fd1`, READY `https://tejas-5b0m9oj9f-dhe-projects.vercel.app`. Homepage, subject page, roadmap, FAQ, and syllabus HTML checked in the browser at 390px and 1280px. Senior row is 7 chapters and names both books. |
| Production | Included in deployment `dpl_4YxFqUWNUxPv6A1GuipVXAysD44y`, READY, aliased to `https://tejas.dhe.org.in`. Deployment URL `https://tejas-lwon5y156-dhe-projects.vercel.app`. Git commit deployed: `69ad7650b9d331ea3ba96f8547f9cdb4ed882f0e`, which contains squash merge `8ff4ecec0b076a56374aff62fcde4e5db0d349fa` (PR #142). Live homepage and `/olympiads/technology` say the Senior Group uses both books. Live `/syllabus/technology` includes both books and 7 chapters. |
| Remaining risk | Signed-in Student Library was not opened: no Preview Student account. The library sentence is in the server component, and the existing portal test still locks Book 1 mock tests for Classes 9–10 (`wrong_class`) while Book 1 reading stays available. Hindi strings were updated in source. The public site renders English only. |

## Workstream B — PR #109 navigation, footer, results

| Field | Record |
| --- | --- |
| Item | B / PR #109 / SSR Register Now / `/results` |
| Original issue | Server HTML showed “Register Now” while registration is closed, because the client hook started as open. `/results` did not exist. |
| Evidence | `isOlympiadRegistrationOpen` cutoff `2026-12-01T13:00:00+05:30`. `RESULT_PAGE_SENTENCE` is “Results to be declared on 12 January 2027”. |
| Status | PRODUCTION LIVE |
| Files | `components/registration/useRegistrationOpen.ts`, `app/results/page.tsx`, `config/navigation.ts`, `app/sitemap.ts`, `lib/registration/registration-window.test.ts` |
| Tests | `npx tsc --noEmit` exit 0. `npm run lint` exit 0 (same two existing warnings). `npm test` 318 passed, 0 failed, 0 skipped. `npm run build` exit 0, including `/results`. |
| Preview | Deployment 8374667378, SHA `d0b7c1e0e6578a22e951c2697886d42b2c5c86fb`, READY `https://tejas-2ie5hezwj-dhe-projects.vercel.app`. Server HTML for `/`, `/faq`, and `/results` contained zero “Register Now”. `/results` contained the 12 January 2027 sentence. Footer routes returned HTTP 200. No horizontal page scroll at 390px or 1280px. |
| Production | Squash merge `69ad7650b9d331ea3ba96f8547f9cdb4ed882f0e` (PR #143) at 2026-12-08T09:54:10Z. Same Production deployment `dpl_4YxFqUWNUxPv6A1GuipVXAysD44y`. Live `https://tejas.dhe.org.in/` server HTML has zero “Register Now”. Live `https://tejas.dhe.org.in/results` is the date-only placeholder. |
| Not taken from PR #109 | `app/privacy/page.tsx` and `app/refund-policy/page.tsx` were not copied. `/terms` was not created: the old draft is labelled “Draft — under review” and is not approved wording. |
| Remaining risk | Footer “School registration” still opens the closed registration page, which is the information page, not a new registration. `/privacy` and `/refund-policy` return HTTP 404 on Production because those routes are not in the current app. They were not created or edited. |

## Excluded and held

| Item | Status | Why |
| --- | --- | --- |
| `/privacy` | EXCLUDED | Owner excluded the Privacy Policy. |
| `/refund-policy` | EXCLUDED | Owner excluded the Refund Policy. |
| `/terms` | OWNER INPUT REQUIRED | No approved terms text is in the repository. |
| PR #138 | BLOCKED | Merge hold. Gates 10 and 15 blocked. Gate 12 is not a release pass. |

## Not started in this revision

PRs #110–#116 are still open on obsolete bases and have not been rebased. Live defects still open: printed-book wording, unsupported subject-page claims, FAQ server HTML, Hall of Fame school names, sitemap accuracy beyond the new `/results` entry, Mathematics/English book recommendations, the “Talent Development Ecosystem” description, and mock-test timer persistence.
