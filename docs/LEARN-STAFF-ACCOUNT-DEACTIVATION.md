# Learn Staff Account Deactivation (Owner-only)

Supported way to deactivate a Learn staff (Reviewer) account, added after the G4-B
reconciliation found no in-app deactivation path. **Implementation only** — adding this
capability does not deactivate any account by itself. Executing a deactivation against
Production requires a separate Owner approval (Phase B).

## Endpoint

`POST /api/learn/staff/accounts/deactivate` with JSON body `{ "id": "<staff-account-uuid>" }`

| Caller | Result |
| --- | --- |
| Owner (recovery session) | `200 { ok: true, id, active: false, changed }` |
| Reviewer session | `403` (denied by the shared mutation gate before any directory access) |
| Unauthenticated | `401` |
| Cross-origin | `403` |
| Missing/malformed `id` | `400` · Unknown `id` | `404` · Directory unavailable | `503` (fail-closed) |

Protection stack is the existing one: same-origin check → `requireLearnStaffRequest("owner")`
→ shared mutation rate limit (30/subject, 60/IP per 15 min → `429`).

## Semantics

- **Narrow write:** `setStaffAccountActive(id, active)` in
  `lib/registration/staff-directory.ts` issues one PATCH filtered by `id=eq.<uuid>` whose
  body contains only `{ active }`. Email, `role_name`, password hash/salt, and every other
  account are never read for update or written.
- **Idempotent:** an account already inactive returns `200` with `changed: false`; no write
  and no duplicate audit event are produced.
- **Audit:** an actual change writes a `deactivate-staff` event to `tejas_learn_audit`
  (actor = Owner label, `after_state: { id, active: false }`), following the existing
  `create-staff` convention.
- **Audit reliability:** the audit write is status-checked, and a failed audit is never
  reported as success. If the audit cannot be recorded after a change, the route undoes
  its own just-applied change within the same request (compensating rollback) and returns
  `503 { ok: false, auditRecorded: false, deactivated: false }` — the account is left
  unchanged and the Owner can simply retry. If the rollback itself cannot complete, the
  route returns `503` with `deactivated: true, partialFailure: true`, explicitly flagging
  that manual reconciliation is required; it never returns `200` in that state.
- **Atomicity note:** the mutation and the audit insert are two REST calls, so the
  compensation above is saga-style consistency, not a database transaction. A truly
  atomic variant (single Postgres RPC performing the `UPDATE` and audit `INSERT` in one
  transaction, or a trigger-written audit) would require a SQL migration and is **not**
  implemented here — it needs separate Owner approval. The current design was chosen
  because it needs no schema change and its only unrecoverable state is explicitly
  reported rather than hidden.
- **Ambiguous network outcome:** if the `active` PATCH is applied server-side but its
  response is lost (e.g. a network timeout), the directory call reports failure and the
  route returns `503` — never success. The account may already be inactive in that
  case, without an audit event; this is the one residual gap of the two-call design.
  Retrying is always safe: the retry observes the target state and confirms it
  idempotently (`200, changed: false`) without a second write. If an audit trail for
  such an account is required, reconcile it deliberately rather than assuming the
  first call failed. The atomic-RPC variant above eliminates this ambiguity.
- **Effect:** the existing read paths already enforce the flag — `authenticateStaff`
  rejects inactive accounts (login fails) and `activeStaffAccount` returns null, so any
  session issued before deactivation stops resolving on its next request.
- **Deactivation only:** the route hard-codes `active: false`. It cannot reactivate,
  delete, or edit an account; reactivation would be a separate, deliberate change.
- **Response hygiene:** responses contain only `ok`, `id`, `active`, `changed`, or an
  error message — never password or secret material.

## Tests

`lib/registration/learn-staff-deactivation.test.ts` (12 tests): Owner 200 + field integrity +
single-column PATCH + audit; Reviewer 403; unauthenticated 401 / cross-origin 403;
idempotent repeat; login and pre-existing session rejected after deactivation;
missing/malformed/unknown ID; directory failure fail-closed 503; mutation rate-limit 429;
audit write failure → rollback + 503 (never success); clean recovery on retry after a
transient audit failure; ambiguous PATCH outcome (applied, response lost) → 503, retry
idempotent; audit failure + failed rollback → explicit partial-failure 503.

## Phase B (not part of implementation)

To deactivate the dedicated Production test account
(`reviewer-smoke-test@tejas.dhe.org.in`): Owner logs in via the recovery path, calls this
endpoint once with that account's ID, and verifies `active: false` from the response plus a
rejected test login. No SQL, dashboard edit, or workaround is needed once this ships.
