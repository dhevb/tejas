# PR #138 — Preview identity check closed

The temporary Owner-only Preview diagnostic was removed after one call. No secret is recorded here. The cleanup draft was not installed.

- The one-time Preview check returned `not-jwt`.
- The selected credential was not a JWT. Its exact environment variable name was not established. The selector checks `SUPABASE_SERVICE_ROLE_KEY` first and `SUPABASE_SECRET_KEY` second.
- The credential's ownership of Preview project `nbeslngnrsagarosuaab` remains unverified.
- The held cleanup SQL reads `request.jwt.claims`.
- Compatibility between the configured non-JWT credential and that cleanup function remains unproven.
- `supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql` must remain held.

Removed from this branch:

- `app/api/learn/staff/preview-service-identity/route.ts`
- `lib/portal/preview-service-identity.ts`
- `lib/portal/preview-service-identity.test.ts`
- that test's entry in the `package.json` test script
