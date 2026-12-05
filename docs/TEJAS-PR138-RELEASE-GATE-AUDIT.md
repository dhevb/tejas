# TEJAS PR #138 Release Gate Audit

Date: 6 December 2026
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`

This is the final evidence-based release-gate status record for the fifteen release gates. It does not rewrite the historical reports. It does not change a gate to PASS because source inspection supports the implementation.

## Identity

| Fact | Value |
|---|---|
| PR state | OPEN, unmerged, **MERGE HOLD** |
| Remote application commit | `e392b835c8d43550c6eb2245d60a1b581724ea66` (`e392b83`) |
| Preview deployment | `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9` |
| Preview Supabase project | `nbeslngnrsagarosuaab` |
| Local commits | `e9711010eb8948b6f3dba3dc8dd0e8a448f30043` documentation evidence; `67092c947a836133a1ff78ac39a63cd3b4cf3765` final audit wording; `ad8a4a6d2428bddda9a0b72e1d0a61366c6cdb9e` test-only; `0b9f8acd29768ea1a2c5344a0efbaa9339062c1f` audit evidence correction; `d6b14a6bfdfe73ba757f021a089aae0d83b015a0` Gate 2 application 401 |
| Push state | The five commits above, together with this reconciliation, are the authorized publication on `phase65-enforce-move-only`. Before that push, the GitHub PR head was `e392b83`. CI for these documentation and test commits had not completed. |
| Production | No Production SQL, RPC, data operation, deployment, promotion, or alias change is authorized. |

No further live HTTP request, Preview write, fault injection, Draft 003 installation, credential inspection, or Vercel setting change is authorized.

## Evidence classes

These classes are separate. A result in one class is not a result in another.

1. Local automated tests.
2. Preview database synthetic transaction tests.
3. Live Preview HTTP tests.
4. Read-only Preview catalog and identity checks.
5. CI and deployment evidence.
6. Source-code inspection.

Repository reports used here:

- `docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md`
- `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md`
- `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md`
- `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`
- `docs/TEJAS-PR138-NON-JWT-SERVER-KEY.md`
- `docs/TEJAS-PR138-IDENTITY-CHECK-CLOSED.md`

No repository file is itself the Preview installation report or the synthetic transaction report. Gates 1, 5, and 11 record the already-reviewed 6 December 2026 Preview session. They are not citations of an additional filename. The master report remains the 4 December local B1–B5 record and is not rewritten.

## Gate 1 — Move-only correction success

**Classification: PASS — Preview synthetic transaction only.**

Evidence: the already-reviewed Preview transaction. The first move-only correction succeeded inside the transaction. Exactly one destination grant was created. The source entitlement was superseded. Remaining capacity was zero. The transaction was rolled back. A later read-only check found no synthetic student, entitlement, grant, audit, or synthetic book records.

This does not prove a live HTTP correction, a persisted correction, or an Owner-session request. Owner-session correction HTTP remains **NOT RUN**.

Blocker for any broader claim: a new Owner-session HTTP request, or a persisted row and cleanup. Neither is authorized. The transaction must not be repeated.

## Gate 2 — Unauthenticated application rejection

**Classification: PASS — application-level authentication rejection verified by exactly one live Preview request.**

Evidence: `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`. An earlier unauthenticated `POST` with body `{}` on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9` returned Vercel protection JSON, `Protected by Vercel Authentication` / `Protected deployment`. That attempt remains **INCONCLUSIVE** and is not this PASS.

The Owner then authorized one new unauthenticated `POST` to `https://tejas-3q0w3lirz-dhe-projects.vercel.app/api/learn/staff/stream-correction` on deployment `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`, commit `e392b835c8d43550c6eb2245d60a1b581724ea66`. Body `{}`. Sent header `Content-Type: application/json` only. No cookie, staff session, Authorization header, or forged role. No retry or second request. HTTP `401 Unauthorized`. Body `{"ok":false,"error":"Staff sign-in is required."}`. `X-Matched-Path: /api/learn/staff/stream-correction`. The response came from the application route, not the Vercel Deployment Protection screen. No database, credential, Git, or pull-request action was part of this HTTP test.

This does not prove non-owner rejection, Owner-session behavior, or any other gate.

After the request, revocation was attempted for deployment ID `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`, hostname `tejas-3q0w3lirz-dhe-projects.vercel.app`, and branch alias `tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app`. Each attempt returned Vercel API error 400 `exception_not_found`: "Alias does not have a Deployment Protection Exception to revoke." Revocation is not positively confirmed. Vercel reported no exception to revoke for those identifiers. This record does not claim a successful revoke. Project-wide SSO and Deployment Protection settings were not changed. No further override or shareable bypass link was created.

Blocker for the application 401: none. Protection-override revocation remains unconfirmed.

## Gate 3 — Non-owner rejection

**Classification: BLOCKED.**

Evidence: the same HTTP record. The request was not sent. No legitimate reviewer session was available. No account was created and no credential was read.

This does not prove the application returns HTTP 403 `You do not have permission for this action.`

Blocker: one legitimate reviewer session that already exists, plus a separate authorization for one `POST`. Creating an account is not authorized.

## Gate 4 — Retain rejection

**Classification: NOT RUN on the current deployment.**

Evidence: `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md` records **PASS** only for deployment `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq` at commit `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`. That request returned HTTP 400, `Retain mode is disabled. Stream corrections must move the verified payment.`, and did not reach `applyStreamCorrection`. Source comparison found no difference in `app/api/learn/staff/stream-correction/route.ts`, `lib/registration/learn-staff-mutate.ts`, `lib/registration/learn-staff-auth.ts`, or `lib/registration/http.ts` between that commit and `e392b83`.

The older PASS is historical. It does not prove the current deployment. The deployments have different ids. Deployment Protection and environment settings were not compared. Source identity is not a current-deployment HTTP PASS.

Blocker: an Owner decision that the identical route files make a repeat unnecessary, or one new Owner-session retain request on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`. The repeat is not authorized.

## Gate 5 — Duplicate correction rejection

**Classification: PASS — Preview synthetic transaction only.**

Evidence: the same rolled-back transaction. A second correction attempt against the same source was rejected with `the selected source payment is not verified`. The grant count stayed exactly one. Post-rollback read-only checks found no synthetic records.

This does not prove a live HTTP duplicate test or a persisted audit row.

Blocker for any broader claim: a new persisted or HTTP test. It is not authorized. The transaction must not be repeated.

## Gate 6 — RPC failure fail-closed

**Classification: NOT RUN.**

Evidence: local automated tests in `lib/portal/staff-stream-correction.test.ts`. A replaced `fetch` returns PostgREST `PGRST202`, and `remoteApplyStreamCorrection` throws `PortalUnavailable`. Commit `ad8a4a6d2428bddda9a0b72e1d0a61366c6cdb9e` adds the route-level mock: `PGRST202` returns HTTP 503, exactly one correction RPC `POST`, no entitlement or audit call, and no other non-GET write. The mock uses hostname `exampleproject.supabase.co`.

This does not prove live Preview fault injection. The route-level result is a local mock, not a live Preview fault-injection PASS. It does not count database rows. There is no database in that test.

Blocker: an isolated live failure on a target other than shared Preview or Production. That authorization does not exist. Shared Preview must not be the fault target.

## Gate 7 — RPC timeout fail-closed

**Classification: NOT RUN.**

Evidence: the local test `mocked RPC fetch timeout becomes PortalUnavailable and the correction route returns HTTP 503`. The mock throws `TimeoutError`. The route returns HTTP 503, `The correction is temporarily unavailable.` The test records one RPC `POST` and no entitlement or audit URL. `AbortSignal.timeout(20000)` in `supabaseRest` is the timeout seam.

This does not prove a live Preview timeout or that Preview rows stayed unchanged. The mock never opens a database.

Blocker: the same isolated fault-target authorization as Gate 6. It does not exist.

## Gate 8 — Audit logging and UTR masking

**Classification: NOT RUN for a persisted Preview audit row.**

Evidence: source and local tests only. `maskPaymentReference` in `lib/portal/stream-correction-reference.ts` stores a masked form. The file-store audit write in `applyStreamCorrection` and the audit insert in `supabase/held-migrations/20261204000100_tejas_learn_correct_stream_DRAFT.sql` put `sourceReferenceMasked` in the audit payload, not the raw reference. The local file-store test expects `••••5621` and expects the fixture reference to be absent from the serialized audit object. Gate 11 confirmed the installed move-only function body. It did not record a separate mask-field excerpt, and the rolled-back transaction left no synthetic audit row.

This does not prove a persisted Preview audit observation. The source entitlement may still keep its original reference as payment history. That is not the audit payload.

Blocker: a persisted Preview audit row showing the masked reference and no full UTR, then cleanup. Creating that row is not authorized.

## Gate 9 — Cleanup identity and rollback proof

**Classification: BLOCKED.**

Evidence: `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md` records the local disposable PostgreSQL proof. Shared Preview installation was not run. The Gate 1 absence check shows the rolled-back synthetic correction left no synthetic rows. That absence check is not a Draft 003 execution.

This does not prove Preview cleanup installation or execution.

Blocker: a named Owner approval to apply Draft 003, after the Gate 12 identity prerequisite is met. Neither is authorized.

## Gate 10 — Owner-session correction HTTP

**Classification: NOT RUN.**

Evidence: `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`. No Owner-session correction request was sent. An older login comment on a different deployment is not a correction request. Gate 1 is the database evidence for one rolled-back move.

This does not prove the current deployment's correction route under an Owner session.

Blocker: a separate authorization for one Owner-session `POST` on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`, plus cleanup if the request persisted. It is not authorized. Gate 1 does not close this HTTP gate.

## Gate 11 — Preview SQL installation and function/ACL evidence

**Classification: PASS — Preview installation and read-only catalog verification, with limits.**

Evidence: the already-reviewed Preview session. Drafts 001 and 002 were installed together in one transaction on `nbeslngnrsagarosuaab`. The installed bytes came from the reviewed Git blobs at `e392b835c8d43550c6eb2245d60a1b581724ea66`. Post-install catalog verification confirmed the move-only function body, wrapper behavior, function ownership and security settings, execute grants, and provenance constraint. The synthetic transaction exercised the installed correction functions inside one Preview transaction, which was rolled back; no correction records persisted.

This does not prove Production installation. Draft 003 was not part of the install. The migration ledger was inaccessible to the read-only role. The registration RPC matched the draft after installation, but its previous full body was not saved, so the line-level before/after comparison remains **UNVERIFIED**. This PASS does not complete the database release or the cleanup workflow.

Blocker for the two limits: the old registration body cannot be reconstructed. A ledger read would require a separate read-only authorization for a role that can see it. No further install is authorized.

## Gate 12 — Draft 003

**Classification: BLOCKED.**

Evidence: `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql` is held. `tejas_learn_preview_service_identity` reads `request.jwt.claims` and continues only when `ref` is `nbeslngnrsagarosuaab` and `role` is `service_role`. The function does not verify a signature and does not load a signing key. `docs/TEJAS-PR138-NON-JWT-SERVER-KEY.md` and `docs/TEJAS-PR138-IDENTITY-CHECK-CLOSED.md` record the one-time result `not-jwt`, with `ref=null` and `role=null`, because the selected server value was not a three-part JWT. Which environment name was selected was not recorded. No credential was read for this closure record.

This does not prove a signature-verified Preview `service_role` JWT. A check that neither reads nor transmits the credential cannot prove the `ref`.

Blocker: that identity proof, and a named Owner approval to apply the draft on Preview. Draft 003 remains held and uninstalled.

## Gate 13 — CI and deployment identity

**Classification: PASS for the completed checks and the recorded application deployment only.**

Evidence: for commit `e392b83`, `validate` and `guard` succeeded, `Vercel` succeeded with deployment `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`, and `Vercel Preview Comments` succeeded. `backup` and `Supabase Preview` were skipped. Skipped checks are not PASS. The comments check does not prove application behavior. CI had not completed for `e9711010eb8948b6f3dba3dc8dd0e8a448f30043`, `67092c947a836133a1ff78ac39a63cd3b4cf3765`, `ad8a4a6d2428bddda9a0b72e1d0a61366c6cdb9e`, `0b9f8acd29768ea1a2c5344a0efbaa9339062c1f`, or `d6b14a6bfdfe73ba757f021a089aae0d83b015a0` before this publication.

This does not prove the skipped checks or CI for those unpushed commits.

Blocker for publishing the documentation commit: a separate push approval. A push would not close the product gates.

## Gate 14 — Branch and release-safety settings

**Classification: PASS.**

Evidence: `lib/registration/staff.ts` is outside the branch diff. `vercel.json` keeps `git.deploymentEnabled.main` set to false. The documentation commit does not change either file.

This does not prove the open product gates. It proves those two safety settings remain in place.

No remaining blocker for this gate.

## Gate 15 — PR B1–B5 release sentence

**Classification: HOLD.**

Evidence: the PR body says the PR must not merge until isolated disposable Preview B1–B5 execution and cleanup are completed and reviewed. Gates 1 and 5 are transaction-scoped and were rolled back. Gate 2 PASS is only the application-level unauthenticated 401. It does not satisfy non-owner rejection, Owner-session correction, the persisted-audit gate, or Preview cleanup. Local B1–B5 in the master report are a different evidence class.

**MERGE HOLD remains in force.** PR #138 remains open and unmerged.

Blocker: the unmet HTTP, persisted-audit, and cleanup requirements above. The GitHub PR description's Gate 2 sentence is corrected to PASS for the single application-level 401 only. That correction does not close any other gate.

## Closure limits

This publication is the authorized push of the documentation and test record. It does not authorize another live HTTP request, a Preview write, fault injection, Draft 003 installation, credential inspection, a Vercel setting change, a Production operation, or a merge.

Safe work that would not change these classifications is limited to reading the existing records. Re-running the local fetch mocks would remain local evidence. It would not move Gates 6 or 7 to PASS.
