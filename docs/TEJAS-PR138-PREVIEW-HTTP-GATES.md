# TEJAS PR #138 Preview HTTP Gates

Date: 6 December 2026
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`
HEAD: `e392b835c8d43550c6eb2245d60a1b581724ea66`

This record does not replace earlier reports. Those files stay as historical evidence. It records only the two authorized live Preview HTTP attempts on 6 December 2026. Neither attempt is PASS.

Earlier snapshots that remain unchanged:

- `docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md` sections B1–B5.
- `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md`.
- `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md` tests 1–8 table.
- `docs/TEJAS-PR138-FINAL-STATUS.md`, `docs/TEJAS-PR138-FINAL-VERIFICATION.md`, and `docs/TEJAS-PR138-ACCESS-BLOCKER-RESOLUTION.md`.

## Evidence classes

These classes are separate. A result in one class is not a result in another.

| Class | What this record does with it |
|---|---|
| Local automated tests | Left in the earlier reports. Not treated as live Preview HTTP passes. |
| Preview database synthetic transaction tests | Not established by these HTTP requests. This file does not mark that class PASS or FAIL. |
| Live Preview HTTP tests | Recorded below. Unauthenticated is INCONCLUSIVE. Non-owner is BLOCKED. Owner-session correction HTTP remains BLOCKED / NOT RUN. |

## Deployment verified before the request

| Fact | Verified value |
|---|---|
| Deployment ID | `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9` |
| Status | Ready |
| Target | Preview |
| URL | `https://tejas-3q0w3lirz-dhe-projects.vercel.app` |
| Branch | `phase65-enforce-move-only` |
| Commit | `e392b835c8d43550c6eb2245d60a1b581724ea66` |
| Route | `/api/learn/staff/stream-correction` |

The build log records commit `e392b83` on that deployment. That abbreviation is the full HEAD above. No other deployment was used.

## Test 1 — Unauthenticated

Result: **INCONCLUSIVE, NOT PASS**

| Fact | Result |
|---|---|
| Request | One `POST`, body `{}` |
| Credentials | None. No cookie, Authorization header, API key, or staff session. |
| HTTP status | 401 |
| Safe response | Protected by Vercel Authentication / Protected deployment |
| Application reached | NO |
| Expected application message | `Staff sign-in is required.` This message was not returned. |
| Vercel Deployment Protection | Intercepted the request |
| Bypass, share link, alternate URL, or retry | None |

The response JSON was the Vercel protection body. It was not the application body `{ ok: false, error: "Staff sign-in is required." }`.

## Test 2 — Non-owner

Result: **BLOCKED, NOT PASS**

| Fact | Result |
|---|---|
| Request | NOT SENT |
| HTTP status | NOT SENT |
| Safe response | None |
| Application reached | NO |
| Reason | No legitimate reviewer session was already available. |
| Account creation or credential read | None |

The expected application result, had a legitimate reviewer session been available, is HTTP 403 `You do not have permission for this action.` That response was not observed.

## Owner-session correction HTTP

Result: **BLOCKED / NOT RUN**

The 6 December authorization covered one unauthenticated POST and, only if a reviewer session already existed, one non-owner POST. It did not authorize an Owner-session correction. No Owner-session request was sent. This gate is not proven.

## Safety of the HTTP attempts

- Total POST attempts: 1.
- No database read or write.
- No correction RPC call.
- No fixture creation or cleanup.
- No SQL or migration execution.
- Draft 003 was not installed.
- Production was not accessed.
- No repository or PR change was made during the HTTP tests.
- No secret, cookie, token, student record, payment record, or full UTR is included here.

## Release gates left open

This file does not complete the release checklist. B1–B5 in `docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md` are unchanged and are not converted into live HTTP passes.

Still not PASS on live Preview HTTP:

- Unauthenticated application rejection: INCONCLUSIVE.
- Non-owner rejection: BLOCKED.
- Owner-session correction: BLOCKED / NOT RUN.
- Duplicate correction, RPC failure, RPC timeout, and audit/UTR masking were not exercised by these requests.
- The 5 December retain PASS remains the record in `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md` for deployment `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq` at commit `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`. It was not rerun on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`.

PR #138 remains **OPEN** and on **MERGE HOLD**.
