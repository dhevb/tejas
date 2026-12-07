# PR #138 — Gate 12 identity investigation

Release-path classification, Owner decision 6 December 2026: **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**.

The required identity proof is `session_user = tejas_gate9_gateway`, established through Gate 10's dedicated login. The service-role key comparison below is not the release path and is not reopened. This decision does not mark Gate 12 PASS.

Investigation status: **BLOCKED**. This record covers local source inspection and the completed Preview key inventory for `nbeslngnrsagarosuaab`. The selected server credential was unavailable in the local process, so no comparison was made. No key value, prefix, hash, or token is recorded. No SQL was sent to Preview or Production. Draft 003 and Draft 004 were not installed.

## Files and functions inspected

- `lib/registration/durable.ts`: `supabaseOrigin()`, `serverKeyName()`, `serverKeyValue()`.
- `lib/registration/supabase-status.ts`: `keyFormat()`.
- `docs/TEJAS-PR138-NON-JWT-SERVER-KEY.md` and `docs/TEJAS-PR138-IDENTITY-CHECK-CLOSED.md`.
- `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md`.
- `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql`: `tejas_learn_preview_service_identity()`.
- `supabase/held-migrations/20261206000400_tejas_learn_preview_synthetic_cleanup_v4_DRAFT.sql`: the same function name in Draft 004.
- `scripts/preview-synthetic-cleanup-v4-contract.test.mjs`.
- Repository SQL has no `auth.jwt()`, `pgsodium`, or Vault verification function.

## Existing mechanisms

| Mechanism | What it can show | Trust boundary |
|---|---|---|
| `serverKeyName()` | Which environment name is non-empty: `SUPABASE_SERVICE_ROLE_KEY`, then `SUPABASE_SECRET_KEY`. | The value is not a project ref. This investigation did not read it. |
| `keyFormat()` | `jwt` for three segments, `secret` for the documented `sb_secret_` prefix, otherwise `other`. | Format is not project ownership. The earlier one-time check returned `not-jwt`, `ref=null`, `role=null`. |
| `supabaseOrigin()` | The configured `SUPABASE_URL` origin, if it is HTTPS. | A hostname is not proof that the selected key was issued by that project. The check was not run against a live value. |
| `request.jwt.claims` in both cleanup drafts | The JSON `ref` and `role` strings. | PostgREST can set this after verifying a legacy JWT. Any SQL session that can call `set_config` can set the same value. The function does not hold a signing key. |
| Postgres role names `service_role`, `anon`, `authenticated` | The role of the session. | Both the Preview project and Production have these roles. `SET ROLE` is available to a sufficiently privileged SQL session. The role name does not contain the project ref. |

## Caller-set claims are not sufficient

Draft 004 reads `current_setting('request.jwt.claims', true)` and compares `ref` with `nbeslngnrsagarosuaab` and `role` with `service_role`. The local proof calls `set_config('request.jwt.claims', ...)` and the function accepts that string. No signature is checked. An ordinary SQL session on Production can set the Preview ref in that setting. The hardcoded ref is the expected value, not evidence that the session was authenticated as that project.

The selected server credential is not a three-part JWT, so it has no `ref` claim for the function to read. A secret key is accepted by the project that issued it only when that project’s API checks it. That check happens outside Postgres. This repository does not contain that check, and this investigation did not send the credential anywhere.

## Result

The investigation result remains **BLOCKED**. The Owner decision records the release path as **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**. The paragraphs below are the investigation, not a PASS.

Local source inspection showed that caller-set `request.jwt.claims` can be forged with `set_config`. Those claims are not evidence that a session belongs to Preview project `nbeslngnrsagarosuaab`. The Preview key inventory recorded below lists that project's keys. Inventory success does not establish that the selected server credential belongs to the project.

The comparison was not possible because the selected server credential was unavailable in the local process.

The exact safe prerequisite is unchanged. The selected server credential must already be present in an authorized local process. That process may compare it in memory with the Preview secret-class key and the legacy `service_role` key for project `nbeslngnrsagarosuaab`, and may record only match or no-match plus the key type and name. It must not pull, reveal, export, copy, log, transmit, or store the credential. A hostname response, `request.jwt.claims`, and this local database do not meet the prerequisite. This pass did not obtain the credential.

## 6 December 2026 — platform inventory

The installed CLI `3.5.0` was already authenticated. `supabase whoami` succeeded, so a new interactive login was not started and no access token was read. The default `access-token` file is still absent. The token location was not searched.

`supabase projects api-keys --remote=nbeslngnrsagarosuaab --output-format json` completed with exit 0. `--reveal` was not used. Production ref `zapccpipwxduzlnvjdmy` was not requested and was not present in the response. The response's own `target.project_ref` is `nbeslngnrsagarosuaab`. `target.project_name` is `tejas-preview-pr65`. `target.environment` is the string `production`, which is the CLI label for that project's primary database.

The inventory has four keys. Key values, prefixes, and hashes were not recorded.

| Entry | id or name | type | api_key format class | template role |
|---|---|---|---|---|
| 1 | id `anon`, name `anon` | legacy | jwt | none |
| 2 | id `service_role`, name `service_role` | legacy | jwt | none |
| 3 | name `default` | publishable | publishable | none |
| 4 | name `default` | secret | secret | `service_role` |

Each entry includes a hash. The public API schema does not define that hash's algorithm, so the hash was not used for a comparison. The non-reveal response still carried `api_key` material. A local redactor dropped it before anything was written down. That material is not in this document.

No selected server credential was available for comparison. The shell has no `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY`, and the worktree has no `.env` file. `vercel env pull` was not used.

Inventory success is not credential identity. The investigation did not compare the selected server credential. The Owner decision does not complete that comparison and does not reopen it. Do not print the key, its prefix, its hash, or its `api_key`. Do not use `--reveal`, a Vercel env pull, secret export, file writing, logging, or a URL check.

## Smallest design for a later Owner review

Do not treat this as authorization to install anything. The in-memory service-role comparison is not the release path. The completed key inventory is not the platform evidence listed below. Release identity remains `session_user = tejas_gate9_gateway`.

1. Leave both identity functions as fail-closed filters. Do not remove the `ref` comparison to make a call succeed.
2. Keep `EXECUTE` off any role a browser or a copied Production session can use until a verifier exists.
3. A later verifier has to be one of these, chosen by the Owner:
   - Platform evidence that the session’s key was accepted by project `nbeslngnrsagarosuaab`, recorded without printing the key.
   - A legacy service-role JWT whose signature is checked with the project signing secret. That secret is not available to this investigation, and the currently selected credential is not a JWT.
4. Application `SUPABASE_URL` checks can stop the app from calling the wrong host. They do not stop a direct SQL session, so they cannot close Gate 12 by themselves.

## Local tests

`node --test scripts/preview-synthetic-cleanup-v4-contract.test.mjs` checks the Draft 004 source. It is not live Preview evidence. The disposable-database proof was not re-run. No Preview or Production SQL was executed.

PR #138 remains open and on merge hold.
