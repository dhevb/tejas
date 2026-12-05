# PR #138 — Non-JWT server key investigation

The one-time Preview check returned HTTP 200, `ok=false`, `result=not-jwt`, `ref=null`, `role=null`. No secret was read for this report. No Supabase request was made. The cleanup draft remains held.

## Which name the application selects

`lib/registration/durable.ts` checks these names in order:

1. `SUPABASE_SERVICE_ROLE_KEY`
2. `SUPABASE_SECRET_KEY`

`serverKeyName()` and `serverKeyValue()` return the first name whose trimmed value meets the function's minimum length. The Preview check called `serverKeyValue()`. Its `not-jwt` result means that selected value was present and was not a three-part JWT. This report does not identify which of the two names won, because that would require reading the Preview environment.

There is no `@supabase/supabase-js` dependency. `package.json` and `package-lock.json` do not install a Supabase client. `lib/registration/database.ts` and `lib/portal/supabase-rest.ts` send the selected value themselves, on both the `apikey` header and `Authorization: Bearer`.

## What the format result means

Supabase's API keys documentation distinguishes:

| Documented type | Form | Privileges |
|---|---|---|
| Legacy `service_role` | long-lived JWT | elevated |
| Secret key | not a JWT | elevated, mapped to the `service_role` Postgres role |
| Legacy `anon` | long-lived JWT | low |
| Publishable key | not a JWT | low |

The live result rules out a legacy JWT `service_role` key for the selected value. It does not by itself prove the documented secret-key form. The application already has that distinction in `lib/registration/supabase-status.ts`: `keyFormat()` returns `jwt` for three segments, `secret` for the documented secret-key form, and `other` otherwise. That classifier was not run against the live value. The temporary diagnostic only tests the three-segment shape.

## Project identity

A legacy service-role JWT carries `ref` and `role` in its payload. A documented secret key does not. Supabase documents that these keys are accepted by the project that issued them when sent on the `apikey` header. Sending one on `Authorization: Bearer` is not the documented method, because it is not a JWT. The portal and registration clients currently send both headers for every selected key. The status helper sends `Authorization` only when the value has three segments.

No check in this investigation sent the key to Supabase. Acceptance by the Preview project was therefore not established. `SUPABASE_URL` remains a hostname, not proof that the key belongs to that project. The held cleanup function reads `request.jwt.claims`. That claim is documented for a legacy service-role JWT. It is not documented as a field inside the newer secret key, and this investigation did not observe it from Postgres.

## Existing status route

`GET /api/register/storage-status` is Owner-gated and can return `keyName` and `keyFormat` without the secret. It also calls `/auth/v1/health`, `/rest/v1/`, and `/auth/v1/admin/users`. That route was not called. A format-only read would not need those calls. A project-acceptance check would, and it was not performed.

## Removal patch, not applied

The temporary diagnostic is still deployed and still in this branch. Remove these when a separate change is approved:

- `app/api/learn/staff/preview-service-identity/route.ts`
- `lib/portal/preview-service-identity.ts`
- `lib/portal/preview-service-identity.test.ts`
- the `lib/portal/preview-service-identity.test.ts` entry in the `package.json` test script

Do not change `staff.ts`, authentication, rate limits, same-origin checks, or `vercel.json` as part of that removal.

## Decision

Keep `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql` uninstalled. The selected server credential is not a JWT, and no safe check has shown that it belongs to Preview project `nbeslngnrsagarosuaab`.
