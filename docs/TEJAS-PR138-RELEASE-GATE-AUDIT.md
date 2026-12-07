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
| Published branch head | Historical checkpoint `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`. At that checkpoint, `origin/phase65-enforce-move-only` matched it. |
| Application commit for the recorded Gate 2 deployment | `e392b835c8d43550c6eb2245d60a1b581724ea66` (`e392b83`) |
| Preview deployment for that Gate 2 request | `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`. This reconciliation does not send a new HTTP request, so it does not claim a newer deployment id. |
| Preview Supabase project | `nbeslngnrsagarosuaab` |
| Published commits after `e392b83` | `e9711010eb8948b6f3dba3dc8dd0e8a448f30043` documentation evidence; `67092c947a836133a1ff78ac39a63cd3b4cf3765` final audit wording; `ad8a4a6d2428bddda9a0b72e1d0a61366c6cdb9e` test-only; `0b9f8acd29768ea1a2c5344a0efbaa9339062c1f` audit evidence correction; `d6b14a6bfdfe73ba757f021a089aae0d83b015a0` Gate 2 application 401; `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941` reconciliation. Local commit `8f19356efcb08abd0a0ada150557481bffabb54d` is not in this published list. |
| Local HEAD at review | `8f19356efcb08abd0a0ada150557481bffabb54d`. That commit was created locally and was not pushed. The branch was one commit ahead of `origin/phase65-enforce-move-only`. GitHub's PR head remains the historical checkpoint. This clarification is a further local commit and is not pushed. |
| Working tree | Historical checkpoint: uncommitted and unstaged audit identity, Gate 9, and Gate 13 wording, plus `docs/TEJAS-PR138-SUPABASE-PREVIEW-CHECK.md`. Those changes are in local commit `8f19356efcb08abd0a0ada150557481bffabb54d`. |
| Production | No Production SQL, RPC, data operation, deployment, promotion, or alias change is authorized. |

No further live HTTP request, Preview write, fault injection, Draft 003 installation, credential inspection, or Vercel setting change is authorized.

## Refresh — 6 December 2026, 12:22 IST

Historical checkpoint at 12:22 IST. The published head named in this section is `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`. Local commit `8f19356efcb08abd0a0ada150557481bffabb54d` came later and has not been pushed.

At this 12:22 IST checkpoint, GitHub reported PR #138 open, mergeable, and CLEAN. That `CLEAN` record belongs to head `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941` and is not the status of the current PR head. The published head at the checkpoint was `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, and `origin/phase65-enforce-move-only` matched it. There were no reviews. `origin/main` at the checkpoint was `b5a8988ded246de78b974e0064cd1b9d7e64af96`.

Checks on that head: `validate` passed, `guard` passed, Vercel passed, and Vercel Preview Comments passed. `backup` was skipped. `Supabase Preview` was skipped. The current branch Preview deployment is `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, READY, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, alias `https://tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app`. It is not the deployment that produced the Gate 2 application 401. That request remains on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9` at `e392b83`. This refresh sends no application HTTP request.

Live Production is a separate CLI deployment, `dpl_9pprDUfEZPeA6gSpKady6yM7czqt`, commit `483d9976430878b1aeb2868ec9332d9730095a7e`. That commit is not on this branch and was not pushed to `origin/main`. It is the e-book restoration. It does not change any gate above, and this resume does not deploy, promote, or roll it back.

Local reconfirmation on this worktree: 44 stream-correction and staff-RBAC tests passed. That is local evidence only. `staff.ts` is unchanged from `origin/main`, and `vercel.json` still has `git.deploymentEnabled.main` set to false.

## Authorized six-gate attempt — 6 December 2026

The Owner authorized Gates 3, 4, 6, 7, 10, and 8 on deployment `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` and Supabase project `nbeslngnrsagarosuaab` only. Before any correction request, that deployment was rechecked: READY, project `prj_C8HQBcOrjDqRBN4PL8mOthE8HOM4`, branch `phase65-enforce-move-only`, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`.

The branch alias opened the Preview staff page. Deployment Protection did not show an access wall. The page was signed out: it offered owner-token entry and reviewer sign-in. No existing reviewer session and no existing Owner session were present. No token or password was entered, read, or recorded. No correction POST was sent.

Historical result of this attempt. Gate 3's BLOCKED row below is a prior state. The current Gate 3 result is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, recorded in the Gate 3 execution section.

| Gate | This attempt | Live request or write | Result |
|---|---|---|---|
| 3 Non-owner rejection | No reviewer session on this deployment. | None. | BLOCKED |
| 4 Retain on this deployment | Retain rejection runs only after Owner authorization. No Owner session was present. | None. | NOT RUN |
| 6 RPC failure | The only documented mechanism is a local mock. No reversible live switch exists, and shared Preview must not be broken to force the failure. | None. Nothing to restore. | BLOCKED |
| 7 RPC timeout | Same limit as Gate 6. A live timeout cannot be restored safely because no isolated fault target is documented. | None. Nothing to restore. | BLOCKED |
| 10 Owner correction HTTP | No Owner session on this deployment. | None. | BLOCKED |
| 8 Persisted masked audit | Depends on the Gate 10 correction. No audit row was created. | None. | NOT RUN |

Draft 003 was not installed. Production was not accessed. `staff.ts` and `vercel.json` were not edited. No commit, push, merge, deployment, promotion, or rollback was made. Earlier PASS records are unchanged. That sentence is the historical record of this attempt. Later local commit `8f19356efcb08abd0a0ada150557481bffabb54d` was created and not pushed; at review the branch was one commit ahead of `origin/phase65-enforce-move-only`.

## Owner-session continuation — 6 December 2026

The Owner confirmed Preview sign-in. The staff page on `https://tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app/learn/staff` showed **Signed in as Owner**. No token, cookie, or password was read. The deployment was rechecked as `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, READY, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, project `prj_C8HQBcOrjDqRBN4PL8mOthE8HOM4`.

Gate 4 sent one same-origin `POST /api/learn/staff/stream-correction` with `keepOriginal: true` and a synthetic source id. Result: HTTP 400, `X-Matched-Path: /api/learn/staff/stream-correction`, body `{"ok":false,"error":"Retain mode is disabled. Stream corrections must move the verified payment."}`. That response is returned before `applyStreamCorrection`. No grant id was returned. No follow-up database count was taken.

Gate 10 was not sent. A persisting correction needs a disposable synthetic verified payment, and the earlier synthetic transaction was rolled back. Draft 003 remains unauthorized, so a real student was not used and a new fixture was not created.

Gate 8 was not run because Gate 10 created no audit row. Gate 3 stays BLOCKED: this browser has an Owner session only. Gates 6 and 7 were not injected. The Gate 3 sentence is that continuation's historical state. The current result is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, recorded in the Gate 3 execution section.

## Gate 3 only — 6 December 2026

**Historical state: BLOCKED.** This section preserves the attempt made before a Reviewer session was verified. The current result is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, recorded in the Gate 3 execution section.

The Owner authorized Gate 3 alone. Deployment `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` was rechecked: READY, target Preview, project `prj_C8HQBcOrjDqRBN4PL8mOthE8HOM4`, branch `phase65-enforce-move-only`, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, alias `tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app`. The database project was not re-queried.

Both open staff pages on that host showed **Signed in as Owner**. Neither showed a reviewer console. No account was created and no session was fabricated. No correction request was sent. Gate 3 remains BLOCKED. Gates 4, 8, and 10 were not repeated.

## Gate 3 session check — 6 December 2026

**Historical checkpoint.** This section records the state before the authorized rejection. The current result is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, recorded in the Gate 3 execution section.

The Owner reported both sessions signed in. On `https://tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app/learn/staff`, one page still displayed **Signed in as Owner** and another displayed **Signed in as Reviewer**. Environment on both was Preview. A same-origin overview read from each page returned role `reviewer`, environment `preview`, and correction capability false. No cookie or token was read. The staff session is one cookie, so the Owner display is stale and the two sessions cannot be verified as simultaneously active. Gate 3 was not sent.

The Reviewer page was then refreshed on its own. After load, that page displays **Signed in as Reviewer · Environment: Preview**. Its same-origin overview returned HTTP 200, role `reviewer`, environment `preview`, and correction capability false. The visible controls are Overview, Inventory, Quality, and Audit. Payments, Corrections, and Reviewers are absent. Deployment `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` is READY, Preview, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, alias `tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app`. No rejection request was sent. Gate 3 is ready and is waiting for confirmation.

## Gate 3 execution — 6 December 2026

The Owner authorized one Reviewer rejection. Immediately before it, deployment `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` was READY, Preview, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, branch `phase65-enforce-move-only`, alias `tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app`. The Reviewer page overview was HTTP 200, role `reviewer`, environment `preview`, correction capability false, and the page displayed **Signed in as Reviewer**.

One same-origin `POST /api/learn/staff/stream-correction` used the body from `local route rejects a reviewer before any correction request` in `lib/portal/staff-stream-correction.test.ts`. The client-supplied `role` value was included because that test includes it, and the route does not read it. Result: HTTP 403, `content-type: application/json`, `X-Matched-Path: /api/learn/staff/stream-correction`, body `{"ok":false,"error":"You do not have permission for this action."}`. The response keys are `ok` and `error` only. No grant id was returned. No retry and no database count were taken. Gate 3 is PASS for this deployment. Gates 4, 8, and 10 were not repeated.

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
- `docs/TEJAS-PR138-SUPABASE-PREVIEW-CHECK.md`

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

**Earlier record: BLOCKED.** The evidence and blocker below belong to that prior state. The current classification is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, recorded in the Gate 3 execution section above.

Evidence: the same HTTP record. The request was not sent. No legitimate reviewer session was available. No account was created and no credential was read.

This does not prove the application returns HTTP 403 `You do not have permission for this action.` That sentence describes the earlier record only. The verified current result is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`: one Reviewer POST returned HTTP 403, recorded in the Gate 3 execution section.

Blocker: one legitimate reviewer session that already exists, plus a separate authorization for one `POST`. Creating an account is not authorized. That blocker belongs to the earlier record. The later execution used one existing Reviewer session and one authorized POST.

## Gate 4 — Retain rejection

**Earlier record: NOT RUN on the then-current deployment.** The current classification is PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, recorded in the Owner-session continuation above.

Evidence: `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md` records **PASS** only for deployment `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq` at commit `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`. That request returned HTTP 400, `Retain mode is disabled. Stream corrections must move the verified payment.`, and did not reach `applyStreamCorrection`. Source comparison found no difference in `app/api/learn/staff/stream-correction/route.ts`, `lib/registration/learn-staff-mutate.ts`, `lib/registration/learn-staff-auth.ts`, or `lib/registration/http.ts` between that commit and `e392b83`.

The older PASS is historical. It does not prove the current deployment. The deployments have different ids. Deployment Protection and environment settings were not compared. Source identity is not a current-deployment HTTP PASS.

Blocker: an Owner decision that the identical route files make a repeat unnecessary, or one new Owner-session retain request on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`. The repeat is not authorized.

## Gate 5 — Duplicate correction rejection

**Classification: PASS — Preview synthetic transaction only.**

Evidence: the same rolled-back transaction. A second correction attempt against the same source was rejected with `the selected source payment is not verified`. The grant count stayed exactly one. Post-rollback read-only checks found no synthetic records.

This does not prove a live HTTP duplicate test or a persisted audit row.

Blocker for any broader claim: a new persisted or HTTP test. It is not authorized. The transaction must not be repeated.

## Gate 6 — RPC failure fail-closed

**Classification: PASS — local disposable PostgREST only.** Preview was not the fault target.

On 6 December 2026 the stopped cluster `%LOCALAPPDATA%\tejas-pg17\disposable-pr138` was started on `127.0.0.1:54329`. PostgREST 16.7 listened on `127.0.0.1:54331`. A local HTTPS proxy presented `/rest/v1` to the route. `POST /rest/v1/rpc/tejas_learn_correct_stream_move_only` returned HTTP 404, code `PGRST202`. The correction route returned HTTP 503, `The correction is temporarily unavailable.` Student, entitlement, and audit counts stayed `1,0,0` because the one synthetic student was inserted before the call and the call wrote nothing. The server was stopped afterward.

Evidence: local automated tests in `lib/portal/staff-stream-correction.test.ts`. A replaced `fetch` returns PostgREST `PGRST202`, and `remoteApplyStreamCorrection` throws `PortalUnavailable`. Commit `ad8a4a6d2428bddda9a0b72e1d0a61366c6cdb9e` adds the route-level mock: `PGRST202` returns HTTP 503, exactly one correction RPC `POST`, no entitlement or audit call, and no other non-GET write. The mock uses hostname `exampleproject.supabase.co`.

This does not prove live Preview fault injection. The route-level result is a local mock, not a live Preview fault-injection PASS. It does not count database rows. There is no database in that test.

Blocker: an isolated live failure on a target other than shared Preview or Production. That authorization does not exist. Shared Preview must not be the fault target.

## Gate 7 — RPC timeout fail-closed

**Classification: PASS — local disposable timeout only.** Preview was not the timeout target.

On the same local PostgREST, a temporary function slept for 25 seconds and wrote nothing. The direct request aborted with `TimeoutError`. The correction route returned HTTP 503 after 20727 ms, `The correction is temporarily unavailable.` Counts stayed `1,0,0`. The sleep function was then dropped. The server was stopped afterward.

Evidence: the local test `mocked RPC fetch timeout becomes PortalUnavailable and the correction route returns HTTP 503`. The mock throws `TimeoutError`. The route returns HTTP 503, `The correction is temporarily unavailable.` The test records one RPC `POST` and no entitlement or audit URL. `AbortSignal.timeout(20000)` in `supabaseRest` is the timeout seam.

This does not prove a live Preview timeout or that Preview rows stayed unchanged. The mock never opens a database.

Blocker: the same isolated fault-target authorization as Gate 6. It does not exist.

## Gate 8 — Audit logging and UTR masking

**Classification: PASS — local synthetic audit only.** No Preview audit row was written.

A local audit row stored `sourceReferenceMasked` as `••••5621`. The synthetic reference was absent from the stored JSON. Cleanup deleted that audit row before its student, then the staff session row. Remaining student, entitlement, audit, and staff-session counts were `0,0,0,0`.

Evidence: source and local tests only. `maskPaymentReference` in `lib/portal/stream-correction-reference.ts` stores a masked form. The file-store audit write in `applyStreamCorrection` and the audit insert in `supabase/held-migrations/20261204000100_tejas_learn_correct_stream_DRAFT.sql` put `sourceReferenceMasked` in the audit payload, not the raw reference. The local file-store test expects `••••5621` and expects the fixture reference to be absent from the serialized audit object. Gate 11 confirmed the installed move-only function body. It did not record a separate mask-field excerpt, and the rolled-back transaction left no synthetic audit row.

This does not prove a persisted Preview audit observation. The source entitlement may still keep its original reference as payment history. That is not the audit payload.

A Preview audit row was not created. The local synthetic row was cleaned up.

## Gate 9 — Cleanup identity and rollback proof

**Classification: PASS — local cryptographic identity only.** This is not Preview cleanup installation. Draft 003 remains rejected and is not the proof. Draft 004 was not installed. Preview and Production were not changed.

`tejas_learn_gateway_mint` creates a 1–60 second ticket for the current backend. `tejas_learn_gateway_identity()` consumes that ticket. The caller cannot pass a proof. PostgreSQL plpgsql cannot provide a constant-time MAC compare, so the HMAC is checked only for a row the server inserted. `tejas_gate9_owner` is NOLOGIN and owns the key. Execute is granted only to `tejas_gate9_gateway`. `public`, `anon`, `authenticated`, and `service_role` are revoked. Replacing the key invalidates unconsumed tickets. Every failure raises `gateway identity rejected`.

On `127.0.0.1:54329`, as `tejas_gate9_gateway`: missing rejected, caller-set claim rejected, valid accepted, replay rejected, expired rejected, forged MAC rejected, Production ref `zapccpipwxduzlnvjdmy` rejected, key read denied. `service_role` received permission denied. The disposable key and tickets were deleted. The database was stopped.

The earlier Draft 003 result remains the defect that this function replaces: a caller-set Preview ref with role `service_role` was accepted by `tejas_learn_preview_service_identity()`. That function is not identity proof.

This does not install the verifier on Preview and does not execute Preview cleanup.

## Gate 10 — Owner-session correction HTTP

**Classification: BLOCKED.** The existing Owner session was verified on the current deployment. No correction request was sent.

`vercel inspect` of `https://tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app` resolved to `dpl_AKQGKr37xLEXJLTmEBJm9fWmagBw`, target preview, status Ready, before the staff page was used. That page showed “Signed in as Owner · Environment: Preview” and rendered the owner-only reviewer form. No cookie, token, or storage value was copied.

The same page’s overview was Books published 0 / 18, books awaiting approval 18, mocks published 0 / 90, mocks awaiting approval 90, students 27, verified entitlements 5, reported payments 2, unpaid 13. There is no application delete for a student. The verified identity function is not installed on Preview. The selected credential is not available for SQL cleanup. A synthetic student was not created, and no real student or payment was changed.

No POST was sent to `dpl_AKQGKr37xLEXJLTmEBJm9fWmagBw`. No session was fabricated. Local `tejas_learn_gateway_cleanup` requires the minted identity before any delete. A call with no ticket was rejected and the move pair stayed `1,1,2`. A minted call against a verified `KEEP-UTR-0001` entitlement was rejected and stayed `1,0,1`. A minted call removed the synthetic audit, the `correction_mode = 'move'` grant, the superseded source, and the synthetic student, leaving `0,0,0`. The verified payment row remained. The function is not installed on Preview. Gate 1 does not close this HTTP gate.

## Gate 11 — Preview SQL installation and function/ACL evidence

**Classification: PASS — Preview installation and read-only catalog verification, with limits.**

Evidence: the already-reviewed Preview session. Drafts 001 and 002 were installed together in one transaction on `nbeslngnrsagarosuaab`. The installed bytes came from the reviewed Git blobs at `e392b835c8d43550c6eb2245d60a1b581724ea66`. Post-install catalog verification confirmed the move-only function body, wrapper behavior, function ownership and security settings, execute grants, and provenance constraint. The synthetic transaction exercised the installed correction functions inside one Preview transaction, which was rolled back; no correction records persisted.

This does not prove Production installation. Draft 003 was not part of the install. The migration ledger was inaccessible to the read-only role. The registration RPC matched the draft after installation, but its previous full body was not saved, so the line-level before/after comparison remains **UNVERIFIED**. This PASS does not complete the database release or the cleanup workflow.

Blocker for the two limits: the old registration body cannot be reconstructed. A ledger read would require a separate read-only authorization for a role that can see it. No further install is authorized.

## Gate 12 — Draft 003

**Release-path classification, Owner decision 6 December 2026: NOT APPLICABLE TO THE RELEASE PATH — NOT PASS.**

The required identity proof is `session_user = tejas_gate9_gateway`, established through Gate 10's dedicated login. The service-role key comparison is not reopened. This classification is not a PASS.

**Investigation classification: BLOCKED.**

Evidence: `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql` is held. `tejas_learn_preview_service_identity` reads `request.jwt.claims` and continues only when `ref` is `nbeslngnrsagarosuaab` and `role` is `service_role`. The function does not verify a signature and does not load a signing key. Caller-set claims are not identity evidence. `docs/TEJAS-PR138-NON-JWT-SERVER-KEY.md` and `docs/TEJAS-PR138-IDENTITY-CHECK-CLOSED.md` record the one-time result `not-jwt`, with `ref=null` and `role=null`, because the selected server value was not a three-part JWT. Which environment name was selected was not recorded.

On 6 December 2026, `supabase whoami` succeeded on the existing authenticated CLI session. The default access-token file was absent. No new login or token handling occurred. `supabase projects api-keys --remote=nbeslngnrsagarosuaab --output-format json` then completed without `--reveal`. The response's `target.project_ref` is `nbeslngnrsagarosuaab`. `target.project_name` is `tejas-preview-pr65`. `target.environment` is the string `production`, the CLI label for this Preview project's primary database. It is not Production project `zapccpipwxduzlnvjdmy`. The inventory lists four keys. No credential comparison occurred because the selected server credential was unavailable in the local process. No key value, prefix, hash, or token was recorded. The full record is `docs/TEJAS-PR138-GATE-12-IDENTITY.md`.

This does not prove a signature-verified Preview `service_role` JWT. Inventory success does not establish credential identity. A check that neither reads nor transmits the selected credential cannot prove that the credential belongs to the project.

The investigation did not obtain the selected server credential for an in-memory comparison. That comparison is not the release path and is not reopened. Draft 003 remains held and uninstalled. Applying the draft is not authorized.

### Gate 12 reconciliation — local identity investigation

**Release-path classification: NOT APPLICABLE TO THE RELEASE PATH — NOT PASS.** **Investigation classification: BLOCKED.** Full record: `docs/TEJAS-PR138-GATE-12-IDENTITY.md`.

No existing mechanism independently proves that the selected server credential belongs to Preview project `nbeslngnrsagarosuaab`. Both cleanup drafts compare `request.jwt.claims` fields `ref` and `role`. A SQL session can set equivalent claims with `set_config`. The cleanup function cannot tell those apart from claims supplied through verified PostgREST JWT processing. Caller-set claims are not identity evidence. The selected server credential is non-JWT. The 6 December Preview key inventory lists the project's keys and does not identify the selected credential. `service_role` exists in both Preview and Production. The role name and `SET ROLE` do not prove the project. `supabaseOrigin()` reads configuration only. A hostname is not credential identity proof.

No signing secret was read. Draft 003 and Draft 004 remain uninstalled and unexecuted. Five Draft 004 source contract tests passed. Those tests are local source checks, not live identity proof. The disposable database proof was not re-run for this investigation. No Preview or Production SQL was sent. The comparison was not possible because the selected server credential was unavailable in the local process.

The investigation prerequisite, an in-memory comparison of the selected server credential, was not met. The Owner decision does not complete it and does not reopen it. Release identity is the Gate 10 gateway login.

These directions are not implemented:

- Withhold `EXECUTE` from roles available to copied or untrusted SQL sessions, while retaining the fail-closed project comparison.
- Obtain independent platform proof that the selected credential was accepted by the intended Preview project, or use a verifiable signed legacy JWT if such a mechanism becomes available. The 6 December key inventory is not that proof.

Application URL checks, Postgres role names, caller-set claims, the key inventory alone, and local tests cannot independently close Gate 12.

## Gate 13 — CI and deployment identity

**Classification: PASS for the completed checks on `cbb9624` and the recorded `e392b83` deployment only. `Supabase Preview` is SKIPPED / NOT PASS. `backup` is skipped, not PASS.**

Evidence: for commit `e392b83`, `validate` and `guard` succeeded, `Vercel` succeeded with deployment `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`, and `Vercel Preview Comments` succeeded. `backup` and `Supabase Preview` were skipped. Skipped checks are not PASS. The comments check does not prove application behavior. CI had not completed for `e9711010eb8948b6f3dba3dc8dd0e8a448f30043`, `67092c947a836133a1ff78ac39a63cd3b4cf3765`, `ad8a4a6d2428bddda9a0b72e1d0a61366c6cdb9e`, `0b9f8acd29768ea1a2c5344a0efbaa9339062c1f`, or `d6b14a6bfdfe73ba757f021a089aae0d83b015a0` before this publication.

On `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, `validate`, `guard`, `Vercel`, and `Vercel Preview Comments` passed. `backup` was skipped. `Supabase Preview` was skipped by the Supabase GitHub App. Its summary is "This git branch is not associated with any Supabase Branch. You can open a PR to create a new branch." Its details URL is the Production project `zapccpipwxduzlnvjdmy` branches page. That skip is SKIPPED / NOT PASS. The dedicated Preview project `nbeslngnrsagarosuaab` is a standalone project, not a Supabase Branch of Production. No repository file can retarget that check. Creating a branch from the Production page is not authorized. Option C in `docs/TEJAS-PR138-SUPABASE-PREVIEW-CHECK.md` is the accepted decision.

On `9ac1fc44b4ae9ac4e02fd51d5c88dd78d09d256a`, `guard`, `validate`, `Vercel Preview Comments`, and `Vercel` passed. The Vercel check is deployment `dpl_AKQGKr37xLEXJLTmEBJm9fWmagBw`. `Supabase Preview` is skipping, and its details URL remains the Production project `zapccpipwxduzlnvjdmy` branches page. `backup` is skipping. Those two skips are not PASS. PR head is now `597406efe977e7f7698008902f5013a6183b8ca0`. Its recorded Vercel deployment is `dpl_Fk33uqHr3jYkAoxxmH4Hi2yQsQh9`. On that commit, `guard`, `validate`, Vercel, and Vercel Preview Comments succeeded, and `backup` and `Supabase Preview` were skipped. Skipped is not PASS.

`backup` skips on pull requests because `.github/workflows/recovery-backup.yml` runs that job only for a manual dispatch whose action is `backup`. The Owner decision of 6 December 2026 forbids that dispatch: the pipeline accepts Production ref `zapccpipwxduzlnvjdmy` only. A skipped backup is not PASS. `Supabase Preview` skips because the Supabase GitHub App is attached to Production and looks for a branch of that project. Pointing it at a new Production branch is not authorized. Preview `nbeslngnrsagarosuaab` is a separate project, and no repository file can retarget the app. Neither skip is fixed by a local change.

This does not prove the skipped checks.

The documentation and test commits through `cbb9624` are already published. That publication does not close the product gates, and it does not make `Supabase Preview` PASS.

## Gate 14 — Branch and release-safety settings

**Classification: PASS.**

Evidence: `lib/registration/staff.ts` is outside the branch diff. `vercel.json` keeps `git.deploymentEnabled.main` set to false. The documentation commit does not change either file.

This does not prove the open product gates. It proves those two safety settings remain in place.

No remaining blocker for this gate.

## Gate 15 — PR B1–B5 release sentence

**Release-path classification, Owner decision 6 December 2026: BLOCKED.**

`.github/workflows/recovery-backup.yml` is Production-targeted. Its backup job accepts project ref `zapccpipwxduzlnvjdmy` and destination `tejasdrive:TEJAS_PRODUCTION_SECURE_BACKUPS/DATABASE_BACKUPS/`. It does not satisfy the Preview backup gate. Do not dispatch it. `docs/TEJAS-PR138-PREVIEW-BACKUP-DESIGN.md` is a local proposal only. The revised text does not treat a client setting or a plausible hostname as a control, and it leaves the database, Storage, and remote paths blocked. That proposal is not in commit `597406efe977e7f7698008902f5013a6183b8ca0`. It is not a backup, not a restore, and not a PASS.

**Earlier classification: HOLD.** PR #138 remains open and unmerged. **MERGE HOLD remains in force.**

Evidence for the earlier HOLD: the PR body says the PR must not merge until isolated disposable Preview B1–B5 execution and cleanup are completed and reviewed. Gates 1 and 5 are transaction-scoped and were rolled back. Gate 2 PASS is only the application-level unauthenticated 401. It does not satisfy non-owner rejection, Owner-session correction, the persisted-audit gate, or Preview cleanup. Local B1–B5 in the master report are a different evidence class.

Gates 3 and 4 are PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`. Gates 6, 7, 8, and 9 are PASS on the local disposable database only. Gate 10 is BLOCKED. Gate 12 is NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Application URL checks, Postgres role names, caller-set claims, and the key inventory do not pass Gate 12.

The Preview backup gate stays blocked. The revised design is not an authorization to implement it. A later implementation would need a separate Owner decision after the design's blocked prerequisites are met. The GitHub PR description's Gate 2 sentence is corrected to PASS for the single application-level 401 only. That correction does not close any other gate.

## Closure limits

This publication is the historical authorized push of the documentation and test record through `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`. Local commit `8f19356efcb08abd0a0ada150557481bffabb54d` and the clarification were not part of that earlier publication. They were pushed later. Remote HEAD was then `83f92c6ac01c8c93d62735e2806404885d36a2e3`. A further authorized push moved remote HEAD to `8196e0df0986df99189a2a60741f0a7dd649a78e`. A later authorized push moved remote HEAD to `9ac1fc44b4ae9ac4e02fd51d5c88dd78d09d256a`. None of these pushes authorizes another live HTTP request, a Preview write, fault injection, Draft 003 installation, credential inspection, a Vercel setting change, a Production operation, or a merge.

The 6 December classification is the table in `docs/TEJAS-PR138-FINAL-STATUS.md` under “Historical release position — 6 December 2026.” The current GitHub head and merge state are in “Current GitHub position — after the authorized fast-forward, 7 December 2026.” Gates 6, 7, 8, and 9 PASS on the local disposable database. Gate 10 is BLOCKED pending written Supabase Support confirmation of a secret-safe custom-role password operation. Gate 12 is NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Gate 15 is BLOCKED: the existing backup workflow is Production-targeted, and the local Preview design is a proposal with blocked prerequisites. That design revision is not in commit `597406efe977e7f7698008902f5013a6183b8ca0`. Gate 10, Gate 12, and Gate 15 are not PASS. This record does not authorize Draft 003, Draft 004, a password statement, Preview SQL, a backup dispatch, a restore, or a merge.

On 6 December 2026 the local staff overview refresh and the disabled gateway module were rechecked with `npx tsx --test` on `lib/portal/staff-overview-refresh.test.ts` and `lib/portal/gateway-server.test.ts`: 8 tests, 8 passed, 0 failed. Those files were not in commit `9ac1fc4`. They are included in PR head `597406efe977e7f7698008902f5013a6183b8ca0`. The gateway path in that commit stays disabled. An unauthenticated GET of the current deployment `/learn` returned HTTP 302 to Vercel SSO. No correction POST was sent.


## Reconciliation recorded before the published documentation head — 7 December 2026

This addendum recorded the local code head `5fa874a08805ddb09731bcf9f7742a02f9f2c735`. It is not the current GitHub head. The current GitHub head and merge state are in “Current GitHub position — after the authorized fast-forward, 7 December 2026.” The `DIRTY` / `CONFLICTING` row below belongs to that checkpoint.

| Item | Value recorded at that checkpoint |
|---|---|
| PR | #138, OPEN, unmerged, MERGE HOLD |
| Head branch | `phase65-enforce-move-only` |
| PR head at reconciliation | `5fa874a08805ddb09731bcf9f7742a02f9f2c735` |
| `main` | `3f00f0bbd7ce75eb9297bd76f8cc2b6751d0840a` |
| Merge base | `b5a8988ded246de78b974e0064cd1b9d7e64af96` |
| GitHub merge state | `DIRTY`; mergeable `CONFLICTING` |
| Divergence | PR branch has 31 commits ahead of the old base; `main` has one squash commit ahead of that base. |

A read-only merge comparison reports conflicts in:
- `app/learn/staff/staff-console.tsx`
- `lib/portal/staff-overview-refresh.ts` (add/add)
- `lib/portal/staff-overview-refresh.test.ts` (add/add)
- `package.json`

`lib/portal/portal.test.ts` auto-merges. `lib/registration/staff.ts` and `vercel.json` are unchanged in both directions. The `main` version of `staff-overview-refresh.ts` includes rejection-safe fetch/JSON handling and clears the in-flight promise through a rejection-safe `.then()`; resolving this conflict must preserve that behavior as well as the PR's stream-correction behavior. Package test entries must be combined, not discarded.

### Gate classification recorded at that checkpoint

| Gate | Current classification |
|---|---|
| 1 Move-only success | PASS — one rolled-back Preview synthetic transaction only |
| 2 Unauthenticated rejection | PASS — one application HTTP 401 on `e392b83` / `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`; not repeated |
| 3 Non-owner rejection | PASS — one HTTP 403 on `cbb9624` / `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` |
| 4 Retain rejection | PASS — one HTTP 400 on that deployment |
| 5 Duplicate rejection | PASS — same rolled-back transaction as Gate 1 |
| 6 RPC failure | PASS — local disposable PostgREST only |
| 7 RPC timeout | PASS — local disposable timeout only |
| 8 Masked audit | PASS — local synthetic row only; no surviving Preview audit row |
| 9 Gateway identity | PASS — local server-minted ticket only; revised `extensions.hmac` SQL is not installed on Preview |
| 10 Owner correction HTTP | BLOCKED — no supported secret-safe custom-role password operation; no Preview correction POST |
| 11 Preview SQL 001 and 002 | PASS with qualifications — ledger comparison remains unverified |
| 12 Service-role identity | NOT APPLICABLE TO THE RELEASE PATH — NOT PASS; investigation remains blocked |
| 13 CI | PASS only for completed checks on `5fa874a`: `guard`, `validate`, Vercel deployment `2fBxfBnBcQSHzCvCMRBXxwfkbPTY`, and Vercel Preview Comments. `backup` and Supabase Preview are SKIPPED, not PASS |
| 14 Release safety | PASS — `staff.ts` and `vercel.json` unchanged; main auto-deploy remains disabled |
| 15 Backup / release condition | BLOCKED — no server-enforced read-only dump login, list/download-only Storage policy, trusted source checksum, verified remote configuration/restore, or approved Ubuntu verification |

### Identity and cleanup clarifications

The gateway identity SQL is a local script, not a migration. It requires `session_user = tejas_gate9_gateway`; it does not create or enable a login or set a password. The revised `extensions.hmac` script is not installed. Gate 10 must not be bypassed by enabling LOGIN or installing this SQL without the missing supported credential operation and separate exact authorization.

Draft 004 remains held and uninstalled. Its `SECURITY DEFINER` identity function trusts caller-set `request.jwt.claims`, which can be forged with `set_config`; it does not verify a JWT signature and does not satisfy Gate 12. Draft 003 also remains uninstalled. Neither cleanup design is authorized for Preview or Production execution.

The existing `recovery-backup.yml` workflow remains Production-targeted and was not dispatched. The eight recovery files and the working-copy backup-design changes are not part of this published PR head.

### Release decision

At this checkpoint PR #138 was OPEN and under MERGE HOLD, and GitHub reported it `CONFLICTING`. The recorded decision was to keep MERGE HOLD while it was conflicting. Gates 10 and 15 remained BLOCKED. Gate 12 remained NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Resolving the four code conflicts would not pass any gate. No live HTTP request, Preview write, fault injection, SQL installation, backup dispatch, credential inspection, Production access, merge, deployment, promotion, or rollback is authorized by this reconciliation. Any such action requires separate explicit Owner authorization for its exact scope.


### Documentation-only commit reconciliation

The `5fa874a08805ddb09731bcf9f7742a02f9f2c735` value above is the code head reviewed before this documentation correction. The following commits changed documentation only and did not resolve code conflicts or alter application behavior:
- `fc7e1c19606b829a451ec320151ceb303dacbd46` — release-gate audit addendum.
- `1a296972258e18ce822cc27d6cec3b84de2f8f9f` — final-status addendum.

The branch therefore advanced through documentation-only commits after the code review. These commits do not change any gate classification or lift MERGE HOLD.

## Historical GitHub position — 205de20 before the authorized fast-forward, 7 December 2026

This checkpoint recorded the PR before the authorized fast-forward. Head `205de2078297a9113edb640a444007a249ffe4ee` was `DIRTY` and mergeable `CONFLICTING`. It is not the current GitHub state.

| Item | Value recorded at that checkpoint |
|---|---|
| PR | #138, OPEN, unmerged, MERGE HOLD |
| GitHub head | `205de2078297a9113edb640a444007a249ffe4ee` on `phase65-enforce-move-only` |
| GitHub merge state | `DIRTY`; mergeable `CONFLICTING` |
| `main` | `3f00f0bbd7ce75eb9297bd76f8cc2b6751d0840a` |
| Isolated local merge | `1734c4e6e83592228218558a5874808609be7f0e` on local branch `pr138-isolated-main-merge` |

At this checkpoint the isolated merge commit had not been pushed. GitHub was `CONFLICTING` / `DIRTY` at head `205de2078297a9113edb640a444007a249ffe4ee`.

Gate 10 was BLOCKED. Gate 12 was NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Gate 15 was BLOCKED. Draft 003 and Draft 004 were uninstalled. That checkpoint did not pass any of those gates.

## Current GitHub position — after the authorized fast-forward, 7 December 2026

This section is the current PR status. It was read from GitHub while the published head was `243bd3e294021fb55f76282f7eb2f924f64081c3`. The fast-forward was `205de20..243bd3e` on `phase65-enforce-move-only`. Earlier `DIRTY` / `CONFLICTING` statements, including the `205de20` checkpoint above, are historical. Earlier `CLEAN` records belong to earlier heads. GitHub `mergeStateStatus` CLEAN on this head does not lift MERGE HOLD and does not pass Gate 10, Gate 12, or Gate 15.

| Item | Verified value |
|---|---|
| PR | #138, OPEN, unmerged, MERGE HOLD |
| GitHub head | `243bd3e294021fb55f76282f7eb2f924f64081c3` on `phase65-enforce-move-only` |
| GitHub mergeable | `MERGEABLE` |
| GitHub `mergeStateStatus` | `CLEAN` |
| `main` | `3f00f0bbd7ce75eb9297bd76f8cc2b6751d0840a` |
| Vercel | SUCCESS. Deployment `5FAwo8bgDgVyzKCw3RPmdAdjwkSk`. Completed 2026-12-07T04:12:11Z. |
| Recovery guard | SUCCESS. Workflow `recovery-restore-guard`, run `47747229480`. |
| Recovery validation | SUCCESS. Workflow `recovery-backup`, job `validate`, run `47747229312`. |
| Vercel Preview Comments | SUCCESS |
| Vercel Security Review | SUCCESS |
| Backup | SKIPPED on run `47747229312`. Skipped is not PASS. The workflow was not dispatched. |
| Supabase Preview | SKIPPED. Skipped is not PASS. |

No application HTTP request, Preview write, SQL execution, credential inspection, Production deployment, promotion, or backup dispatch was part of this reconciliation. The Vercel SUCCESS above is the GitHub check for that deployment. It is not a new staff or public functional pass.

### Current gate classification

| Gate | Current classification |
|---|---|
| 1 Move-only success | PASS — one rolled-back Preview synthetic transaction only |
| 2 Unauthenticated rejection | PASS — one application HTTP 401 on `e392b83` / `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`; not repeated on the current deployment |
| 3 Non-owner rejection | PASS — historical deployment only: one HTTP 403 on `cbb9624` / `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` |
| 4 Retain rejection | PASS — historical deployment only: one HTTP 400 on that same deployment |
| 5 Duplicate rejection | PASS — same rolled-back transaction as Gate 1 |
| 6 RPC failure | PASS — local disposable PostgREST only. Not a Preview fault. |
| 7 RPC timeout | PASS — local disposable timeout only. Not a Preview fault. |
| 8 Masked audit | PASS — local synthetic row only; no surviving Preview audit row |
| 9 Gateway identity | PASS — local server-minted ticket only; revised `extensions.hmac` SQL is not installed on Preview |
| 10 Owner correction HTTP | BLOCKED — no supported secret-safe custom-role password operation; no Preview correction POST |
| 11 Preview SQL 001 and 002 | PASS with qualifications — installed on `nbeslngnrsagarosuaab`; ledger comparison remains unverified |
| 12 Service-role identity | NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Caller-set `request.jwt.claims` are not a JWT-signature proof. Draft 003 and Draft 004 remain uninstalled. |
| 13 CI | PASS for completed checks on published head `243bd3e` only. Recovery validation SUCCESS, run `47747229312`. Recovery guard SUCCESS, run `47747229480`. Vercel SUCCESS, deployment `5FAwo8bgDgVyzKCw3RPmdAdjwkSk`. Vercel Preview Comments SUCCESS. Vercel Security Review SUCCESS. Backup SKIPPED. Supabase Preview SKIPPED. Skipped is not PASS. |
| 14 Release safety | PASS — `lib/registration/staff.ts` and `vercel.json` are unchanged against `main` `3f00f0bbd7ce75eb9297bd76f8cc2b6751d0840a` |
| 15 Backup / release condition | BLOCKED — the skipped backup job is not a backup. No server-enforced read-only dump login, list/download-only Storage policy, trusted source checksum, verified remote configuration/restore, or approved Ubuntu verification. |

### Release decision

PR #138 remains OPEN, unmerged, and under MERGE HOLD. GitHub reports `MERGEABLE` and `mergeStateStatus` CLEAN. That report does not authorize a merge. Gate 10 remains BLOCKED. Gate 12 remains NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Gate 15 remains BLOCKED. Draft 003 and Draft 004 remain uninstalled. This reconciliation does not authorize a merge, a Production deployment, a promotion, SQL installation, or a backup dispatch.
