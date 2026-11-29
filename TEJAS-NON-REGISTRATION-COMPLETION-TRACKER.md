# TEJAS Non-Registration Completion Tracker

**Reference:** TEJAS-Cursor-Master-Prompt-v2.md (29 Nov 2026)  
**Updated:** 30 Nov 2026 (all eligible phase PRs opened)  
**Rule:** No P9; no registration/login/payment/UTR/OCR/fee/schema changes; no Production SQL; no silent D1–D9 decisions.

## PR stack (merge order)

| Order | PR | Phase | Branch | SHA | Status |
|------:|----|-------|--------|-----|--------|
| 1 | [#80](https://github.com/dhevb/tejas/pull/80) | P0–P2a + partial P1/P3/P4a/P7 | `fix/p0-p1-p2a-master-prompt-v2` | `095fd78` | OPEN (base for stack) |
| 2 | [#81](https://github.com/dhevb/tejas/pull/81) | P4b SEO | `seo/p4b-search-readiness` | `315df38` | OPEN → base #80 |
| 3 | [#82](https://github.com/dhevb/tejas/pull/82) | P2b design | `design/p2b-site-improvements` | `9b927c1` | OPEN → base #80 |
| 4 | [#83](https://github.com/dhevb/tejas/pull/83) | P6 mock-test quality | `content/p6-mock-test-quality` | `0ed977c` | OPEN → base #80 |
| 5 | [#84](https://github.com/dhevb/tejas/pull/84) | P5 a11y + e-book | `accessibility/p5-performance` | `e57879a` | OPEN → base #80 |
| 6 | [#85](https://github.com/dhevb/tejas/pull/85) | P8 results readiness | `feat/p8-results-readiness` | `cb02307` | OPEN → base #80 |
| 7 | [#86](https://github.com/dhevb/tejas/pull/86) | P7 bank reconciliation | `security/p7-privacy-reconciliation` | `828ae40` | OPEN → base #80 |
| 8 | [#87](https://github.com/dhevb/tejas/pull/87) | P3 content cleanup | `content/p3-complete-cleanup` | `d3aa69a` | OPEN → base #80 |

**Merge note:** Prefer merge #80 first, then retarget or rebase the others onto `main`. Do not merge agent PRs out of order without resolving conflicts. Agent does **not** merge.

---

## Phase status

### P0 — Countdown — DONE — VERIFIED (PR #80)
### P1 — Late registration display — DONE — VERIFIED (PR #80)
### P2a — Design bugs — DONE — VERIFIED (PR #80)
### P2b — Design improvements — DONE — VERIFIED (PR #82)
- TODO(owner): real lamp SVG favicon; whether to delete orphaned Olympiad sections out of nav
- Left frozen: individual register CTA wording; learn/register raw URL string

### P3 — Content cleanup — DONE — VERIFIED (PR #87)
- Future Tech IoT rewrite; CertificatePreview removed; coming-soon redirects; HoF cleanup; D1 dual options drafted
- **BLOCKED — OWNER DECISION:** D1 (exam pattern), D2 (Maths 6–10), D4 (Hindi org / vision), D5 (English Connection)

### P4a — SEO critical — DONE — VERIFIED (PR #80)
- **BLOCKED — OWNER DECISION D6:** disallow GPTBot/ClaudeBot if desired

### P4b — Search readiness — DONE — VERIFIED (PR #81)
- llms.txt, glance page, Event/Product JSON-LD, OG cards
- **BLOCKED — OWNER DECISION:** D1 duration, foundingDate, D9 IndexNow script

### P5 — A11y + performance — DONE — VERIFIED (PR #84)
- lang=hi helpers; Range/cache e-book; compress-ebooks.sh (owner run); next/image home
- Frozen: Hindi wrappers inside school / learn register forms
- Note: private max-age=86400 means revoked access may remain cached ≤24h

### P6 — Mock-test quality — DONE — VERIFIED (PR #83)
- RC passages for 40 English tests; explanationAvailable false EN/Maths; 4/0→4/20; QA tests
- Extra: mat-c04-mt04 Q14 `5/0`→`4/11` — **TODO(owner) confirm distractor**
- **BLOCKED — REGISTRATION FREEZE:** Q23–25 score exclusion (submit API)
- **BLOCKED — OWNER DECISION:** reviewStatus approval; sample paper PDFs

### P7 — Security / privacy — DONE — VERIFIED (PR #80 policies/CSP/Dependabot + PR #86 reconciliation)
- Read-only bank export + statement match; never mutates payment status
- **BLOCKED — REGISTRATION FREEZE:** staff session fail-closed (`lib/registration/staff.ts` → P9)
- **BLOCKED — OWNER DECISION D8:** retention / refund finalisation

### P8 — Results readiness (safe) — DONE — VERIFIED (PR #85)
- /results disabled lookup; certificate specimens; /verify design; held migration STOP
- **BLOCKED — OWNER DECISION D7:** tie rule, lookup, marks vs awards, signatories, OMR format
- Held migration not applied anywhere

### P9 — BLOCKED — REGISTRATION FREEZE (until 2 Dec 2026 + owner “start P9”)
### P10 — NOT APPLICABLE (later session)

---

## Owner decisions still required

| ID | Topic | Consequence |
|----|-------|-------------|
| D1 | Keep or remove exam pattern / negative marking; exam duration | P3/P4b duration + FAQ/syllabus alignment |
| D2 | Maths 6–10 paper shape | Syllabus vs paper mismatch |
| D4 | Official Hindi org name; vision; founding year; social URLs | Navbar strip; About; Organization JSON-LD |
| D5 | English Connection 2026–27 partner? HoF school spellings/counts | Partner mentions; HoF claims |
| D6 | Allow AI training bots? | robots.txt GPTBot/ClaudeBot |
| D7 | Results tie/lookup/marks/signatories/OMR | Functional /results |
| D8 | Retention + refund rule; PAN need | Policy drafts leave “Draft” |
| D9 | Is IndexNow key confirmed? | Whether to add ping script |

---

## Registration freeze leftovers (after 2 Dec / P9)

- Q23–25 scoring exclusion in submit API  
- Staff session fail-closed when staff table down  
- Consent checkboxes, rate-limit store, TEJAS_PORTAL_SECRET fail-closed, etc. (full P9 list)

---

## Reports in worktrees / branches

| Phase | Report file |
|-------|-------------|
| P2b | `TEJAS-P2B-SITE-IMPROVEMENTS-REPORT.md` |
| P3 | `TEJAS-P3-COMPLETE-CLEANUP-REPORT.md` |
| P4b | `TEJAS-P4B-SEARCH-READINESS-REPORT.md` |
| P5 | `TEJAS-P5-ACCESSIBILITY-PERFORMANCE-REPORT.md` |
| P6 | `TEJAS-P6-MOCK-TEST-QUALITY-REPORT.md` |
| P7 | `TEJAS-P7-RECONCILIATION-REPORT.md` |
| P8 | `TEJAS-P8-RESULTS-READINESS-REPORT.md` + `docs/TEJAS-P8-RESULTS-READINESS-DESIGN.md` |
