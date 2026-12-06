# PR #138 — Draft 004 synthetic cleanup proposal

Status: local design and disposable-database proof only. Not installed. Not executed on Preview or Production.

Draft 003 remains `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql`. It is NOT SAFE and must stay uninstalled.

Draft 004 is `supabase/held-migrations/20261206000400_tejas_learn_preview_synthetic_cleanup_v4_DRAFT.sql`.

## Why no new column is required

`tejas_learn_register_student` inserts the email first and assigns `id` with `gen_random_uuid()`. A caller of that function cannot choose an email that contains the future id. Draft 004 therefore requires the stored email to be exactly:

`tejas.pr138.` + the student id with hyphens removed + `@example.test`

The stored name, parent name, school, and mobile must also be the fixed synthetic values in the function. The cleanup does not take an email argument. Passing a real student's id fails because that row's email is not the derived address. Passing a real email is impossible because there is no email argument.

A person can still insert a row directly with a chosen id and the derived email. The public registration function cannot. That direct insert is the only seed that can later be cleaned. It is not part of this draft and is not authorized.

The installed payment functions add `report-payment` and `review-payment`. The installed move function adds one `correct-stream` audit and a grant whose reference starts with `CORR-`. Draft 004 accepts that shape only when the student marker matches and there are exactly three audits and two entitlements.

## What a successful call removes

One call to `tejas_learn_preview_synthetic_cleanup_v4(student, source, grant, actor)` may delete only:

- the `report-payment` audit for the source book
- the `review-payment` audit whose reason is `TEJAS PR138 SYNTHETIC VERIFY`
- the `correct-stream` audit whose reason is `TEJAS PR138 SYNTHETIC CORRECTION`
- the superseded source entitlement
- the move-mode grant entitlement
- the synthetic student row

The actor argument must be exactly `TEJAS PR138 SYNTHETIC ACTOR`. The source note must name the grant book. The grant reference must be `CORR-` plus the grant id. The masked reference in the correction audit must match the last four characters of the source payment reference. The reference itself is not returned.

Any other audit, a fourth audit, an attempt, a third entitlement, a wrong book link, or a normal email raises an exception. Unrelated students are not locked or deleted. There is no pattern delete and no `TRUNCATE`.

Deletion order is audits, then the grant, then the source, then the student. That follows the foreign keys: the grant references the source, and audits and entitlements reference the student. Attempts are never deleted.

## Gate 12

No function in this repository can prove that `request.jwt.claims` was set by signature verification. PostgREST sets that value after checking a JWT. A SQL session can set the same value with `set_config`. Checking the value needs the project's signing secret, and this design does not read or embed that secret. The newer server credential already recorded as `not-jwt` does not carry a verifiable `ref` claim.

Draft 004 still rejects a missing claim, a non-service role, and the Production ref. That filter is not Gate 12. The investigation stays **BLOCKED**. On 6 December 2026 the Owner classified Gate 12 as **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**. The release identity proof is `session_user = tejas_gate9_gateway` through Gate 10. The inspection is `docs/TEJAS-PR138-GATE-12-IDENTITY.md`. Do not install Draft 004. Do not describe Gate 12 as passed.

## Schema and deployment dependencies

No new table, column, extension, or application route. The function reads columns that already exist on Preview after the portal migrations and Drafts 001 and 002: `transaction_reference`, `note`, `verified_by`, `correction_mode`, and `correction_source_entitlement_id`.

Drafts 001 and 002 stay as they are. Draft 004 does not replace their functions. Applying this file only creates `tejas_learn_preview_service_identity` and `tejas_learn_preview_synthetic_cleanup_v4`. `EXECUTE` is granted only to `service_role`.

A future fixture cannot be created with `tejas_learn_register_student`, because that function writes a `register` audit and cannot store the derived email. Report-payment updates an existing unpaid entitlement; it does not insert one. The unauthorized seed would insert the marked student and one unpaid entitlement, then the existing report, review, and move functions would create the three audits. That seed is not in this draft.

## Rollback

A raised exception rolls back the deletes in the caller's transaction. The disposable proof covers a mid-delete failure. A committed success deletes the six rows permanently. This draft has no undo function and cannot restore them. A second call fails because the student marker is gone. It does not delete a different student.

## Gate impact

| Gate | Effect of this proposal |
|---|---|
| 3 Non-owner rejection | Unchanged. Already PASS on `dpl_L6Ekp97LowJbiskTwshLdMDyqPRv`. |
| 4 Retain rejection | Unchanged. Already PASS on that deployment. |
| 8 Persisted masked audit | Still NOT RUN. The masked reference would be read before cleanup. Cleanup removes that audit afterwards. |
| 9 Cleanup execution | Still BLOCKED. The local proof is not a Preview execution. |
| 10 Owner correction | Still BLOCKED. No fixture was created. A future fixture must use the derived email and the two fixed reasons. |
| 12 Draft identity | BLOCKED. Claims are not signature proof. |

PR #138 remains open and on merge hold.

## Local proof

`scripts/preview-synthetic-cleanup-v4-proof.mjs` applies only Draft 004 to a new local PostgreSQL cluster, then destroys that cluster. It does not connect to Preview or Production. The fixture is inserted in the shape written by the installed report, review, and move functions. Those functions were not executed. `scripts/preview-synthetic-cleanup-v4-contract.test.mjs` checks the file without a database.

The disposable proof passed: missing JWT, Production ref, real-student control, unrelated audit, wrong entitlement, wrong actor, wrong email, wrong reason, unexpected `register` audit, rejected calls leaving the fixture, mid-delete rollback, exact workflow cleanup, and a repeated call. Five source contract tests passed.
