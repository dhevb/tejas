# TEJAS Non-Registration Completion Tracker

**Reference:** TEJAS-Cursor-Master-Prompt-v2.md (29 Nov 2026)  
**Final report:** `TEJAS-NON-REGISTRATION-FINAL-REPORT.md`  
**Base:** [PR #80](https://github.com/dhevb/tejas/pull/80) (`fix/p0-p1-p2a-master-prompt-v2`) — OPEN  
**Updated:** 30 Nov 2026  
**Rule:** No P9; no registration/login/payment/UTR/OCR/fee/schema changes; no Production SQL; no silent D1–D9 decisions.

## Classification legend

| Status | Meaning |
|--------|---------|
| DONE — VERIFIED | Implemented, tested, in a PR |
| BLOCKED — OWNER DECISION | Waiting on D1–D9 |
| BLOCKED — REGISTRATION FREEZE | Needs frozen files/logic |
| NOT APPLICABLE | Out of scope |

---

## PR index

| Phase | Branch | PR | SHA |
|-------|--------|----|-----|
| P0–P2a + partial P1/P3/P4a/P7 | fix/p0-p1-p2a-master-prompt-v2 | [#80](https://github.com/dhevb/tejas/pull/80) | de60cd2 |
| P4b | seo/p4b-search-readiness | [#81](https://github.com/dhevb/tejas/pull/81) | 315df38 |
| P2b | design/p2b-site-improvements | [#82](https://github.com/dhevb/tejas/pull/82) | 9b927c1 |
| P6 | content/p6-mock-test-quality | [#83](https://github.com/dhevb/tejas/pull/83) | 0ed977c |
| P5 | accessibility/p5-performance | [#84](https://github.com/dhevb/tejas/pull/84) | e57879a |
| P8 | feat/p8-results-readiness | [#85](https://github.com/dhevb/tejas/pull/85) | cb02307 |
| P7 recon | security/p7-privacy-reconciliation | [#86](https://github.com/dhevb/tejas/pull/86) | 828ae40 |
| P3 | content/p3-complete-cleanup | [#87](https://github.com/dhevb/tejas/pull/87) | d3aa69a |

**Suggested merge order:** #80 → #82 → #87 → #81 → #84 → #83 → #86 → #85

---

## Phase status summary

| Phase | Status |
|-------|--------|
| P0 Countdown | DONE — VERIFIED (#80) |
| P1 Late-reg display/copy | DONE — VERIFIED (#80) |
| P2a Design bugs | DONE — VERIFIED (#80) |
| P2b Design improvements | DONE — VERIFIED (#82) |
| P3 Content cleanup (eligible) | DONE — VERIFIED (#87); D1/D2/D4/D5 blocked |
| P4a SEO critical | DONE — VERIFIED (#80); D6 blocked |
| P4b Search readiness | DONE — VERIFIED (#81); D9 blocked |
| P5 A11y / e-book perf | DONE — VERIFIED (#84) |
| P6 Mock-test quality | DONE — VERIFIED (#83); Q23–25 score freeze; reviewStatus owner |
| P7 CSP/Dependabot/policies | DONE — VERIFIED (#80) |
| P7 Bank reconciliation | DONE — VERIFIED (#86); staff fail-closed freeze |
| P8 Results safe design | DONE — VERIFIED (#85); D7 + migration apply blocked |
| P9 Registration-affecting | BLOCKED — REGISTRATION FREEZE |
| P10 Next session | NOT APPLICABLE |

---

## BLOCKED — OWNER DECISION

D1 exam pattern/duration · D2 Maths 6–10 · D3 late-reg close date · D4 Hindi/vision/founding/social · D5 English Connection / HoF verify · D6 AI bots disallow · D7 results rules · D8 refund/retention · D9 IndexNow · P6 Class-4 distractor `4/11` · favicon SVG · PDF compress approve · P8 held migration apply

## BLOCKED — REGISTRATION FREEZE

P9 entire · Q23–25 submit scoring · `staff.ts` fail-closed · frozen form field/handler/Hindi wrappers where required for process
