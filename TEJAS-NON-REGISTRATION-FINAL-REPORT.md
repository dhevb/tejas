# TEJAS Non-Registration Work — Final Report

**Date:** 30 November 2026  
**Reference:** TEJAS-Cursor-Master-Prompt-v2.md  
**Live site:** https://tejas.dhe.org.in  
**Rule followed:** No P9; no registration/login/payment/UTR/OCR/fee/schema changes; no Production SQL; no silent D1–D9 decisions; no merges by agent.

---

## Verdict

All **eligible** Master Prompt v2 non-registration work is implemented and opened as stacked PRs against `fix/p0-p1-p2a-master-prompt-v2`. Owner merge + Preview QA remain. Items that require owner decisions or the registration freeze are documented as blocked (not skipped silently).

---

## PR stack (merge order)

Merge **#80 first**, then the others in any order that resolves cleanly (prefer this sequence to reduce conflicts):

| Order | PR | Phase | Branch | Head SHA | Tests (agent-reported) |
|------:|----|-------|--------|----------|------------------------|
| 1 | [#80](https://github.com/dhevb/tejas/pull/80) | P0, P1, P2a, partial P3/P4a/P7 | `fix/p0-p1-p2a-master-prompt-v2` | `de60cd2` | pass (base) |
| 2 | [#82](https://github.com/dhevb/tejas/pull/82) | P2b design | `design/p2b-site-improvements` | `9b927c1` | tsc/lint/test/build |
| 3 | [#87](https://github.com/dhevb/tejas/pull/87) | P3 content | `content/p3-complete-cleanup` | `d3aa69a` | 185 tests + build |
| 4 | [#81](https://github.com/dhevb/tejas/pull/81) | P4b SEO | `seo/p4b-search-readiness` | `315df38` | 196 tests + build |
| 5 | [#84](https://github.com/dhevb/tejas/pull/84) | P5 a11y / e-book | `accessibility/p5-performance` | `e57879a` | 183 tests + build |
| 6 | [#83](https://github.com/dhevb/tejas/pull/83) | P6 mock quality | `content/p6-mock-test-quality` | `0ed977c` | 189 tests + build |
| 7 | [#86](https://github.com/dhevb/tejas/pull/86) | P7 reconciliation | `security/p7-privacy-reconciliation` | `828ae40` | 201 tests + build |
| 8 | [#85](https://github.com/dhevb/tejas/pull/85) | P8 results design | `feat/p8-results-readiness` | `cb02307` | 191 tests + build |

All phase PRs use **base** `fix/p0-p1-p2a-master-prompt-v2` (PR #80). Agent did **not** merge and did **not** deploy Production.

---

## What shipped per phase

### PR #80 — Foundation (P0 / P1 / P2a / P4a / partial P3 & P7)
- IST countdown (`REGISTRATION_CLOSES_AT`); hide at zero; no `aria-live`
- Late-registration helpers + site banner (display only)
- Payment/UTR **copy only** (wrong-account note; confirmation-page wording)
- Button `h-14`, navbar 5+More, Hindi `:lang(hi)` CSS, SearchBox removed
- Syllabus `createMetadata`, sitemap/robots AI bots, `/results` placeholder
- CSP Report-Only, Dependabot, draft `/privacy` `/terms` `/refund-policy`
- Coming-soon olympiad redirects; contact form removed

### PR #82 — P2b design ([P2b agent](71b7fc2f-9fbe-4457-9281-709410df29ee))
- Home → 7 sections; unified “Register your school”; typography ≥12 px
- Syllabus class buttons + Print; `/learn` 5-step presentation
- Mobile bottom bar; Olympiad tabs → 5; favicon 32/180
- Report: `TEJAS-P2B-SITE-IMPROVEMENTS-REPORT.md`
- **TODO(owner):** real lamp SVG favicon; whether to delete un-tabbed portal sections

### PR #87 — P3 content ([P3 agent](55f58df8-6c89-4453-a63d-158e83bf0ac9))
- Future Tech rewritten around IoT books; samples from catalog (no invented answers)
- Copy sweep (outdated/negative/printed-book public wording); CertificatePreview removed
- HoF: 2025 Overall Toppers; neutral school claims; resources list 3 streams
- D1 Option A/B prepared in `docs/owner-decisions/D1-exam-pattern.md` (not applied live)
- Report: `TEJAS-P3-COMPLETE-CLEANUP-REPORT.md`

### PR #81 — P4b SEO ([P4b agent](7533df56-a628-4c82-8bf4-b8cb004a893f))
- Keyword-first titles; Organization/Event/Product JSON-LD; Last updated
- `/llms.txt`, `/llms-full.txt`; `/about/tejas-olympiad`; OG images
- IndexNow script **not** added → D9
- Report: `TEJAS-P4B-SEARCH-READINESS-REPORT.md`

### PR #84 — P5 a11y / performance ([P5 agent](cc7fbe56-d6c5-4dc1-a750-2722ad1c60d8))
- `lang="hi"` helpers; descriptive links; heading fixes; no nested `<main>` on syllabus
- E-book: Range 206, `Cache-Control: private, max-age=86400`, progress UI
- `scripts/compress-ebooks.sh` (does not replace originals)
- Home `next/image`
- Report: `TEJAS-P5-ACCESSIBILITY-PERFORMANCE-REPORT.md`
- **Note:** private cache may retain a PDF up to 24h after entitlement revoke

### PR #83 — P6 mock quality ([P6 agent](ab7f69cb-9cfe-4a44-bed0-5e03cab60ac1))
- RC passages extracted into all 40 English Section-C tests; UI collapsible passage
- EN/Maths `explanationAvailable: false`; Future Tech kept
- Maths `4/0` → `4/20`; extra `5/0` → `4/11` (**TODO(owner) confirm distractor**)
- Content-QA tests added
- Q23–25 score exclusion **BLOCKED — REGISTRATION FREEZE** (submit API)
- Report: `TEJAS-P6-MOCK-TEST-QUALITY-REPORT.md`

### PR #86 — P7 reconciliation ([P7 agent](a705b349-7604-430a-ad68-47c2dbcd9140))
- Owner-only CSV/XLSX export + statement match (UTR+amount); never mutates status
- Synthetic fixtures; no PAN; no bank secrets in git
- Staff session fail-closed **BLOCKED — REGISTRATION FREEZE** (`staff.ts` → P9)
- Report: `TEJAS-P7-RECONCILIATION-REPORT.md`

### PR #85 — P8 results design ([P8 agent](d1b981f1-f6e1-4410-adeb-a21c9eb41113))
- `/results` disabled lookup UI (“Opens 12 Jan 2027”)
- Certificate specimen components; `/verify/[code]` placeholder (`noindex`)
- Held migration draft only — **STOP / ROLLBACK**, not applied
- D7 documented; no Production data
- Report: `TEJAS-P8-RESULTS-READINESS-REPORT.md`

---

## BLOCKED — OWNER DECISION (D1–D9)

| ID | Topic | Where documented | Action needed |
|----|--------|------------------|---------------|
| D1 | Exam pattern keep vs remove; duration wording | `docs/owner-decisions/D1-exam-pattern.md`; glance page “To be confirmed” | Choose Option A or B; confirm 50+10 vs 60 |
| D2 | Maths 6–10 paper shape | P3 report | Confirm 45+5 A-R vs 40+5 HOTS+5 A-R |
| D3 | When late registration finally closes | `LATE_REGISTRATION_OPEN` | Set false when ready |
| D4 | DHE Hindi name; vision; foundingDate; social URLs | About TODO; JSON-LD | Supply text/URLs |
| D5 | English Connection 2026–27; HoF school/medal verify | P3 / HoF TODOs | Confirm |
| D6 | Disallow GPTBot/ClaudeBot? | robots currently allow | Confirm |
| D7 | Results tie rule, lookup, marks, signatories, OMR | `docs/TEJAS-P8-RESULTS-READINESS-DESIGN.md` | Decide before live results |
| D8 | Refund + retention | privacy/refund drafts | Lawyer/owner |
| D9 | IndexNow key confirmation | `docs/INDEXNOW-BLOCKED-D9.md` | Confirm before script |

Also: P6 Class 4 distractor `4/11`; favicon SVG; approve PDF compression outputs; P8 held migration apply only after approval.

---

## BLOCKED — REGISTRATION FREEZE (until 2 Dec 2026 + “start P9”)

| Item | Reason |
|------|--------|
| All P9 items (rate limits, portal secret fail-closed, consent checkboxes, form UX, enforce CSP, PAN crypto) | Explicit freeze |
| Q23–25 scoring exclusion in submit API | Touches `app/api/learn/tests/**` |
| Staff session fail-closed in `lib/registration/staff.ts` | Frozen folder |
| Registration form field/handler changes (including some Hindi wrappers / CTA strings in frozen files) | Freeze |

---

## Security / privacy impact

- No Production SQL or data writes
- Reconciliation is read-only; statuses never auto-changed
- Policy pages remain **Draft — under review**
- `/verify` is `noindex`; specimen certificates only; design-preview flag must stay off in Production
- CSP remains **Report-Only** (enforce after clean week — P9)
- Analytics events remain non-PII (category/source only)

---

## Owner QA checklist (Preview)

After merging #80 and stacking merges:

1. Countdown on Olympiad pages; late banner only after 30 Nov 23:59 IST  
2. Navbar: no horizontal scroll at 1280/1366/1536/375  
3. Home 7-section layout; mobile bottom bar; Register CTA wording  
4. `/llms.txt`, `/about/tejas-olympiad`, olympiad JSON-LD (Event)  
5. E-book reader: first page via Range + progress  
6. English mock: passage visible for Q23–25  
7. Owner review: reconciliation export + synthetic statement match  
8. `/results` disabled form; `/verify/any` placeholder without sample PII  
9. School/individual/learn pay still submit unchanged (smoke)

Screenshots at **375 px** and **1366 px** recommended for #82 and #84 Preview.

---

## Tracker

Living classification table: `TEJAS-NON-REGISTRATION-COMPLETION-TRACKER.md`  
Per-phase reports live in each worktree / PR branch roots as `TEJAS-P*-*.md`.

---

## Explicitly not done (by design)

- Merge any PR / Production deploy  
- P9 registration changes  
- Inventing D1–D9 answers  
- Applying results or any other migration to Preview/Production without owner “apply”  
- Backup / DR work  
- Host migration or paid infra  
