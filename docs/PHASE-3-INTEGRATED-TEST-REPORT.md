# Phase 3 — Integrated test report

Branch `integration/phase3-release-candidate` (local only, never pushed), HEAD
`a26b79aa99e0d4d5e4a67a0c0c2578c63dd1c82d`, 36 commits ahead of unchanged `origin/main` eb7e7bb.
Integration order: #104 → #105 → #106 → #107 → #108 → #109 → #110 → #111 → #112 → #113 → #114 →
#115 → #116 → #117 → #118, with IF-1…IF-8 resolutions from `docs/PHASE-3-INTEGRATION-FIX-REPORT.md`.

## Full-suite results

| Gate | Command | Result |
|---|---|---|
| Unit/integration tests | `npm test` | **338/338 PASS, 0 fail** |
| TypeScript | `npx tsc --noEmit` | PASS (after clearing stale `.next/types` from branch switching) |
| Lint | `npm run lint` | PASS, no errors |
| Production build | `npm run build` | PASS |

For comparison, Phase 2 predicted 332 integrated tests across the individual PRs; the branch runs
exactly those plus **6 new** integration regression tests
(`lib/portal/integration-regressions.test.ts`). Target "zero unexplained failures, zero newly
introduced type/lint/build errors" — **met**. No test was suppressed, skipped or weakened.

## Focused regression evidence

- Auth/staff focused suites (RBAC, RBAC hardening, PAN access, UTR claim, payee-name, activation
  timing, OCR runtime guidance, paid export, password reset, stream correction, reconciliation):
  **60/60 PASS** on the integrated branch.
- Unauthenticated boundary probes against the local integrated build:
  - `GET /api/learn/staff/payments/export` → **401**
  - `GET /api/learn/staff/reconciliation` → **401**
  - `POST /api/learn/staff/password-reset` (no auth) → **401**
  - `/learn/dashboard` (no session) → **307** to login
  - `/learn/staff` → 200 (staff login UI), `/schools/register/review` → 200 (Owner login UI)
- Synthetic payment/entitlement behaviour is covered inside the suite above (confirmed-only totals,
  rejected/pending exclusion, UTR masking/duplicates, entitlement gates) — **synthetic fixtures
  only; no real records were read or written**.

## Route / redirect / sitemap smoke (local integrated build, port 3252)

200: `/`, `/about`, `/contact`, `/resources`, `/prepare`, `/olympiads`, `/olympiads/english`,
`/olympiads/mathematics`, `/olympiads/technology`, `/syllabus`, `/faq`, `/hall-of-fame`, `/learn`,
`/learn/login`, `/results`, `/privacy`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`,
`/favicon.ico`, `/apple-icon.png`.
308 (permanent redirects): `/olympiads/science`, `/prepare/ebook`, `/beta`.
Sitemap: `/rankings` absent, `/syllabus/english` present ×1, `/results` present ×1, 27 entries with
the single fixed `CONTENT_UPDATED` (2026-12-03 IST). Server stopped after the run.

## Per-cluster status

| Cluster | PRs | Integrated result |
|---|---|---|
| Staff | #104 #105 #106 #107 #108 | PASS — conflicts resolved per IF-2/IF-7/IF-8; blockers-as-reported only (authorisation gates are the PRs' own documented preconditions) |
| Frontend | #109 #110 #111 #112 #113 #114 #115 #116 | PASS — IF-3/IF-4/IF-5/IF-6 applied; no copy invented |
| Documentation | #117 #118 | PASS — merged clean |

Each original PR was previously verified green on its own branch in Phase 2 (tests/tsc/lint/build);
integration preserves that state additively (338 = sum of parts + 6 new guards).

## Known restraints (unchanged from the PRs, not introduced by integration)

- Staff features remain fail-closed until their own authorisation env vars are configured (recorded
  per PR in Phase 2). Not a test failure; not changed to force green.
- Maths/English re-publication is honestly blocked by M2 until D-23/D-24 decisions (test fixtures
  were aligned to this reality under IF-5; no content was fabricated).
- Student/portal interiors that need a real session were not exercised with credentials; see
  `docs/PHASE-3-PREVIEW-VISUAL-QA.md` (NOT TESTED, not claimed).

**Result: PASS** — the stack integrates with zero unexplained failures.
