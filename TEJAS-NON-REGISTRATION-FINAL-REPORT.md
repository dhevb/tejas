# TEJAS Non-Registration Work — Final Report

**Date:** 30 November 2026 (review-fix + rebase QA pass)  
**Reference:** TEJAS-Cursor-Master-Prompt-v2.md  
**Live site:** https://tejas.dhe.org.in  
**Rule followed:** No P9; no registration/login/payment/UTR/OCR/fee/schema changes; no Production SQL; no silent D1–D9 decisions; no merges by agent; Preview only.

---

## Verdict

Review findings for PRs **#80–#87** were fixed on their phase branches, all child branches were **rebased onto foundation `21eeab0`**, and the four required commands **PASS** on every final head. Preview visual/auth evidence was captured on Vercel Preview URLs. **Owner merge + Production remain blocked pending explicit approval.**

---

## PR status table (actual GitHub, 30 Nov 2026)

| PR | Phase | Branch | Base | Head SHA | Vercel | Preview URL |
|----|-------|--------|------|----------|--------|-------------|
| [#80](https://github.com/dhevb/tejas/pull/80) | P0–P2a + partial | `fix/p0-p1-p2a-master-prompt-v2` | `main` | tip (docs ≥ `61c884e`) | SUCCESS | https://tejas-git-fix-p0-p1-p2a-master-prompt-v2-dhe-projects.vercel.app |
| [#82](https://github.com/dhevb/tejas/pull/82) | P2b design | `design/p2b-site-improvements` | foundation | `68418b6` | SUCCESS | https://tejas-git-design-p2b-site-improvements-dhe-projects.vercel.app |
| [#87](https://github.com/dhevb/tejas/pull/87) | P3 content | `content/p3-complete-cleanup` | foundation | `36693e4` | SUCCESS | https://tejas-git-content-p3-complete-cleanup-dhe-projects.vercel.app |
| [#81](https://github.com/dhevb/tejas/pull/81) | P4b SEO | `seo/p4b-search-readiness` | foundation | `72adfa5` | SUCCESS | https://tejas-git-seo-p4b-search-readiness-dhe-projects.vercel.app |
| [#84](https://github.com/dhevb/tejas/pull/84) | P5 a11y/perf | `accessibility/p5-performance` | foundation | `65ea430` | SUCCESS | https://tejas-git-accessibility-p5-performance-dhe-projects.vercel.app |
| [#83](https://github.com/dhevb/tejas/pull/83) | P6 mock quality | `content/p6-mock-test-quality` | foundation | `1a9102c` | SUCCESS | https://tejas-git-content-p6-mock-test-quality-dhe-projects.vercel.app |
| [#86](https://github.com/dhevb/tejas/pull/86) | P7 reconciliation | `security/p7-privacy-reconciliation` | foundation | `871c170` | SUCCESS | https://tejas-git-security-p7-privacy-reconciliation-dhe-projects.vercel.app |
| [#85](https://github.com/dhevb/tejas/pull/85) | P8 results design | `feat/p8-results-readiness` | foundation | `8095a82` | SUCCESS | https://tejas-git-feat-p8-results-readiness-dhe-projects.vercel.app |

**Ancestry:** children listed above were rebased onto foundation `61c884e` (merge-base verified). Later docs-only commits on #80 do not change application code.  
**Suggested conflict-safe merge order:** #80 → #82 → #87 → #81 → #84 → #83 → #86 → #85.  
**Agent did not merge and did not deploy Production.**

---

## Review fixes completed

### PR #80 — Bytespider / D6
- **PASS:** Removed unapproved site-wide `Bytespider` disallow from `app/robots.ts`.
- Preview `/robots.txt` confirms **no Bytespider** rule; GPTBot/ClaudeBot remain Allow pending **D6**.
- Tracker/report SHAs updated to live heads (this document).

### PR #83 — Maths Class 4 distractor
- **PASS (source-backed):** Reverted invented `4/11` → source value `5/0` for `mat-c04-mt04` Q14 option D.
- Tests assert only the allowlisted source-backed zero-denominator case; replacement remains **OWNER DECISION** (not assumed approved).

### PR #85 — Future Tech DEMO-GOLD
- **PASS:** Synthetic `DEMO-GOLD` uses **Class 10** (eligible for Future Tech 6–10).
- Eligibility test covers all synthetic demo records vs stream class ranges.
- `/verify/[code]` remains placeholder + `X-Robots-Tag: noindex`; no live student lookup.
- Held P8 migration **not applied**.

### PR #86 — Reconciliation privacy / body / credit
- **PASS:** Raw narration not exposed/exported; safe generic label only.
- Bounded body read before parse (works without / with lying Content-Length).
- Credit-column values with debit/negative sign rejected.
- Owner-only read-only; Preview unauthenticated: `GET /export` → **401**, `POST /statement` → **401**.
- Synthetic fixtures only; no PAN in matching output.

---

## Required checks (executed on each final head)

Commands: `npm test` · `npx tsc --noEmit` · `npm run lint` · `npm run build`

| Branch head | test | tsc | lint | build |
|-------------|------|-----|------|-------|
| #80 `21eeab0` (pre-docs; code same as `61c884e`) | PASS 19.1s | PASS 8.2s | PASS 22.0s | PASS 71.5s |
| #82 `ded1ae3` → rebased `68418b6` | PASS 20.6s | PASS 18.1s | PASS 8.1s | PASS 63.3s |
| #87 `082300e` → rebased `36693e4` | PASS 20.9s | PASS 19.3s | PASS 14.6s | PASS 65.1s |
| #81 `4a683c7` → rebased `72adfa5` | PASS 17.9s | PASS 16.6s | PASS 7.3s | PASS 63.7s |
| #84 `8d05d37` → rebased `65ea430` | PASS 20.8s | PASS 17.8s | PASS 9.5s | PASS 65.5s |
| #83 `fd2a3ba` → rebased `1a9102c` | PASS 18.0s | PASS 15.9s | PASS 8.0s | PASS 61.0s |
| #86 `d2a61c6` → rebased `871c170` | PASS 17.7s | PASS 16.7s | PASS 9.0s | PASS 70.4s |
| #85 `487e3f4` → rebased `8095a82` | PASS 20.1s | PASS 8.7s | PASS 7.6s | PASS 201.3s |

Four-command PASS was executed on the listed pre-docs-rebase heads; children were then rebased onto docs-only foundation `61c884e` (code trees unchanged). Logs: local `C:\Users\Admin\Desktop\tejas\qa-results\`.

---

## Preview QA evidence

Screenshots saved under Cursor browser-screenshots (agent machine):  
`pr80-home-375.png`, `pr80-home-desktop-1366.png`, `pr80-results-disabled.png`, `pr82-home-375.png`, `pr85-verify-DEMO-GOLD.png`, `pr85-results-disabled-lookup.png`.

| Check | Result | Evidence |
|-------|--------|----------|
| #80 home 375 / 1366, no horizontal overflow | **PASS** | CDP `scrollWidth==clientWidth` at 375 and 1366; screenshots |
| Countdown (Olympiad page) | **PASS** | Maths portal shows live countdown (e.g. `00 DAYS / HH / MM / SS`) before `REGISTRATION_CLOSES_AT` |
| Late-registration banner | **PASS (expected hidden)** | Phase still `open` until `2026-11-30T23:59:59+05:30`; banner only when `late` |
| #82 home structure / bottom bar | **PASS** | Quick-actions nav present; overflow false at 375 |
| #84 `/learn` entitlement/copy | **PASS** | Parent guide + publication counts; no real payment performed |
| #85 `/results` disabled lookup | **PASS** | Inputs/button disabled; “Opens 12 Jan 2027” |
| #85 `/verify/DEMO-GOLD` placeholder | **PASS** | Layout preview only; no issued certificate / no live record |
| #85 verify noindex | **PASS** | Response `X-Robots-Tag: noindex` |
| #86 recon unauthenticated | **PASS** | export/statement → **401** `{ok:false}` |
| #80 robots Bytespider | **PASS** | Absent from Preview `/robots.txt` |
| Real registration/payment submissions | **NOT TESTED** (freeze) | Intentionally skipped |
| Owner-authenticated recon UI with synthetic CSV | **NOT TESTED** | No owner session in Preview; code+unit tests cover matching |
| English mock RC passages in live portal | **NOT TESTED** | Requires entitled student session; covered by unit/content tests on #83 |

---

## Security / privacy findings

- Reconciliation remains owner-only and read-only; no payment/status mutation APIs in recon code.
- Narration/PAN/mobile/account identifiers stripped from export/display path (tests on #86).
- Upload body bounded before `formData` parse.
- `/verify` noindex; specimen/demo only; DEMO-GOLD Class 10 Future Tech eligible.
- No Production SQL, no held migration apply, no backup/DR actions, no secrets in reports.

---

## BLOCKED — OWNER DECISION (D1–D9 + leftovers)

| ID | Topic | Status |
|----|--------|--------|
| D1 | Exam pattern keep vs remove; duration | BLOCKED |
| D2 | Maths 6–10 paper shape | BLOCKED |
| D3 | When late registration finally closes | BLOCKED (`LATE_REGISTRATION_OPEN` still true) |
| D4 | DHE Hindi name; vision; foundingDate; social | BLOCKED |
| D5 | English Connection 2026–27; HoF verify | BLOCKED |
| D6 | Disallow GPTBot/ClaudeBot/Bytespider? | BLOCKED — robots currently Allow; Bytespider not restricted |
| D7 | Results tie/lookup/marks/signatories/OMR | BLOCKED |
| D8 | Refund + retention | BLOCKED |
| D9 | IndexNow key | BLOCKED |
| P6 | Class 4 distractor replacement for source `5/0` | BLOCKED — keep `5/0` until owner chooses |
| — | Favicon SVG; PDF compress approve; P8 migration apply | BLOCKED |

---

## BLOCKED — REGISTRATION FREEZE (through 1 Dec 2026 IST + explicit `start P9`)

| Item | Reason |
|------|--------|
| All P9 items | Explicit freeze |
| Q23–25 scoring exclusion in submit API | Touches `app/api/learn/tests/**` |
| Staff session fail-closed in `lib/registration/staff.ts` | Frozen folder |
| Registration form field/handler changes | Freeze |

---

## Explicit confirmation

- **No PR was merged.**
- **No Production deployment or promotion.**
- **No Production SQL / Supabase data mutation.**
- **No held P8 results migration applied.**
- **No backup/DR workflow activated or modified.**
- **No D1–D9 decisions invented.**
- **No P9 work started.**

---

## Tracker

Living classification: `TEJAS-NON-REGISTRATION-COMPLETION-TRACKER.md`  
Phase reports: `TEJAS-P*-*.md` on each PR branch.
