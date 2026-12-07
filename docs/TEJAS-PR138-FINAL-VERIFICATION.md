# TEJAS PR #138 Final Verification

Date: 4 December 2026
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`
Reviewed PR head: `43fb147b37e739538534d128303774f8bd2cf2e5`
Base: `main` at `b5a8988ded246de78b974e0064cd1b9d7e64af96`

## Decision

PR #138 is not eligible to merge. Code and local security/quality checks pass, but the required live synthetic tests could not run because no existing trusted Preview credential path or authorized Dashboard session was available.

LIVE SYNTHETIC PREVIEW TEST BLOCKED — TRUSTED PREVIEW CREDENTIAL PATH UNAVAILABLE

## Diff and code review

- Read the full `origin/main...43fb147b` diff: 21 changed files, 1,895 additions, 247 deletions.
- Confirmed the branch and reviewed code match the Phase 70/71 state described in `docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md`. Its tested application commit is `6b48b0d726f080e5babf9f1a14af3a49ef299219`; the two later commits add reports only.
- Independently reviewed the Owner authorization gate, request validation, move-only planner/store flow, atomic remote wrapper call, legacy paid guard, UTR masking, audit provenance, SQL locks/ACLs, and correction-source reuse protections.
- The route authorizes before parsing or persistence. Retain requests are rejected at route, store, planner, remote wrapper, and SQL-wrapper boundaries.
- Client-supplied amount, payment capacity, included tests, entitlement status, and target book are not accepted as authoritative correction inputs.
- The remote path performs one call to `tejas_learn_correct_stream_move_only`; the wrapper has no retain parameter and forces the underlying boolean argument to `false`.
- The held SQL revokes the underlying boolean RPC from `PUBLIC`, `anon`, `authenticated`, and `service_role`, and grants the move-only wrapper only to `service_role`.
- No privileged correction RPC name or service-role marker was found in `components` or `.next/static`.
- `vercel.json` still contains `git.deploymentEnabled.main=false`.
- `staff.ts` and Password Reset files are unchanged. No Vinayak flow was touched. ₹98 retain remains disabled.

## Preview identity and trusted access

- Sole allowed Preview project: `nbeslngnrsagarosuaab`.
- Production project `zapccpipwxduzlnvjdmy` remained hard-denied and was not accessed.
- Preview allowlist expected host: `nbeslngnrsagarosuaab.supabase.co`.
- No trusted credential file existed at any supported local path.
- No Preview URL or service-role key was present in the process environment.
- The existing Supabase Dashboard tab was on the sign-in page, not an authorized project session.
- `npm run test:preview-integration` stopped before any remote operation with `BLOCKED`.
- No Preview or Production SQL, RPC, row, fixture, deployment, promotion, or alias was accessed or changed.
- No remote fixture was created, so no remote cleanup was required. The local blocked-status artifact was removed.

## Required synthetic test results

| Test | Expected | Actual |
|---|---|---|
| Owner ₹49 move-only success | Source is superseded, one target grant is verified, unrelated paid access and history remain | Local synthetic PASS; live Preview BLOCKED |
| Non-owner and unauthenticated reject | 403 and 401 before mutation | Local route/RBAC PASS; live Preview BLOCKED |
| ₹98 retain reject | Retain is rejected and no mutation occurs | Local planner/store/route/SQL-contract PASS; live Preview BLOCKED |
| Client-supplied amount/inclusion/entitlement reject | Server derives target, fee, included tests, capacity, and entitlement state | Local wrapper/contract PASS; live Preview BLOCKED |
| Duplicate request | No duplicate entitlement or second allocation | Local duplicate/source-reuse/concurrency PASS; live Preview BLOCKED |
| RPC failure/timeout fail closed | No fallback or partial mutation | Missing RPC and malformed-result local PASS; live timeout BLOCKED |
| Audit logging and UTR masking | Sanitized bounded reason, masked source reference, no full UTR in audit/client | Local audit/privacy PASS; live Preview BLOCKED |
| Safe retry and concurrent behavior | Exactly one concurrent correction succeeds; retry cannot reuse source | Local concurrent test PASS; live Preview BLOCKED |

Because trusted access was unavailable, none of these local results is represented as a live Preview synthetic pass.

## Quality and security results

- Targeted correction/RBAC/security tests: **33 passed, 0 failed**.
- Full repository suite: **305 passed, 0 failed, 0 skipped**.
- TypeScript (`tsc --noEmit`): **PASS**.
- ESLint: **PASS**, with two pre-existing `<img>` warnings and the existing multi-lockfile workspace-root warning.
- Production build: **PASS**; 72 static pages generated.
- GitHub PR checks: recovery validation, restore guard, Vercel, and Vercel Preview Comments are successful; Supabase Preview is skipped.
- Static client secret/direct privileged RPC scan: **PASS**.
- Final diff whitespace check: **PASS** after the documentation-only correction described below.

## Defects and fixes

- No application security or correctness defect was found.
- The existing master report said `git diff --check` passed, but six Markdown lines in PR-added reports had trailing whitespace. Those documentation-only lines were corrected; no runtime behavior changed.
- No failing test was deleted or weakened.

## Merge and deployment

- Merged: **NO**.
- PR status: **OPEN**.
- Merge withheld because required live synthetic Preview integration was not executed through a trusted credential/session.
- Production deployment: **NO**.
- Production SQL/migration/RPC/data/deploy/promotion: **NONE**.

## Remaining blocker

An existing authorized credential/session for Preview project `nbeslngnrsagarosuaab` must become available, and every required isolated synthetic case must pass with safe fixture cleanup. Until then, the merge conditions are not satisfied.

PR #138 VERIFIED — MERGE WITHHELD — SPECIFIC BLOCKER REMAINS
