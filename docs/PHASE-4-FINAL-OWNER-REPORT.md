# Phase 4 — Final Owner report (STOP FOR OWNER REVIEW)

Executed 3 Dec 2026 under the Phase 4 authorization. **No PR merged, no Production deployment, no
publication change, no real record altered. Results/Roll-Number work held; Bracket work not started.**

## 1. Baseline & Production safety — PASS

`origin/main` re-verified live: `eb7e7bbe13d04760b14c1fcc6778481f58fa6027` (unchanged).
`vercel.json` gate (`git.deploymentEnabled.main=false`) untouched. Production deployment/alias not
changed; no Production DB write/migration; content-QA account untouched; no secrets in any commit.

## 2. Old PRs #80–#87 — DONE per authorization

| PR | Outcome |
|---|---|
| #80 | **CLOSED** as obsolete after preservation verification (branch remains on remote) |
| #81 | Retained open; unique OG-image work preserved in **PR #122** (build-verified) |
| #82 | Retained open with comment (components not wired anywhere; no dead code recreated) |
| #83 | Retained open as source; passages recreated on current main in **PR #123** (D-24) |
| #84 | Retained open; selective cherry-pick awaits D-25 scope (Hindi parts excluded per English-only rule) |
| #85 | **HOLD — completely untouched** (Results/Roll-Number excluded; its separable work documented in Phase 3 report, nothing extracted) |
| #86 | **CLOSED**: #107 selected as the single reconciliation engine (safer, Owner-gated, tested, already integrated); #86 branch/commits preserved on remote |
| #87 | **CLOSED** as obsolete after preservation verification |

## 3. Frontend (Phase 4B) — DONE & PUSHED FIRST

Cluster PR **[#121](https://github.com/dhevb/tejas/pull/121)** (`phase4/frontend-ui-cluster`, stacked on
#120): #109→#116 integrated with IF-1/IF-3/IF-4/IF-5/IF-6 + the 6 integration regression tests.
`npm test` **338/338**, tsc/lint/build clean (Phase 3 evidence, re-run on this head).
Plus PR **[#122](https://github.com/dhevb/tejas/pull/122)** (OG images from #81).
Preview QA: the integrated Preview deployment of this branch was inspected live — integrated nav
("Student login"), exam-day region (60 min = OMR 10 + answering 50), descriptive links, legal footer
all render together; overflow probes **375px: none, 768px: none, 1920px: none** (1366px covered by
Phase 3 screenshots of the same code). Screenshots in this session were blocked because the Cursor
window was hidden/minimised — stated honestly; snapshot + overflow evidence stands, and Phase 3's
13 screenshots cover the identical pages.

## 4. Learn Staff (Phase 4C) — DONE & PUSHED

Cluster PR **[#120](https://github.com/dhevb/tejas/pull/120)** (`phase4/learn-staff-cluster`):
#104→#105→#106→#107→#108 with IF-1/IF-2/IF-7/IF-8. Standalone suite **283/283 PASS**, build clean.
Guarantees verified by tests: Owner-only gates, fail-closed auth config, confirmed-only totals,
rejected/refund/pending separate, one-UTR-one-entitlement, hash-only 30-min single-use reset
tokens, OCR advisory-only, UTR-masked exports, append-only audit. No Production env changed.

## 5. IF-1…IF-8 — PASS (carried into pushed branches)

All eight fixes live in the pushed cluster branches with the regression suite
(`lib/portal/integration-regressions.test.ts`) guarding them; details in
`PHASE-3-INTEGRATION-FIX-REPORT.md`.

## 6–8. Passages + mock-test audit + corrections — DONE & PUSHED

PR **[#123](https://github.com/dhevb/tejas/pull/123)** (`phase4/mock-passages-audit`):
- **40 reading passages** recreated (not 30 — every English Section C test), copied verbatim from
  the repo's own source DOCX files; Indian-context, fact-sampled (Aryabhata/Pongal/Panchatantra…);
  runner displays the passage; D-23 strict gate kept (PR #83's relaxed rule rejected on purpose);
  publication state pinned unchanged by test.
- Audit of **18 books / 90 tests / 2,250 questions** (`PHASE-4-MOCK-TEST-AUDIT.md` in PR #123):
  structural checks pass everywhere; 26 maths answers independently recomputed, **0 mismatches**;
  PR #83's zero-denominator defects already fixed on main (its fix script deliberately not ported);
  2,000 placeholder explanations remain honestly flagged (genuine explanations = later editorial work,
  not fabricated here).
- Evidence: `npm test` **348/348**, tsc clean, lint no errors, build PASS.

## 9. D-30 ₹98 scan — BLOCKED (documented; authorized but not safely executable)

Only the school-registration admin token exists locally; Learn Supabase credentials are not
available outside Production and #107's endpoint is not deployed (PR #120 unmerged). Pulling
Production secrets was deliberately not done (a service-role key cannot be independently guaranteed
read-only). A GET-only, minimum-fields, aggregates-only scan script mirroring #107's logic is ready
and synthetic-tested. **No repair attempted or proposed automatically.** Next route: run it via the
staff console after #120 deploys (separate authorization), or issue a read-only DB credential.
Full reasoning in `PHASE-4-BACKEND-BACKLOG.md` (PR #124).

## 10. Backend backlog (Phase 4F) — DONE (safe scope) & PUSHED

PR **[#124](https://github.com/dhevb/tejas/pull/124)** (`phase4/backend-hardening`, stacked on #120):
implemented per-account failed-login throttle (5 failures/15 min → 429; success never throttled;
email hashed, never logged) — suite **287/287**, tsc/build PASS. Reviewed/designed, no activation:
RLS/grants (fail-closed, no change needed), proof-retention design, UTR uniqueness (already
DB-enforced), email-provider design (nothing purchased), rollback/DR readiness.

## 11. Commits, branches, PRs (all OPEN & UNMERGED)

| PR | Branch | Base | Tests |
|---|---|---|---|
| #120 Learn Staff cluster | `phase4/learn-staff-cluster` | main | 283/283 |
| #121 Frontend UI cluster | `phase4/frontend-ui-cluster` | #120 branch | 338/338 |
| #122 OG images (#81 preserved) | `phase4/og-images` | #121 branch | build PASS |
| #123 Passages + audit | `phase4/mock-passages-audit` | #121 branch | 348/348 |
| #124 Backend hardening | `phase4/backend-hardening` | #120 branch | 287/287 |
| #119 Phase 3 reports (+this report) | `docs/phase-3-owner-review` | main | docs only |

## 12–13. Remaining blockers

- D-30 scan: needs #120 deployed or a read-only credential (Owner action).
- D-25 scope for #84 cherry-pick; D-31 before any email work; staff env config before staff features
  can activate in Production (future authorized step).
- 2,000 genuine explanations: editorial content work, separately scoped.
- Screenshots of the Phase 4 integrated Preview: re-take when the Cursor window is visible
  (snapshot/overflow QA already passed).

## 14. Bracket work — NOT STARTED (explicitly next phase, needs separate authorization)

**FINAL STOP — no merge, no Production deployment, no publication change, no real-data repair, no
Results/Roll-Number or Bracket implementation without the next explicit Owner instruction.**
