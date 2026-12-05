# TEJAS PR #138 Preview Test 4 Retain Pass

Date: 5 December 2026
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`
Commit: `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`

This record does not replace earlier blocked-status snapshots. Those reports remain historical. This file records only the later authorized live Preview retain check and the audit of tests that are still not approved.

## Deployment

- URL: `https://tejas-dww7y5b9x-dhe-projects.vercel.app`
- Deployment ID: `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq`
- Target: Preview
- Branch: `phase65-enforce-move-only`
- Commit: `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`

## Test 4 — retain rejection

Result: **PASS**

| Fact | Result |
|---|---|
| Owner authentication | Succeeded on this Preview deployment |
| Preview rate limiter | Healthy. The request was not rejected for unavailable rate limiting. |
| Requests sent | Exactly one |
| HTTP status | 400 |
| Application error | Retain mode is disabled. Stream corrections must move the verified payment. |
| `applyStreamCorrection` | Not reached |
| Correction RPC | Did not run |
| Database write | None |
| Student or payment record | Not modified |
| Cleanup | Not required |

The observed response is the route retain rejection returned before `applyStreamCorrection`. The deployment log for this single `POST /api/learn/staff/stream-correction` shows HTTP 400 and does not contain a correction RPC name or a Redis rate-limit failure. No retry was sent.

No secret, token, student record, payment record, or full UTR is included in this record.

## Remaining live Preview audit

Earlier local synthetic results in `docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md` are not live Preview passes and do not authorize the cases below. Test 4's authorization was limited to one retain request and does not cover any other test.

| Test | Purpose | Authorization | Live run | Effect | Fixtures | Cleanup | Blocker or dependency | Separate Owner approval |
|---|---|---|---|---|---|---|---|---|
| 1 | ₹49 move-only success | Not authorized | Not run | Mutating | Uniquely identifiable synthetic student and one verified ₹49 source entitlement | Required for every synthetic row created | Needs an approved fixture and a cleanup that removes only those rows. The existing Preview integration cleanup deletes only its own phase21 `example.test` students and entitlements; it does not cover correction audit rows. | Yes |
| 2 | Unauthenticated rejection | Not authorized | Not run | Non-mutating | None | None | The application 401 is `Staff sign-in is required.` Deployment protection can answer before the application. A method that reaches the application without a staff session, and without reading cookies, is not authorized. | Yes |
| 3 | Non-owner rejection | Not authorized | Not run | Non-mutating | A reviewer session that is not the Owner session | None | Expected application result is 403 `You do not have permission for this action.` No reviewer session is authorized for this check. | Yes |
| 4 | Retain rejection | Authorized for one request | PASS, once | Non-mutating | None | None | None for this completed check. Do not rerun it under this record. | Already used |
| 5 | Duplicate request protection | Not authorized | Not run | Mutating | The synthetic source produced by an authorized Test 1, then one retry | Required with Test 1 | Depends on Test 1. A retry must not create another entitlement, allocation, or correction. | Yes |
| 6 | RPC failure fail-closed | Not authorized | Not run | Fault injection | An isolated failure of the move-only correction path | Required if any synthetic row is created | Shared Preview must not be broken to force the failure. Local missing-RPC coverage is not a live pass. Expected fail-closed response is HTTP 503 `The correction is temporarily unavailable.` | Yes |
| 7 | RPC timeout fail-closed | Not authorized | Not run | Fault injection | An isolated timeout of the move-only correction path | Required if any synthetic row is created | No live timeout was run. Shared Preview must not be used as the fault target. | Yes |
| 8 | Audit logging and UTR masking | Not authorized | Not run | Read-only inspection after an authorized mutation | Synthetic audit produced by an authorized Test 1 | Required with Test 1 | Depends on Test 1. The inspection must not record a full UTR, payment secret, or real student data. | Yes |

The rows above are the 5 December 2026 audit. They are not rewritten. Live Preview HTTP results from 6 December 2026 are in `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`. Unauthenticated is INCONCLUSIVE, not PASS. Non-owner was not sent and is BLOCKED, not PASS. The Owner-session correction HTTP test remains BLOCKED / NOT RUN. Those HTTP results are not local automated passes and not Preview database synthetic transaction passes. PR #138 remains on MERGE HOLD.

## Boundaries preserved

- No application code, `staff.ts`, authentication, rate limit, same-origin check, or fail-closed behavior was changed.
- No SQL, migration, RPC, correction, or real student/payment access was performed for this record.
- Production configuration and Production deployment were not changed.
- PR #138 was not merged.
- Test 4 was not sent again.

PR #138 OPEN — TEST 4 RETAIN PASS RECORDED — REMAINING TESTS NOT AUTHORIZED
