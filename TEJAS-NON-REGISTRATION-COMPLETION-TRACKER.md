# TEJAS Non-Registration Completion Tracker

**Reference:** TEJAS-Cursor-Master-Prompt-v2.md (29 Nov 2026)  
**Final report:** `TEJAS-NON-REGISTRATION-FINAL-REPORT.md`  
**Base:** [PR #80](https://github.com/dhevb/tejas/pull/80) (`fix/p0-p1-p2a-master-prompt-v2` @ `21eeab0`) — OPEN  
**Updated:** 30 Nov 2026 (post review-fix rebase + Preview QA)  
**Rule:** No P9; no registration/login/payment/UTR/OCR/fee/schema changes; no Production SQL; no silent D1–D9 decisions; no merges by agent.

## Classification legend

| Status | Meaning |
|--------|---------|
| DONE — VERIFIED | Implemented, four checks PASS, Preview evidence where applicable |
| BLOCKED — OWNER DECISION | Waiting on D1–D9 / explicit confirm |
| BLOCKED — REGISTRATION FREEZE | Needs frozen files/logic |
| NOT APPLICABLE | Out of scope |
| NOT TESTED | Intentionally skipped (freeze / no owner session) |

---

## PR index (live SHAs after rebase onto `21eeab0`)

| Phase | Branch | PR | SHA | Preview |
|-------|--------|----|-----|---------|
| P0–P2a + partial | fix/p0-p1-p2a-master-prompt-v2 | [#80](https://github.com/dhevb/tejas/pull/80) | `21eeab0` | https://tejas-git-fix-p0-p1-p2a-master-prompt-v2-dhe-projects.vercel.app |
| P2b | design/p2b-site-improvements | [#82](https://github.com/dhevb/tejas/pull/82) | `ded1ae3` | https://tejas-git-design-p2b-site-improvements-dhe-projects.vercel.app |
| P3 | content/p3-complete-cleanup | [#87](https://github.com/dhevb/tejas/pull/87) | `082300e` | https://tejas-git-content-p3-complete-cleanup-dhe-projects.vercel.app |
| P4b | seo/p4b-search-readiness | [#81](https://github.com/dhevb/tejas/pull/81) | `4a683c7` | https://tejas-git-seo-p4b-search-readiness-dhe-projects.vercel.app |
| P5 | accessibility/p5-performance | [#84](https://github.com/dhevb/tejas/pull/84) | `8d05d37` | https://tejas-git-accessibility-p5-performance-dhe-projects.vercel.app |
| P6 | content/p6-mock-test-quality | [#83](https://github.com/dhevb/tejas/pull/83) | `fd2a3ba` | https://tejas-git-content-p6-mock-test-quality-dhe-projects.vercel.app |
| P7 recon | security/p7-privacy-reconciliation | [#86](https://github.com/dhevb/tejas/pull/86) | `d2a61c6` | https://tejas-git-security-p7-privacy-reconciliation-dhe-projects.vercel.app |
| P8 | feat/p8-results-readiness | [#85](https://github.com/dhevb/tejas/pull/85) | `487e3f4` | https://tejas-git-feat-p8-results-readiness-dhe-projects.vercel.app |

**Merge order (owner only):** #80 → #82 → #87 → #81 → #84 → #83 → #86 → #85  
**Ancestry:** all child merge-bases == `21eeab0`.

### Review fixes (30 Nov)
- #80: Bytespider disallow removed (D6 undecided)
- #83: Class 4 distractor restored to source `5/0` (replacement still owner)
- #85: DEMO-GOLD → Class 10 + eligibility tests
- #86: no raw narration; bounded body read; reject debit-signed credits

### Four-command matrix
All eight heads: `npm test` / `tsc --noEmit` / `lint` / `build` → **PASS** (see final report).

---

## Phase status summary

| Phase | Status |
|-------|--------|
| P0 Countdown | DONE — VERIFIED (#80); Preview countdown on olympiad page |
| P1 Late-reg display/copy | DONE — VERIFIED (#80); banner correctly hidden until after close |
| P2a Design bugs | DONE — VERIFIED (#80) |
| P2b Design improvements | DONE — VERIFIED (#82); Preview 375 evidence |
| P3 Content cleanup (eligible) | DONE — VERIFIED (#87); D1/D2/D4/D5 blocked |
| P4a SEO critical | DONE — VERIFIED (#80); D6 blocked |
| P4b Search readiness | DONE — VERIFIED (#81); D9 blocked |
| P5 A11y / e-book perf | DONE — VERIFIED (#84); `/learn` Preview smoke |
| P6 Mock-test quality | DONE — VERIFIED (#83); Q23–25 score freeze; Class-4 `5/0` owner |
| P7 CSP/Dependabot/policies | DONE — VERIFIED (#80) |
| P7 Bank reconciliation | DONE — VERIFIED (#86); Preview 401 without owner; staff fail-closed freeze |
| P8 Results safe design | DONE — VERIFIED (#85); D7 + migration apply blocked |
| P9 Registration-affecting | BLOCKED — REGISTRATION FREEZE |
| P10 Next session | NOT APPLICABLE |

---

## BLOCKED — OWNER DECISION

D1 exam pattern/duration · D2 Maths 6–10 · D3 late-reg close date · D4 Hindi/vision/founding/social · D5 English Connection / HoF verify · D6 AI bots disallow (incl. whether to block Bytespider) · D7 results rules · D8 refund/retention · D9 IndexNow · **P6 Class-4 distractor replacement for source `5/0`** · favicon SVG · PDF compress approve · P8 held migration apply

## BLOCKED — REGISTRATION FREEZE

P9 entire · Q23–25 submit scoring · `staff.ts` fail-closed · frozen form field/handler/Hindi wrappers where required for process
