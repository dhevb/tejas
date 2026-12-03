# Phase 3 — Security & data-integrity revalidation

Re-validated on the integrated branch `integration/phase3-release-candidate`
(`a26b79aa99e0d4d5e4a67a0c0c2578c63dd1c82d`) with **synthetic fixtures only**. No real Production
data was accessed, scanned, exported or mutated at any point; no Production database write or
migration was performed; the content-QA account was not touched.

## Checks and results

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Owner-only authorisation (paid export, reconciliation/export) | **PASS** | Routes gated (`requireLearnStaffRequest(request,"owner")`, Owner-only in #107); unauthenticated probes on integrated build: export **401**, reconciliation **401** |
| 2 | Staff/student access restrictions | **PASS** | Staff mutations behind `authorizeLearnStaffMutation`; `/learn/dashboard` unauthenticated → **307** to login; RBAC + RBAC-hardening suites green |
| 3 | Supabase RLS assumptions | **PASS (unchanged)** | No PR in the stack changes migrations/SQL/RLS; the only migration anywhere is PR #85's parked `held-migrations/…_DRAFT.sql`, never run |
| 4 | Private storage handling | **PASS (unchanged)** | No storage/bucket changes in the integrated diff |
| 5 | Payment confirmation logic | **PASS** | Reconciliation + review logic counts **confirmed only**; pending/rejected/refund kept separate (PR #107/#115 tests, synthetic) |
| 6 | Rejected/refund/pending separation | **PASS** | Same suites; review intro copy states it plainly on the gated page |
| 7 | UTR masking & duplicate protection | **PASS** | UTR masked in exports; claim duplicates rejected; UTR-claim suite green (synthetic UTRs) |
| 8 | Stream-correction audit history | **PASS** | Corrections append-only with audit events; single `remoteAppendStaffAuditEvent` on integrated tree (IF-2); correction suite green |
| 9 | Entitlement consistency | **PASS** | `contentChecked` gates publish; entitlements keyed per stream; dashboard status reasons tested |
| 10 | Password-reset token hashing, expiry, single-use | **PASS** | Hash-only storage, 30-minute expiry, single-use; reset suite green; unauthenticated reset POST → **401** |
| 11 | OCR advisory-only behaviour | **PASS** | Registry/OCR runtime suite green; `blockAutoApproval` keeps OCR advisory, fail-safe; corrected student wording in place (IF-4) |
| 12 | CSV/Excel privacy | **PASS** | Export/reconciliation columns reviewed in Phase 2 audit; no new data classes introduced by integration; exports Owner-gated |
| 13 | No secrets in changed files | **PASS** | Pattern scan across PR #104–#118 diffs (Phase 2, re-confirmed for integrated changes): only synthetic test passwords inside PR #105's tests (D-29b asks the Owner to accept/document that pattern); nothing else; no secret, cookie or token in any Phase 3 report or commit |
| 14 | Authentication/SSO integrity | **PASS** | Vercel SSO/Deployment Protection untouched; `vercel.json` (`git.deploymentEnabled.main=false`) untouched; no bypass created |

Suite evidence: full integrated `npm test` **338/338**; focused auth/staff suites **60/60**
(RBAC, RBAC hardening, PAN access, UTR claim, password reset, stream correction, paid export,
reconciliation, OCR). Boundary probes were read-only against a local build of the integrated branch.

## Explicitly NOT done (by rule)

- No real Production payment scan/export (D-30 undecided) — reconciliation verified on fixtures.
- No real student/school/UTR/entitlement/attempt record read or changed.
- No Production migration executed; PR #85's draft SQL stayed parked.
- No credentials used: staff/Owner/student interiors needing real logins remain NOT TESTED for
  credentialed flows (visual QA doc), which is not claimed as passed here.

## Residual items for the Owner (not failures)

- **D-29b:** accept or change PR #105's synthetic-test password pattern.
- Staff features stay fail-closed until their authorisation env vars are set per PR (deliberate).
- PR #86's competing reconciliation engine needs D-27 before any security deep-dive is meaningful.

**Result: PASS** on every revalidated item; no security regression introduced by integration.
