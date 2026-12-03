# Phase 3 — Authenticated Preview visual QA

**Method (legitimate Owner authentication only):** the Cursor browser profile already held a valid
Vercel SSO session, so the protected Preview deployments loaded directly in-browser. No bypass token
was created, no cookie/token was read, printed or copied, SSO/Deployment Protection was never
changed, and no Preview was made public. Per-branch Preview URLs
(`tejas-git-masterlist-<branch>-dhe-projects.vercel.app`) were inspected with `browser_navigate` +
`browser_snapshot` + screenshots + `Runtime.evaluate` overflow probes. Device emulation was cleared
and the browser unlocked at the end.

**Scope honesty:** each PR Preview shows only that branch's changes on `main` (e.g. G2's Preview
still has the pre-G1 navbar). The integrated stack itself has no deployed Preview; its rendering is
proven by the local integrated build (route smoke + tests). Labels: PASS / BLOCKED / NOT TESTED.

Screenshots (Cursor browser-screenshots folder):
`p3-g2-home-1366.png`, `p3-g2-home-375.png`, `p3-g1-mobile-menu-375.png`, plus
`page-2026-12-03T06-19-16-761Z.png` … `page-2026-12-03T06-21-03-459Z.png` (contact, FAQ, olympiads,
login, owner review, hall-of-fame, about, home@1920, syllabus).

## Page × viewport matrix

| Page (Preview branch) | 375 | 768 | 1366 | 1920 | Verdict |
|---|---|---|---|---|---|
| Homepage (G2 #110) | ✔ shot | – | ✔ shot | – | PASS — H1 "TEJAS Olympiad 2026–27 — Mathematics, English & Future Tech", exam-day strip (Dates/Duration 60 min = OMR 10 + answering 50/Venue/Help), no overflow (`iw=375, sw=375`) |
| Homepage (G8 #116) | – | – | – | ✔ shot | PASS — descriptive links "Explore TEJAS Mathematics/English/Future Tech", no overflow (`iw=1920, sw=1905`) |
| Navigation + mobile menu (G1 #109) | ✔ shot | – | ✔* | – | PASS — "Open menu"→"Close menu", accordions Olympiads/Learning/Syllabus, "Student login" visible text, E-book/Portal buttons; footer has Legal (Privacy/Terms/Refund), Results 12 Jan 2027. *Desktop header verified on every page snapshot |
| About (G2 #110) | – | ✔ shot | – | – | PASS — factual hero, 2025/2026/2027 timeline; school/parent wording; no invented data |
| Contact (G3 #111) | – | – | ✔ shot | – | PASS — h2 Email/Phone/Convener/Organisation, "Office:" + Google Maps link, no dead form, prefilled "Email us" buttons |
| FAQ (G5 #113) | – | – | ✔ shot | – | PASS — category h2s (General/Olympiads/Registration/Exams/Preparation/Portal/Awards/Results/Future), new questions present (exam venue, e-book timing, ₹49/stream, attempts, forgot password, download) |
| Hall of Fame (G5 #113) | ✔ shot | – | – | – | PASS — school filter combobox (10 schools), "School 1st — Level A" badges, "Overall Toppers — 1st DHE English Olympiad 2025 (25 schools)", levels explained, 2026–27 note. (2025 names are previously published data, unchanged.) |
| Olympiads (G4 #112) | – | – | ✔ shot | – | PASS — three stream cards with facts (60 min OMR 10+50 · prizes ₹3,100/2,100/1,500 per class · Syllabus PDF · E-book + 5 mock tests ₹49), coming-soon one-liner |
| Syllabus (G4 #112) | – | – | ✔ shot | – | PASS — "Choose a subject, then your class", three subject cards, register-path separation sentences |
| Student portal login (G6 #114) | ✔ shot | – | – | – | PASS — subtitle, one-device notice, Show/Hide password toggle, forgot-password help text, "Create an account" |
| Owner review login (G7 #115) | – | – | ✔ shot | – | PASS — "Registration review is owner-only… Enter the owner password to continue." Neutral wording, gate intact |
| Owner review dashboard (interior) | – | – | – | – | **BLOCKED** — needs the Owner's token; deliberately not attempted |
| Student dashboard / test runner / result (interior) | – | – | – | – | **NOT TESTED** — needs a real student session; no credentials exist for QA and none were fabricated |

Pages from the prompt list not screenshotted on their own PR Preview but covered by the integrated
local build's route smoke (HTTP/render, **not** pixel visual): Resources, Prepare, subject pages
(English/Mathematics/Future Tech), subject syllabus pages, `/learn` landing — do not read this as
visual approval; a dedicated screenshot pass remains possible for the Owner.

## Checks applied

- Horizontal overflow: probed — none on the pages checked (375 home: none; 1920 home: none).
- Mobile menu/navigation: PASS (open/close, accordions, visible "Student login").
- Text clipping/overlap: none observed in the 13 screenshots.
- Buttons/links: interactive elements enumerated by accessibility snapshot on every page; CTAs
  present and labelled.
- Content correctness: dates, fees, streams match verified facts; no invented facts spotted.
- Missing images/broken assets: none observed (hero image renders at 1920; logo renders everywhere).
- Accessibility basics: single h1 per page observed; accordions are real buttons with states;
  **minor observation:** About page document links read "View"/"Download" (vague link text) —
  recommend a follow-up PR with descriptive labels; not changed here (outside IF-1…8).
- Auth redirects: `/learn/dashboard` 307 to login; staff APIs 401 (integrated local build).
- SEO metadata: titles as listed per page; JSON-LD presence was HTML-verified in Phase 2/3 code
  audits (not a visual item).

## Decision dependency

Whether this authenticated-session method counts as the approved visual-QA route is **D-28 —
OWNER DECISION REQUIRED**. The screenshots exist for the Owner's judgement; nothing about SSO changed.

**Overall: PASS for the 11 page/viewport combinations actually inspected; BLOCKED (owner dashboard
interior) and NOT TESTED (student interiors) are stated, not passed.**
