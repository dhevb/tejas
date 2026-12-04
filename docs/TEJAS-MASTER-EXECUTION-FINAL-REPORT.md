# TEJAS Master Execution Final Report

Date: 4 December 2026  
Scope: Phase 71 onward — synthetic Preview verification, quality gates, and release-readiness handoff  
Repository: `dhevb/tejas`  
Branch: `phase65-enforce-move-only`  
Final code commit tested: `6b48b0d726f080e5babf9f1a14af3a49ef299219`

## Executive result

The Phase 65 application code and its local synthetic security contracts passed all executed checks. A real synthetic correction against Preview could not be run because no allowlisted Preview service-role environment file was available and the Supabase Dashboard session was signed out. No credential bypass or Production fallback was attempted. This limitation prevents the stronger “Synthetic Preview Verified” release verdict.

## 1. Final branch and commit

- Branch: `phase65-enforce-move-only`.
- Tested application commit: `6b48b0d726f080e5babf9f1a14af3a49ef299219`.
- Baseline worktree was clean.
- No application remediation was required.
- This report is the only Phase 71 repository change.

## 2. Prior evidence used

Phase 69 evidence was accepted without rerunning the migration audit:

- Preview project `nbeslngnrsagarosuaab`.
- Phase 62 and Phase 65 held drafts were applied in the authorized order.
- Both draft hashes matched their reviewed values.
- Read-only catalog verification passed 20/20.
- The move-only wrapper is service-role-only.
- The boolean correction RPC is denied to PUBLIC, `anon`, `authenticated`, and `service_role`.
- The legacy paid guard and `tejas_learn_entitlements_fee_49` were verified.
- No correction RPC or application row was used during Phase 69.

Phase 70 evidence was accepted without rerunning the audit:

- The application calls `tejas_learn_correct_stream_move_only`.
- Parameter names and types align with the installed SQL wrapper.
- Owner authorization, move-only enforcement, Retain rejection, and fail-closed RPC handling passed.
- The prior targeted suite passed 33/33; TypeScript, lint, and build passed.
- The Phase 70 Dashboard catalog refresh was not available because the session was signed out.

## 3. Preview identity and execution path

- Expected Preview host: `nbeslngnrsagarosuaab.supabase.co`.
- Production host hard-denied by the integration harness: `zapccpipwxduzlnvjdmy.supabase.co`.
- No `.local-qa/.env.preview.supabase`, `.env.preview`, `.env.local`, or `.local-qa/.env.preview.pulled` credential source was present.
- `npm run test:preview-integration` stopped with `BLOCKED` before any remote operation because no Preview credential file existed.
- No Production host, SQL, RPC, row, deployment, promotion, or alias was accessed.
- No Preview fixture was created, so no remote cleanup was necessary.
- The generated local blocked-status artifact was deleted after evidence capture.

## 4. Synthetic B1–B5 results

All local fixtures used `example.test` identities or isolated temporary file stores. Temporary stores were removed by test cleanup.

### B1 — Positive Owner ₹49 move-only correction

Expected:

- An Owner-authorized correction moves one verified ₹49 payment to the target stream.
- The source becomes superseded, the target grant becomes verified, unrelated paid streams remain unchanged, and the audit contains masked provenance.

Actual:

- PASS in the isolated local application/store integration.
- The source Mathematics access was removed and English access granted.
- One correction grant was created with `correctionMode=move`, one consumed unit, and a masked source reference.
- A separately paid Future Tech entitlement remained verified.
- The correction grant could not be reused as a correction source.
- BLOCKED against the real Preview database because the trusted Preview credential path was unavailable.

Evidence:

- `lib/portal/staff-stream-correction.test.ts`: move mode, unrelated paid stream preservation, correction-source reuse rejection, and audit assertions.
- Targeted run: 33/33 passed.
- Preview integration harness: blocked before remote access.

### B2 — Authorization negatives

Expected:

- Unauthenticated requests return 401.
- Reviewer/non-owner mutation requests return 403.
- Client-forged role fields cannot confer Owner authority.
- Application roles cannot invoke privileged correction RPCs.
- Service-role credentials and privileged RPC names do not appear in client code or static bundles.

Actual:

- PASS for unauthenticated, reviewer, forged-role, inactive, expired, revoked-session, same-origin, and rate-limit contracts.
- PASS by Phase 69 catalog evidence for privileged RPC ACLs.
- PASS static scans: no service-role key or correction RPC reference was found in `components` or `.next/static`; application source contains only a boolean presence diagnostic in a server route.
- No live application-role RPC invocation was attempted because Preview credentials were unavailable.

Evidence:

- `lib/registration/learn-staff-rbac.test.ts`.
- `lib/registration/learn-staff-rbac-hardening.test.ts`.
- Phase 69 20/20 read-only catalog result.
- Source and built-client static scans.

### B3 — Business-rule negatives

Expected:

- ₹98 cannot enable Retain.
- Retain/Keep/Copy paths fail before persistence.
- Client amount, inclusion, capacity, and entitlement claims are not trusted.
- Invalid source, target, class, reason, malformed payload, duplicate target, other-student source, correction-source reuse, unverified source, under-₹49 source, and ambiguous state fail closed.
- The legacy path cannot overwrite paid access.

Actual:

- PASS in planner, route, store, wrapper-contract, and SQL-contract tests.
- ₹98 metadata still yields one move-only unit.
- The wrapper sends no amount, inclusion, capacity, or keep-original parameter.
- Invalid and stale Retain requests were rejected without mutation.
- Every active non-unpaid/ambiguous legacy state was rejected.

Evidence:

- `lib/portal/staff-stream-correction.test.ts`.
- `app/api/learn/staff/stream-correction/route.ts`.
- `lib/portal/remote-store.ts`.
- Phase 62/65 held SQL contract assertions.

### B4 — Audit and privacy

Expected:

- UTR provenance is masked.
- Reasons are sanitized and bounded.
- Sensitive payment data and credentials do not enter audit output, logs, reports, or client bundles.
- Unauthorized callers receive generic safe failures.

Actual:

- PASS for UTR masking in all tested Staff displays and correction audit records.
- PASS for control-character removal and 500-character reason bound.
- PASS for reviewer audit allowlisting and sensitive-probe stripping.
- PASS for static client secret/RPC scans.
- Test logs contained synthetic identifiers only; this report contains no credential or real PII.

Evidence:

- `lib/portal/staff-stream-correction.test.ts`.
- `lib/registration/learn-staff-rbac-hardening.test.ts`.
- Built-client and source static scans.

### B5 — Failure, retry, and concurrency

Expected:

- Missing/failing RPCs fail closed.
- Duplicate or concurrent use cannot create duplicate/conflicting grants.
- The database operation is atomic, avoiding partial state.
- Retries cannot reuse a superseded source.

Actual:

- PASS for missing RPC handling (`PortalUnavailable`), malformed RPC results, local concurrent use, other-student source rejection, and correction-source reuse.
- Exactly one of two concurrent local corrections succeeded.
- The SQL contract performs source/student row locking and all state changes plus audit insertion in one function transaction.
- No live timeout or concurrent Preview RPC was executed because the trusted Preview credential path was unavailable.

Evidence:

- `lib/portal/staff-stream-correction.test.ts`.
- `supabase/held-migrations/20261204000100_tejas_learn_correct_stream_DRAFT.sql`.
- Phase 69 installed-function/catalog evidence.

## 5. Defects and remediation

- No application correctness or security defect was found.
- No remediation code or regression-test change was required.
- The missing Preview credential path is an execution limitation, not a code defect.
- Authentication, Owner authorization, same-origin checks, rate limits, and fail-closed behavior were not weakened.
- `staff.ts`, Password Reset, and all real accounts were untouched.

## 6. Quality results

- Targeted correction/RBAC/security suite: 33 tests passed, 0 failed.
- Full repository suite: 305 tests passed, 0 failed, 0 skipped.
- TypeScript: passed on the final standalone rerun.
- ESLint: passed with two pre-existing `<img>` warnings and the existing multi-lockfile workspace-root warning.
- Production build: passed; 72 static pages generated.
- `git diff --check`: passed.
- Initial standalone TypeScript and build commands ran concurrently; the TypeScript process observed the build regenerating `.next/types` and reported transient missing generated files. The post-build standalone rerun passed, and the build’s integrated type check also passed.

## 7. Security and authorization verification

- Owner gate runs before request-body parsing and persistence.
- Reviewer/non-owner and unauthenticated mutation requests remain denied.
- Forged client role data does not alter server-derived authorization.
- Same-origin and rate-limit controls remain active and fail closed.
- Remote correction uses one server-side atomic move-only RPC.
- No privileged correction RPC or service-role key was found in client source or built static assets.
- Retain is rejected at UI/route/store/wrapper layers; installed SQL ACL evidence denies direct boolean RPC execution.
- Password Reset remains disabled and unchanged.

## 8. Database and fixture changes

- Phase 71 Preview database changes: none.
- Phase 71 Production database changes: none.
- Synthetic Preview rows created: none.
- Real student, payment, UTR, entitlement, or account rows read or changed: none.
- Local synthetic fixture stores were disposable and cleaned automatically.
- Phase 69’s already-authorized Preview migrations are historical evidence, not Phase 71 changes.

## 9. PR and merge status

- PR URL: https://github.com/dhevb/tejas/pull/138
- PR scope: the Phase 53/58/62/65 payment-safe move-only branch changes plus this consolidated report; tested application code remains commit `6b48b0d...`.
- PR status: open.
- Merge status: not merged.
- Merge is intentionally withheld because real synthetic Preview correction execution remains blocked.
- `vercel.json` retains `git.deploymentEnabled.main=false`.

## 10. Production deployment

Production deployment: **NO**.

No Production SQL, migration, RPC, data change, release, deploy, promotion, domain change, or alias change occurred.

## 11. Remaining blockers and limitations

1. A trusted server-side credential path for allowlisted Preview `nbeslngnrsagarosuaab` was unavailable.
2. The Dashboard session was signed out; no login bypass was attempted.
3. Therefore B1–B5 were verified through local synthetic integration, route/RBAC tests, SQL contracts, static scans, and prior Preview catalog evidence, but not through a real Preview correction invocation.
4. Preview timeout, retry, and concurrent-RPC behavior were not exercised live.
5. The PR must remain unmerged until an authorized trusted Preview execution path runs isolated disposable synthetic fixtures and cleans them up.

## 12. Separate Owner approval required for Production

After the remaining synthetic Preview blocker is cleared and evidence reviewed, a separate explicit Owner approval must name the exact Production release scope. That approval must separately authorize any Production migration/SQL/RPC/data action and any Vercel Production deployment, promotion, or alias change. It must not imply authorization for real student/payment correction; any such correction requires a distinct case-specific approval and verified identity/payment evidence.

MASTER EXECUTION PARTIAL PASS — SAFE WORK COMPLETE — SPECIFIC BLOCKERS REMAIN
