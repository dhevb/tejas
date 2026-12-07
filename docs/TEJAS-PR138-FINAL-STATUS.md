# TEJAS PR #138 Final Status

Date: 6 December 2026, 12:22 IST
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`
Historical published checkpoint: `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`
At that checkpoint, `origin/phase65-enforce-move-only` matched the published head.
GitHub `main`: `b5a8988ded246de78b974e0064cd1b9d7e64af96`
Preview Supabase project: `nbeslngnrsagarosuaab`

Local commit `8f19356efcb08abd0a0ada150557481bffabb54d` was created after that checkpoint. At the pre-push review it had not been pushed, and the branch was one commit ahead. Clarification commit `83f92c6ac01c8c93d62735e2806404885d36a2e3` was also still local then. That is the pre-push record.

After the first authorized push, remote HEAD was `83f92c6ac01c8c93d62735e2806404885d36a2e3`. A later authorized push published `8196e0df0986df99189a2a60741f0a7dd649a78e`. A further authorized push published `9ac1fc44b4ae9ac4e02fd51d5c88dd78d09d256a`. A later authorized commit `597406efe977e7f7698008902f5013a6183b8ca0` is the PR head when the Owner decisions in this file were recorded. PR #138 remains open and under MERGE HOLD. A later read-only aggregate on Preview project `nbeslngnrsagarosuaab` showed 18 book rows and 90 test rows `published`, and no `awaiting_approval` rows. On 6 December 2026 a stale Owner dashboard view showed 0 / 18 and 0 / 90. A later read-only query and a fresh `/learn` render on the current deployment showed 18 / 18 and 90 / 90. No publication row was changed in that later pass. Production project `zapccpipwxduzlnvjdmy` was not modified. The publication-wording correction is in `8196e0d`. The Olympiad registration-card correction is in `9ac1fc4` and is what Preview `dpl_AKQGKr37xLEXJLTmEBJm9fWmagBw` serves. The earlier Preview `dpl_FeDBrnJgZdffbxP2Lf3jE3bH4UxP` is commit `8196e0d` and is not the current Preview.

The 5 December status in this file is superseded. Gate 12 evidence is `docs/TEJAS-PR138-GATE-12-IDENTITY.md`. `docs/TEJAS-PR138-RELEASE-GATE-AUDIT.md` records the same Gate 12 classification and the same 6 December inventory result; it is not a separate evidence source. At the historical checkpoint, the audit wording and `docs/TEJAS-PR138-SUPABASE-PREVIEW-CHECK.md` were still uncommitted. They are included in local commit `8f19356efcb08abd0a0ada150557481bffabb54d`.

## Historical release position — 6 December 2026

This section is a historical checkpoint. Its `CLEAN` merge state belongs to head `597406efe977e7f7698008902f5013a6183b8ca0` and is not the status of the current PR head.

PR #138 stayed **open** and **MERGE HOLD**. At this checkpoint GitHub `mergeStateStatus` was CLEAN. That historical state did not lift the hold. The PR head recorded here is `597406efe977e7f7698008902f5013a6183b8ca0`. At 17:00 IST the recorded remote HEAD was `9ac1fc44b4ae9ac4e02fd51d5c88dd78d09d256a` and the Vercel check named `dpl_AKQGKr37xLEXJLTmEBJm9fWmagBw`. The later Vercel check for `597406e` is deployment `dpl_Fk33uqHr3jYkAoxxmH4Hi2yQsQh9`. An unauthenticated GET of `https://tejas-3ybu5g9i4-dhe-projects.vercel.app/learn` on this date returned HTTP 302 to Vercel SSO. The page body was not read. Earlier authenticated renders remain the publication evidence for the deployment they named. Production was not accessed.

This table is the classification recorded at the 6 December checkpoint. The Owner decisions below set Gates 12 and 15. They do not mark Gate 10, Gate 12, or Gate 15 PASS. Older sections below this position are historical and are not a second result. The current GitHub head and merge state are in “Current GitHub position — after the authorized fast-forward, 7 December 2026.”

| Gate | Recorded result | Class |
|---|---|---|
| 1 Move-only success | PASS | Preview synthetic transaction, rolled back. |
| 2 Unauthenticated rejection | PASS | One application HTTP 401 on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9` at `e392b83`. Not repeated on the current deployment. |
| 3 Non-owner rejection | PASS | One Reviewer HTTP 403 on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`. |
| 4 Retain rejection | PASS | One Owner HTTP 400 on that same older deployment, before `applyStreamCorrection`. |
| 5 Duplicate rejection | PASS | Same rolled-back Preview transaction as Gate 1. |
| 6 RPC failure | PASS | Local disposable PostgREST only. Not a Preview fault. |
| 7 RPC timeout | PASS | Local disposable timeout only. Not a Preview fault. |
| 8 Masked audit | PASS | Local synthetic row only. No Preview audit row. |
| 9 Gateway identity | PASS | Local server-minted ticket only. Preview still has the older dormant `public.hmac` install. The revised `extensions.hmac` SQL is local and is not installed. |
| 10 Owner correction HTTP | BLOCKED | Depends on a supported secret-safe password for `tejas_gate9_gateway`. Written Supabase Support confirmation is still absent. No Preview correction POST. |
| 11 Preview SQL 001 and 002 | PASS, with limits | Installed on `nbeslngnrsagarosuaab`. Ledger comparison remains unverified. |
| 12 Service-role identity | NOT APPLICABLE TO THE RELEASE PATH — NOT PASS | Owner decision, 6 December 2026. The release identity proof is `session_user = tejas_gate9_gateway` through Gate 10. The service-role comparison is not reopened. This row is not a PASS. |
| 13 CI | PASS for completed checks only | On `9ac1fc4` and on PR head `597406e`: `guard`, `validate`, Vercel, and Vercel Preview Comments succeeded. `backup` skipped. `Supabase Preview` skipped. Skipped is not PASS. |
| 14 Release safety | PASS | `lib/registration/staff.ts` and `vercel.json` are not in the local diff. |
| 15 Release condition | BLOCKED | Owner decision, 6 December 2026. `.github/workflows/recovery-backup.yml` is Production-targeted and does not satisfy the Preview backup gate. It was not dispatched. The local revision of `docs/TEJAS-PR138-PREVIEW-BACKUP-DESIGN.md` is proposal-only and records blocked prerequisites. It is not a backup, not a restore, and not a PASS. It is not in commit `597406e`. |

Publication on Preview is already open: 18 book rows and 90 test rows `published`. The close script was not run. Do not run it again.

### Blockers by who can clear them

| Class | Item | This pass |
|---|---|---|
| Independent local work | Staff overview refresh, so a later return to Overview loads the current inventory. Unit tests passed. | Included in PR head `597406e`. |
| Independent local work | Gateway server path stays disabled when `TEJAS_GATEWAY_DATABASE_URL` is set. Unit tests passed. | Included in PR head `597406e`. The path stays disabled. The revised SQL is not installed on Preview. |
| Independent local work | Credential research in `docs/TEJAS-PR138-GATEWAY-PROVISIONING.md`. | Recorded. The password blocker stays unresolved. |
| Preview, already proven | Publication 18 / 18 and 90 / 90, Gates 1–5 and 11, and the dormant older gateway SQL. | Not repeated. |
| External provider | A custom-role password action that does not emit a password statement. Database Settings and `PATCH /v1/projects/{ref}/database/password` change only `postgres`. | Unresolved. No password was set. |
| Depends on that credential | Enabling `LOGIN` on `tejas_gate9_gateway`, installing the revised SQL, opening a connection, and a Preview Gate 10 correction. | Not started. |
| Owner decision recorded | Gate 12 is not applicable to the release path and is not PASS. Draft 003 and Draft 004 stay uninstalled. | Recorded. Not run. |
| Production only | Production SQL, deployment, and promotion. | Not authorized. Not done. |
| Not a Preview backup | `.github/workflows/recovery-backup.yml` runs its backup job only on `workflow_dispatch` with `action=backup`, and the pipeline accepts Production ref `zapccpipwxduzlnvjdmy` only. `Supabase Preview` is attached to that Production project. | Not dispatched. |

### Owner decisions — 6 December 2026

Decision 1. Gate 12 is **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**. The required identity proof remains `session_user = tejas_gate9_gateway`, established through Gate 10's dedicated login. The service-role key comparison is not reopened. Gate 12 is not described as passed.

Decision 2. The existing `.github/workflows/recovery-backup.yml` workflow is Production-targeted and does not satisfy the Preview backup gate. It is not dispatched. `docs/TEJAS-PR138-PREVIEW-BACKUP-DESIGN.md` is a local proposal only. Its revised text keeps the database, Storage, and remote paths blocked until their stated prerequisites are met. That revision is not in commit `597406efe977e7f7698008902f5013a6183b8ca0`, does not run a backup or a restore, and does not mark Gate 15 PASS.

Gate 10 stays **BLOCKED** until Supabase Support confirms in writing a supported custom-role password operation that does not emit a password statement. `LOGIN` stays disabled. No role change, SQL, credential, or Vercel secret is authorized by these decisions.

Release readiness: not ready to merge. Gate 10, Gate 12, and Gate 15 are not PASS.

## Decision

PR #138 stays **open** and **MERGE HOLD**. At the historical checkpoint, no commit, push, merge, SQL install, deployment, promotion, or rollback had been performed in that resume. Local commits `8f19356efcb08abd0a0ada150557481bffabb54d` and `83f92c6ac01c8c93d62735e2806404885d36a2e3` were created afterward. A later Owner-authorized push published those two commits. No merge, Production SQL, Production deployment, promotion, or rollback has been performed.

Live Production `dpl_9pprDUfEZPeA6gSpKady6yM7czqt` at `483d9976430878b1aeb2868ec9332d9730095a7e` is the separate e-book restoration. It is not on this branch and is not on GitHub `main`. Merging this PR would not carry that commit.

## Local reconfirmation

On 6 December 2026 this worktree passed 44 local stream-correction and staff-RBAC tests. No Preview write, credential read, or live HTTP call was part of that run. The previously recorded full suite of 305 was not rerun.

## Six-gate authorization result

Historical result of that attempt. The classification recorded for that date is the table under “Historical release position — 6 December 2026.” The current GitHub head and merge state are in “Current GitHub position — after the authorized fast-forward, 7 December 2026.” Gates 6 and 7 later passed on the local disposable PostgREST only.

Checked 6 December 2026 on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, Supabase project `nbeslngnrsagarosuaab`. Gate 3 sent one Reviewer rejection. Gate 4 sent one retain rejection. No persisting correction was sent.

| Gate | Result | Live request or write | Mutation | Restored | Limit |
|---|---|---|---|---|---|
| 3 | PASS on this deployment | One POST, HTTP 403 | No grant returned. Rejection is before `applyStreamCorrection`. | Not applicable | No separate database row count. |
| 4 | PASS on this deployment | One POST, HTTP 400 | No grant returned. Rejection is before `applyStreamCorrection`. | Not applicable | No separate database row count. |
| 6 | BLOCKED | No | No | Nothing changed | No reversible live fault switch. |
| 7 | BLOCKED | No | No | Nothing changed | Same as Gate 6. |
| 10 | BLOCKED | No | No | Not applicable | No disposable synthetic payment remains. Real students were not used. |
| 8 | NOT RUN | No | No | Not applicable | No new audit row. |

`staff.ts` and `vercel.json` are unchanged. Draft 003 was not installed. Production was not accessed. During that six-gate check, no commit, push, merge, deployment, promotion, or rollback occurred. That sentence is the historical record of the check. It does not describe local commit `8f19356efcb08abd0a0ada150557481bffabb54d`. At the pre-push review that commit had not been pushed and the branch was one commit ahead. The later authorized push of `8f19356` and `83f92c6` made the branch level with origin.

## Fixture and reviewer investigation — 6 December 2026

No fixture was created. No reviewer account was created. This investigation did not send a correction request.

The Preview integration test can register an `@example.test` student, record a payment, and verify it. Its cleanup deletes that student's entitlement and student rows only. It does not delete correction audit rows. Draft 003 is the cleanup that covers those audit rows, and it is not installed. A new fixture is therefore not safe to create.

Reviewer sign-in is the existing form on `/learn/staff`, which posts to `/api/learn/staff/session`. It requires the Preview reviewer-login flag and an active `reviewer` staff row. This browser has only the Owner session. No reviewer session was fabricated.

A later read-only check opened the Owner Reviewers section on the same host. It is a create form only: no account list, and the form was not submitted. There is no read-only account listing, so whether an active reviewer exists is not verifiable without a directory read. No directory read was made.

Gates 6 and 7 stay blocked. The only documented failure and timeout coverage is a local mock. There is no reversible live switch.

## Smallest remaining Owner actions

Historical list. The current action is in the release position above. Do not paste a service-role key, and do not install Draft 003 or Draft 004 to clear Gate 10.

1. Gate 3 is complete on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`. Do not repeat it.
2. Gate 10 stays blocked on the dedicated gateway password. A real student will not be used. Draft 003 is not the cleanup path.
3. Gates 6 and 7 passed on the local disposable PostgREST at `127.0.0.1`. They were not run against Preview.
4. Gate 12 is not applicable to the release path and is not PASS. The service-role comparison is not reopened. This historical list does not describe Gate 12 as passed.

## Gate 12 reconciliation

The investigation result below remains **BLOCKED**. On 6 December 2026 the Owner classified the release path as **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**. That decision does not convert this investigation into a PASS. The record is `docs/TEJAS-PR138-GATE-12-IDENTITY.md`.

No signing secret was read. Draft 003 and Draft 004 were not installed or executed. Five Draft 004 source contract tests passed. They are local source checks, not live identity proof. The disposable database proof was not re-run. No Preview or Production SQL was sent.

`supabase whoami` succeeded on the existing authenticated session. The default access-token file was absent. No new login or token handling occurred. Those facts are compatible: the CLI session was authenticated.

`supabase projects api-keys --remote=nbeslngnrsagarosuaab --output-format json` succeeded without `--reveal`. The response names Preview project `nbeslngnrsagarosuaab`, project name `tejas-preview-pr65`. Its environment label `production` is that Preview project's primary database, not Production project `zapccpipwxduzlnvjdmy`. The inventory does not establish that the selected server credential belongs to the project. The comparison was not possible because that credential was unavailable in the local process. No key value, prefix, hash, or token is recorded.

The investigation left this prerequisite unmet: the selected server credential was not available for an in-memory comparison. The Owner decision does not complete that comparison and does not reopen it. Release identity is `session_user = tejas_gate9_gateway` through Gate 10. Do not paste a key.

These directions are recorded only. Neither is implemented:

- Withhold `EXECUTE` from roles available to copied or untrusted SQL sessions, while retaining the fail-closed project comparison.
- Obtain independent platform proof that the selected credential was accepted by the intended Preview project, or use a verifiable signed legacy JWT if such a mechanism becomes available. The 6 December key inventory is not that proof.

Application URL checks, Postgres role names, caller-set claims, the key inventory alone, and local tests cannot independently close Gate 12.

The 6 December classification is the table under “Historical release position — 6 December 2026.” The current GitHub head and merge state are in “Current GitHub position — after the authorized fast-forward, 7 December 2026.” Gates 6, 7, 8, and 9 passed on the local disposable database only. Gate 10 is BLOCKED. Gate 12 is NOT APPLICABLE TO THE RELEASE PATH — NOT PASS. Gate 15 is BLOCKED. Gate 10, Gate 12, and Gate 15 are not PASS.

## Finalization reconfirmation — 6 December 2026

Gates 6 and 7 are PASS on the local disposable PostgREST only. Gate 6 returned HTTP 404 `PGRST202` and route HTTP 503, with counts unchanged. Gate 7 returned route HTTP 503 after 20727 ms, with counts unchanged. Preview was not the fault target.

Gate 8 is PASS for one local synthetic audit row. The stored mask was `••••5621`, the synthetic reference was absent, and cleanup left student, entitlement, audit, and staff-session counts at `0,0,0,0`. No Preview audit row was written.

Gate 9 is PASS for the local server-minted ticket only. A valid ticket was accepted. Missing, caller-set claim, replay, expired, forged MAC, and Production-ref tickets were rejected. The caller cannot pass a proof, and `service_role` cannot execute the function. Draft 003 is not the proof. Draft 004 was not installed. The verifier is not installed on Preview or Production.

Gate 10 remains BLOCKED for a Preview POST. Locally, a move-only synthetic pair was removed only after a minted ticket, in audit, grant, source, student order. A forged call and a verified payment fixture stayed unchanged. No Preview correction was sent.

The Gate 12 investigation remains unmet as a service-role proof. The publication open script and the later read-only aggregate used the Supabase CLI against `nbeslngnrsagarosuaab`. That CLI selection is not a verifier inside the cleanup function. Caller-set `request.jwt.claims` remain forgeable and are not identity evidence. The 6 December Preview key inventory succeeded without `--reveal` and does not establish credential identity. The comparison was not possible because the selected server credential was unavailable in the local process. Those database calls and that inventory do not pass Gate 12. The Owner decision leaves it not applicable to the release path and not PASS.

Gate 15 is BLOCKED. The Production-targeted backup workflow does not satisfy it.

The Future Tech question text is unchanged since `df5af42`. The recorded hashes match `TEJAS Future Tech – Book 1 Mock Tests (MT01–MT05).docx` and the Book 2 booklet. Commit `fa61563` changed only `sourceFilename` to `ft-book-1-mocks.docx` and `ft-book-2-mocks.docx`. Those filenames now point back at the hashed booklets. The hashes were not edited. The short-named copies remain in `content/portal/sources` and are not catalog references.

`ft-book-1` `mappingStatus` `conflict_awaiting_approval` and the Future Tech `reviewStatus` `checked_awaiting_organisational_approval` are catalog labels. Access checks `publicationStatus`, entitlement, stream, and class. `mappingStatus` blocks purchase only when it is `mocks_missing`. These labels do not block the current published items.

## Disposable database discovery — 6 December 2026

No container was started, no software was installed, and no database was created.

| Check | Result |
|---|---|
| Docker | Not installed. `docker` is not on `PATH`, and Docker Desktop is not under Program Files. |
| Supabase CLI | `3.5.0` is installed at `%LOCALAPPDATA%\SupabaseCLI\3.5.0\supabase.exe`. It is not on `PATH`. `supabase start` is local-only and starts containers. |
| CLI login | `supabase whoami` succeeded on the existing authenticated session. The default access-token file was absent. No new login or token handling occurred. The CLI was authenticated. |
| PostgreSQL | Binaries for 17.12 are at `%LOCALAPPDATA%\tejas-pg17\pgsql`. `pg_isready` on port 5432 reported no response. The directory contains the binaries only, not a data cluster. `pgcrypto.control` is present. |
| `supabase/config.toml` | Absent. The worktree is not linked to a remote project. |
| Migrations | Seven files in `supabase/migrations` create `tejas_learn_students`, `tejas_learn_entitlements`, and `tejas_learn_audit`. They do not create `tejas_learn_correct_stream_move_only`. That function exists only in held drafts. |

A later local cluster is feasible with the existing PostgreSQL binaries, `initdb`, and those seven migrations. Its identity is the local data directory and `127.0.0.1`. It must not be linked, and it must not use `--remote` for either `nbeslngnrsagarosuaab` or `zapccpipwxduzlnvjdmy`. HTTP `PGRST202` and the 20-second client timeout still need PostgREST. That requires Docker, which is not installed. Creating the cluster, installing Docker, and applying migrations each need a separate Owner approval.

PR #138 remains open and on merge hold.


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
