# PR #138 — Preview cleanup identity

Status: Draft 003 local proof PASS. Draft 003 is NOT SAFE and remains uninstalled. Draft 004 is a local proposal only. Shared Preview installation NOT RUN. Production NOT RUN.

Draft 004 is specified in `docs/TEJAS-PR138-DRAFT-004-CLEANUP.md`. It is not installed. The Gate 12 investigation remains BLOCKED because no SQL check in this repository can prove JWT signature authenticity. On 6 December 2026 the Owner classified Gate 12 as **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**. The release identity proof is `session_user = tejas_gate9_gateway` through Gate 10. That decision does not install Draft 003 or Draft 004 and does not mark Gate 12 PASS.

The writable sentinel is rejected. A caller-supplied project ref, `SUPABASE_URL`, or hostname string is also rejected. Those values can be copied onto Production, and `service_role` or the database owner can insert an ordinary marker row.

## Selected gate

The held draft `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql` reads `request.jwt.claims`. Values in that setting are not by themselves proof that a JWT signature was verified. A SQL session can set the same setting with `set_config`. The function does not check a signature, does not load a signing key, and does not pass Gate 12. Supabase documents that anon and service-role tokens include the project `ref` and `role` claims. The filter continues only when `ref` is exactly `nbeslngnrsagarosuaab` and `role` is exactly `service_role`. A missing claim, invalid JSON, the Production ref `zapccpipwxduzlnvjdmy`, or any other role raises `preview identity rejected` before any cleanup read or delete.

There is no project-ref argument and no sentinel table. `EXECUTE` is revoked from `PUBLIC`, `anon`, and `authenticated`, and granted only to `service_role`. The functions are `SECURITY DEFINER` with `search_path = pg_catalog`. No application route exposes them.

## Trust boundary

| Signal | Who can forge it | Production |
|---|---|---|
| PostgREST JWT `ref` | Only a token signed by that project's JWT secret. Production's secret cannot mint the Preview ref. | Production PostgREST presents `zapccpipwxduzlnvjdmy`. The function rejects it. |
| Direct `set_config('request.jwt.claims', ...)` | A SQL session that can set a custom GUC. A database owner who can do that can already delete rows without this function. | An ordinary session that does not set the claim fails closed. |
| Writable sentinel or function argument | `service_role` and the database owner. | Can be satisfied on Production. Rejected. |

The live Preview service-role credential was not present in the shell environment or in a local env file, so it was not decoded and is not recorded here. Until that credential is shown to carry `ref = nbeslngnrsagarosuaab` without exposing the token, the draft stays uninstalled on the shared Preview database.

## Preview catalog, read-only

`supabase db query --read-only --remote nbeslngnrsagarosuaab` read the schema of project `tejas-preview-pr65`. The CLI labels that project's primary database "production"; the project ref is the Preview project, not `zapccpipwxduzlnvjdmy`. No rows were written.

The columns the draft uses are present, including `correction_mode` and `correction_source_entitlement_id`.

Foreign keys found:

| Child | Definition |
|---|---|
| `tejas_learn_attempts` | `student_id` references `tejas_learn_students(id)` |
| `tejas_learn_attempts` | `test_id` references `tejas_learn_tests(id)` |
| `tejas_learn_audit` | `student_id` references `tejas_learn_students(id)` |
| `tejas_learn_entitlements` | `student_id` references `tejas_learn_students(id)` |
| `tejas_learn_entitlements` | `book_id` references `tejas_learn_books(id)` |
| `tejas_learn_entitlements` | `correction_source_entitlement_id` references `tejas_learn_entitlements(id)` |

No other foreign key referenced `tejas_learn_students`, `tejas_learn_entitlements`, or `tejas_learn_audit`. The definitions have no `ON DELETE` clause, so PostgreSQL uses `NO ACTION`.

`tejas_learn_correct_stream` and `tejas_learn_correct_stream_move_only` are installed. The three cleanup functions in this draft are not.

## Local proof

`scripts/preview-synthetic-cleanup-proof.mjs` created a new disposable PostgreSQL 17 cluster, applied only this draft, and destroyed the cluster. It used synthetic ids only. The run printed:

- PASS missing-jwt-fails-closed
- PASS production-ref-fails-closed
- PASS non-service-role-fails-closed
- PASS anon-execute-revoked
- PASS authenticated-execute-revoked
- PASS service-role-execute-granted
- PASS rejected-calls-leave-rows
- PASS attempt-row-aborts
- PASS attempt-abort-rolls-back
- PASS exact-audit-discovery
- PASS multiple-audit-matches-fail-closed
- PASS mid-delete-failure-rolls-back
- PASS exact-cleanup-preserves-control-student

The rollback case installed a proof-only trigger that inserted an attempt after the audit delete. The function then raised, and the audit row was still present. The success case then removed only the recorded synthetic student, source entitlement, correction entitlement, and audit row. A second synthetic student remained.

This proof does not use the shared Preview project `nbeslngnrsagarosuaab` or the Production project `zapccpipwxduzlnvjdmy`. It does not show that the live service-role JWT contains `ref`.

## Cleanup behavior

Before any delete, the function locks the exact student, requires the recorded email, requires zero attempt rows, requires the recorded superseded source and move-mode correction entitlement, rejects any other entitlement or audit for that student, and requires one exact audit match on student, `correct-stream`, actor, full reason, granted entitlement id, and source entitlement id. It does not read `transaction_reference`. Each delete must affect one row. A mismatch raises `synthetic cleanup rejected` and rolls back the function transaction. Attempts are never deleted.

## Tests 1–8

| Test | Result | Basis |
|---|---|---|
| 1 Move-only success | BLOCKED | Needs a synthetic Preview fixture and this cleanup installed after the live JWT `ref` is confirmed. |
| 2 Unauthenticated rejection | BLOCKED | Deployment protection can answer before the application. Not retried. |
| 3 Non-owner rejection | BLOCKED | No reviewer session is authorized. |
| 4 Retain rejection | PASS | Already recorded for deployment `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq` at commit `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`. Not repeated. |
| 5 Duplicate request | BLOCKED | Same fixture and cleanup prerequisite as Test 1. |
| 6 RPC failure | BLOCKED | Not injected on the shared Preview database. Existing local tests are not a live pass. |
| 7 RPC timeout | BLOCKED | Not injected on the shared Preview database. |
| 8 Audit and UTR masking | BLOCKED | Requires the Test 1 fixture. Full references were not read. |

The table above is the historical cleanup-identity checklist and is not rewritten. Current classifications are in `docs/TEJAS-PR138-RELEASE-GATE-AUDIT.md`. The first unauthenticated POST remains INCONCLUSIVE because Vercel Deployment Protection answered. A later single unauthenticated POST is PASS for Gate 2 only: HTTP 401 `Staff sign-in is required.` Gates 1 and 5 later passed inside one rolled-back Preview transaction. That transaction is not Preview cleanup and does not execute Draft 003. Non-owner remains BLOCKED. Gate 4 PASS remains the older deployment named in the table.

## Not done

The draft was not applied to Preview or Production. No synthetic fixture was created on either Supabase project. No production deployment, environment change, or pull-request merge was performed. `vercel.json` still has `git.deploymentEnabled.main` set to false.
