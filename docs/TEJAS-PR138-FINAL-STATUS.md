# TEJAS PR #138 Final Status

Date: 6 December 2026, 12:22 IST
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`
Historical published checkpoint: `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`
At that checkpoint, `origin/phase65-enforce-move-only` matched the published head.
GitHub `main`: `b5a8988ded246de78b974e0064cd1b9d7e64af96`
Preview Supabase project: `nbeslngnrsagarosuaab`

Local commit `8f19356efcb08abd0a0ada150557481bffabb54d` was created after that checkpoint and was not pushed. At review, the branch was one commit ahead of `origin/phase65-enforce-move-only`. This clarification is a further local commit and is not pushed. GitHub's PR head remains the historical checkpoint until a separate push.

The 5 December status in this file is superseded. Current classifications come from `docs/TEJAS-PR138-RELEASE-GATE-AUDIT.md` and the refresh recorded there. At the historical checkpoint, the audit wording and `docs/TEJAS-PR138-SUPABASE-PREVIEW-CHECK.md` were still uncommitted. They are included in local commit `8f19356efcb08abd0a0ada150557481bffabb54d`.

## Decision

PR #138 stays **open** and **MERGE HOLD**. At the historical checkpoint, no commit, push, merge, SQL install, deployment, promotion, or rollback had been performed in that resume. Local commit `8f19356efcb08abd0a0ada150557481bffabb54d` was created afterward and has not been pushed. No push, merge, SQL install, deployment, promotion, or rollback has been performed.

Live Production `dpl_9pprDUfEZPeA6gSpKady6yM7czqt` at `483d9976430878b1aeb2868ec9332d9730095a7e` is the separate e-book restoration. It is not on this branch and is not on GitHub `main`. Merging this PR would not carry that commit.

## Gate results

| Gate | Result | Evidence | Missing | Needs | Already available |
|---|---|---|---|---|---|
| 1 Move-only success | PASS, Preview synthetic transaction only | Audit. Rolled back. Not an HTTP or persisted-row pass. | None for this class. | None. | Yes. |
| 2 Unauthenticated rejection | PASS for one application 401 only | `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md` on `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9` at `e392b83`. The first protection response stays INCONCLUSIVE. | A repeat on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` is not required to keep this PASS. | None unless the Owner wants the same 401 on the current head deployment. | The recorded 401 is sufficient for this gate's stated scope. |
| 3 Non-owner rejection | PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` | One Reviewer POST, HTTP 403, `You do not have permission for this action.` Response keys are `ok` and `error` only. | None for this rejection. | None. | Yes, for this deployment. |
| 4 Retain rejection | PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` | One Owner POST, HTTP 400, retain disabled, before `applyStreamCorrection`. The older PASS on `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq` stays a separate record. | None for this rejection. | None. | Yes, for this deployment. |
| 5 Duplicate rejection | PASS, Preview synthetic transaction only | Audit. Same rolled-back transaction as Gate 1. | None for this class. | None. | Yes. |
| 6 RPC failure | BLOCKED | Local mocked 503 coverage only. The authorized attempt found no reversible live fault switch. Shared Preview was not used as a fault target. | A documented reversible injection that can be restored. | That mechanism. It is not present. | The local mock is not a live pass. |
| 7 RPC timeout | BLOCKED | Local mocked timeout coverage only. No live timeout was injected. | The same reversible live mechanism. | That mechanism. It is not present. | Nothing was changed, so nothing needed restoration. |
| 8 Persisted masked audit | NOT RUN | Gate 10 was not sent, so no new audit row exists to inspect. | One surviving masked Preview audit row from a disposable synthetic correction. | A synthetic fixture whose cleanup is authorized. | The earlier synthetic audit was rolled back. |
| 9 Cleanup execution | BLOCKED | Local disposable PostgreSQL proof in `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md`. Not part of the six-gate authorization. | Draft 003 installed and executed on Preview only. | A separate named apply authorization. | The draft is held. It was not applied. |
| 10 Owner-session correction HTTP | BLOCKED | Owner session is present, but no disposable synthetic verified payment remains. A real student was not used. | One synthetic move that can be cleaned up without Draft 003, or a separate cleanup authorization. | That fixture. | Gate 1's rolled-back transaction is not an HTTP pass. |
| 11 Preview SQL 001 and 002 | PASS, with limits | Audit. Installed together on `nbeslngnrsagarosuaab` from `e392b83`. | Migration-ledger visibility and the unsaved previous registration RPC body. | None for the recorded catalog checks. | Yes, for the stated limits. |
| 12 Preview service identity | BLOCKED | `docs/TEJAS-PR138-GATE-12-IDENTITY.md` and the audit reconciliation. Caller-set claims are forgeable. The selected credential is non-JWT. | A verifier bound to `nbeslngnrsagarosuaab` that rejects caller-set claims and works with the selected non-JWT credential. | Do not paste the secret. | No such verifier exists. URL checks, role names, caller-set claims, and local tests do not close this gate. |
| 13 CI and deployment | PASS for completed checks only | `validate`, `guard`, Vercel, and Vercel Preview Comments passed on `cbb9624`. Current Preview deployment `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv` is READY at that commit. | `backup` and `Supabase Preview` are skipped, not PASS. | None for the completed checks. Turning `Supabase Preview` into a dedicated-project check needs a separate decision. | `docs/TEJAS-PR138-SUPABASE-PREVIEW-CHECK.md` chooses to leave the skip. |
| 14 Release safety | PASS | `staff.ts` is unchanged from `origin/main`. `vercel.json` keeps `git.deploymentEnabled.main` false. | None. | None. | Yes. |
| 15 Release condition | HOLD | Gates 1 and 5 are transaction-only. Gate 2 is one 401. Gates 3 and 4 pass on the current deployment. | Gates 6, 7, 8, 9, 10, and 12 as classified above. | The minimum actions below. | Not sufficient to merge. |

## Local reconfirmation

On 6 December 2026 this worktree passed 44 local stream-correction and staff-RBAC tests. No Preview write, credential read, or live HTTP call was part of that run. The previously recorded full suite of 305 was not rerun.

## Six-gate authorization result

Checked 6 December 2026 on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`, commit `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`, Supabase project `nbeslngnrsagarosuaab`. Gate 3 sent one Reviewer rejection. Gate 4 sent one retain rejection. No persisting correction was sent.

| Gate | Result | Live request or write | Mutation | Restored | Limit |
|---|---|---|---|---|---|
| 3 | PASS on this deployment | One POST, HTTP 403 | No grant returned. Rejection is before `applyStreamCorrection`. | Not applicable | No separate database row count. |
| 4 | PASS on this deployment | One POST, HTTP 400 | No grant returned. Rejection is before `applyStreamCorrection`. | Not applicable | No separate database row count. |
| 6 | BLOCKED | No | No | Nothing changed | No reversible live fault switch. |
| 7 | BLOCKED | No | No | Nothing changed | Same as Gate 6. |
| 10 | BLOCKED | No | No | Not applicable | No disposable synthetic payment remains. Real students were not used. |
| 8 | NOT RUN | No | No | Not applicable | No new audit row. |

`staff.ts` and `vercel.json` are unchanged. Draft 003 was not installed. Production was not accessed. During that six-gate check, no commit, push, merge, deployment, promotion, or rollback occurred. That sentence is the historical record of the check. It does not describe local commit `8f19356efcb08abd0a0ada150557481bffabb54d`, which was created later, was not pushed, and left the branch one commit ahead of `origin/phase65-enforce-move-only`.

## Fixture and reviewer investigation — 6 December 2026

No fixture was created. No reviewer account was created. This investigation did not send a correction request.

The Preview integration test can register an `@example.test` student, record a payment, and verify it. Its cleanup deletes that student's entitlement and student rows only. It does not delete correction audit rows. Draft 003 is the cleanup that covers those audit rows, and it is not installed. A new fixture is therefore not safe to create.

Reviewer sign-in is the existing form on `/learn/staff`, which posts to `/api/learn/staff/session`. It requires the Preview reviewer-login flag and an active `reviewer` staff row. This browser has only the Owner session. No reviewer session was fabricated.

A later read-only check opened the Owner Reviewers section on the same host. It is a create form only: no account list, and the form was not submitted. There is no read-only account listing, so whether an active reviewer exists is not verifiable without a directory read. No directory read was made.

Gates 6 and 7 stay blocked. The only documented failure and timeout coverage is a local mock. There is no reversible live switch.

## Smallest remaining Owner actions

1. Gate 3 is complete on this deployment. Do not repeat it.
2. Gates 10 and 8 need a disposable synthetic verified payment, or a separate cleanup authorization. A real student will not be used while Draft 003 is unauthorized.
3. Gates 6 and 7 stay blocked until a reversible fault target other than shared Preview exists.
4. Draft 003 and Draft 004 remain uninstalled. Gate 12 stays blocked until a verifier bound to `nbeslngnrsagarosuaab` rejects caller-set claims and works with the selected non-JWT credential. Do not paste a key.

## Gate 12 reconciliation

Gate 12 is **BLOCKED**. The investigation is `docs/TEJAS-PR138-GATE-12-IDENTITY.md`.

No signing secret was read. Draft 003 and Draft 004 were not installed or executed. Five Draft 004 source contract tests passed. They are local source checks, not live identity proof. The disposable database proof was not re-run. No Preview or Production SQL was sent.

Missing prerequisite: a verifier bound to Preview project `nbeslngnrsagarosuaab` that rejects caller-set claims and works with the selected non-JWT credential.

These directions are recorded only. Neither is implemented:

- Withhold `EXECUTE` from roles available to copied or untrusted SQL sessions, while retaining the fail-closed project comparison.
- Obtain independent platform proof that the credential was accepted by the intended Preview project, or use a verifiable signed legacy JWT if such a mechanism becomes available.

Application URL checks, Postgres role names, caller-set claims, and local tests cannot independently close Gate 12.

Current statuses: Gate 3 PASS, Gate 4 PASS, Gate 8 NOT RUN, Gate 9 BLOCKED, Gate 10 BLOCKED, Gate 12 BLOCKED, Gate 15 HOLD.

PR #138 remains open and on merge hold.
