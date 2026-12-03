# Phase 4F — Backend backlog: completed, designed, pending

Branch `phase4/backend-hardening` (stacked on the Learn Staff cluster). No Production activation,
no migration executed, no paid service added.

## 1. Rate limiting & abuse protection — ALREADY IMPLEMENTED (verified) + one addition

- Staff surface: distributed limiter (`lib/registration/learn-staff-rate-limit.ts`, Redis-backed
  when configured, fail-closed on Vercel without it) — covered by RBAC-hardening tests.
- Student login already had a per-IP limit (10 attempts / 15 min) in `app/api/learn/login/route.ts`.
- **Added in this branch:** per-account failed-attempt throttle — 5 failed logins for the same
  account from the same client within 15 minutes returns 429. Only failures count (successful
  sign-ins are never throttled), the email is SHA-256-hashed into the in-memory bucket key and never
  stored/logged in clear. Helper `recordFailedAttempt()` in `lib/registration/http.ts` +
  `lib/registration/failed-login.test.ts` (4 tests).
- Honest limitation: buckets are per-instance memory (same as the existing login limiter); a
  distributed store for student login is the same Redis dependency the staff limiter already uses —
  wiring it is a small follow-up once the Owner confirms the Redis configuration in Production.

## 2. RLS & database-grant review — REVIEWED (static), no change needed

Reviewed `supabase/migrations/*` (registration, learning portal ×2, PAN, UTR registry/OCR,
multi-stream payment, metadata seed):
- RLS is **enabled** on every application table (registrations, students, payments, proofs,
  learn_*, `tejas_payment_utrs`, publication, staff, sessions).
- **No permissive public policies** were found: the pattern is RLS-on with access only via
  `service_role`, and every RPC (`tejas_learn_*`, `tejas_staff_*`) is `REVOKE`d from
  public/anon/authenticated and `GRANT EXECUTE … TO service_role` only.
- Private storage: payment proofs live in the private `tejas-payment-proofs` bucket (held storage
  migration), served only through the authorized server path.
- `supabase/held-migrations/` items (including PR #85's parked draft) were never applied.
- Verdict: posture is consistent and fail-closed. Any future migration must keep the same
  revoke-then-grant pattern; none is proposed here.

## 3. Payment proof handling & retention — DESIGNED (no activation)

Current: proof upload goes to the private bucket through the server; a file upload never verifies
payment (human verification mandatory; OCR advisory only). Proposed retention design for Owner
approval before any implementation: keep proofs until the cycle's reconciliation is signed off
(results + 90 days proposed), then delete or archive-encrypt; re-upload replaces the *pointer*,
never the audit trail (audit rows keep the original reference and timestamps). No deletion job is
authorized or built in this phase.

## 4. UTR uniqueness architecture — ALREADY IMPLEMENTED (verified)

- One UTR maps to exactly one entitlement row (unique constraint referenced as
  `tejas_learn_entitlements_one_reference`), so a ₹98 combined transfer cannot silently create two
  UTR-bearing entitlements — it surfaces as a `combined_amount` reconciliation case for the Owner.
- `tejas_payment_utrs` registry records every claimed UTR with a category; duplicate claims are
  rejected in the claim flow. RLS + service-role-only grants protect the registry (see §2).

## 5. Email provider integration — DESIGNED ONLY (no provider, no spend)

No email provider is configured; password reset is staff-issued and the UI never claims email
delivery. Design for later Owner approval: transactional provider with a verified sending domain
(needs D-31 SPF/DKIM/DMARC first), templates for reset-link and payment-verified notices, secrets
only in server env, delivery logged without tokens. No provider was signed up for; no cost incurred.

## 6. Rollback & disaster-recovery readiness — DOCUMENTED

- Code rollback: every change in this programme lives on open, unmerged PRs; reverting is a PR
  close, and Production `main` still points at the pre-programme baseline (eb7e7bb).
- Database: no migration was run in Phases 1–4, so no DB rollback is owed. Future migrations must
  ship with a written down-path and a pre-apply backup note (Supabase point-in-time/snapshot per
  plan capability — plan upgrade NOT authorized; Owner to confirm backup posture before any
  Production migration).
- Data incidents: reconciliation is read-only and repair flows are the existing audited staff
  workflows; there is no bulk-write tooling to roll back.

## 7. D-30 ₹98 Production scan — BLOCKED (documented, no workaround attempted)

Authorized, but not executable safely from this environment today:
- Local credentials: only the school-registration admin token exists locally; the Learn Supabase
  server credentials are **not** present outside Production, and the #107 reconciliation endpoint
  is not deployed to Production (cluster PR #120 is unmerged).
- Pulling Production secrets (e.g. `vercel env pull`) was deliberately **not** done: a service-role
  key cannot be independently guaranteed read-only, and minimum-fields discipline forbids
  downloading full exports.
- The scan script (GET-only PostgREST selects, minimum fields, aggregates only, logic mirroring
  `staff-reconciliation.ts`) is written and synthetic-tested with the suite. Once #120 is deployed
  (separate Owner authorization), the Owner/staff runs the same model in the staff console; or the
  Owner issues a read-only database credential and the script runs unchanged.
- **No automatic repair exists or is proposed.** When the scan runs, every flagged category
  (combined ₹98-type amounts, verified-without-UTR, duplicate UTR, expected-book-missing) is to be
  presented per-case for Owner approval before any correction through the audited workflows.
