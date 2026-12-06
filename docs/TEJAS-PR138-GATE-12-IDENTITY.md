# PR #138 — Gate 12 identity investigation

Status: **BLOCKED**. Local source inspection only. No secret was read. No SQL was sent to Preview or Production. Draft 003 and Draft 004 were not installed.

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

No independently verifiable Preview identity already exists.

Gate 12 remains **BLOCKED**.

The missing prerequisite is a project-bound verifier for `nbeslngnrsagarosuaab` that rejects `set_config('request.jwt.claims', ...)` and works with the selected non-JWT server credential. Environment labels, caller-supplied claims, and the local disposable database do not meet it.

## Smallest design for a later Owner review

Do not treat this as authorization to install anything.

1. Leave both identity functions as fail-closed filters. Do not remove the `ref` comparison to make a call succeed.
2. Keep `EXECUTE` off any role a browser or a copied Production session can use until a verifier exists.
3. A later verifier has to be one of these, chosen by the Owner:
   - Platform evidence that the session’s key was accepted by project `nbeslngnrsagarosuaab`, recorded without printing the key.
   - A legacy service-role JWT whose signature is checked with the project signing secret. That secret is not available to this investigation, and the currently selected credential is not a JWT.
4. Application `SUPABASE_URL` checks can stop the app from calling the wrong host. They do not stop a direct SQL session, so they cannot close Gate 12 by themselves.

## Local tests

`node --test scripts/preview-synthetic-cleanup-v4-contract.test.mjs` checks the Draft 004 source. It is not live Preview evidence. The disposable-database proof was not re-run. No Preview or Production SQL was executed.

PR #138 remains open and on merge hold.
