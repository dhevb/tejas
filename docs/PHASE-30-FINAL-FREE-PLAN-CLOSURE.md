# TEJAS — Phase 30: Final Free-Plan Resolution & Closure

**Status: BLOCKED (secure fail-closed state preserved; no workaround applied)**
**Scope: Preview only. Production untouched. Free plan only.**

This document consolidates the end state of the Learn staff-authentication and
student password-reset work (Phases 13–30). It separates what is live-verified
from what is code-complete, and records the exact external requirements that
remain. No claim below is marked verified unless it was actually exercised
against the live Preview environment.

---

## 1. Fully complete and live-verified

| Item | Evidence |
|---|---|
| Preview staff "Sign in again" loop (Phase 27 fix) | Live on Preview deployment: Owner sign-in → `POST /api/register/admin/session` 200 → `GET /api/learn/staff/overview` 200 → page reload → session persists (overview 200, dashboard rendered, no sign-in gate) → sign-out 200 → overview 401. Re-confirmed in Phase 28 and again in Phase 30 (sign-in 200, overview 200, logout 200). |
| Preview Supabase wiring | Vercel Preview (unscoped) `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` point at Preview project `nbeslngnrsagarosuaab` (host verified before write; secret never printed). Production values were not copied. A different branch's branch-scoped pair was left untouched. |
| Student account baseline on Preview (remote store) | Synthetic student created through the application's own `POST /api/learn/register` (200); initial login 200; wrong password 401; logout → protected probe 401; session probe distinguishes valid session (non-401) from invalid (401). Password stored as app-side scrypt hash + salt (hash 64 chars, salt 32 chars; no plaintext). Synthetic account fully deleted afterwards. |
| Redemption fail-closed behaviour | `POST /api/learn/password-reset` with a fabricated token returns **503** ("temporarily unavailable") while the RPC is absent — the deployed code refuses redemption rather than falling back to the legacy read-check-write path. |
| Owner-only mutation authorization (negative path) | Unauthenticated `POST /api/learn/staff/password-reset` → **401** (live). |
| Staff mutation rate limiter fail-closed behaviour | With no Redis configured on Vercel, an authorized Owner issuance attempt → **503** and reviewer login → **503** (live, reproduced in Phase 28 and fresh in Phase 30). Read paths and Owner sign-in/logout are unaffected. This is the designed R1 behaviour in `lib/registration/learn-staff-rate-limit.ts` — not a defect. |
| Existing authentication regression | `npm test` 266/266; live student + staff auth flows above. |

## 2. Complete in code but not live-verified

| Item | State |
|---|---|
| Atomic redemption RPC | Held draft `supabase/held-migrations/20261203000300_tejas_learn_redeem_password_reset_DRAFT.sql` fully reviewed: `SECURITY DEFINER`, `search_path = pg_catalog`, per-token advisory lock, supersede/expiry/single-use checks, `session_version` increment, `revoke … from public, anon, authenticated`, `grant execute … to service_role`, rollback = `drop function`. Applied to **real PostgreSQL (PGlite) in Phase 13: 18/18 PASS** (valid/invalid/expired/used/superseded, concurrent ×2/×5 exactly-one, rollback atomicity, privilege matrix, idempotent re-apply). **Not applied to Preview Supabase; not live-verified there.** |
| 30-minute expiry, single-use, concurrent redemption, new-password login, old-session invalidation | Implemented (`RESET_TOKEN_TTL_MINUTES = 30`; hash-only token storage in the append-only audit trail; redemption bumps `session_version`, enforced by `lib/portal/current.ts`). Verified in unit tests (266/266, incl. `lib/portal/staff-password-reset.test.ts`) and by the Phase 13 Postgres harness. **Not live-verified in Preview** because both prerequisites below are missing. |
| Issuance rules (reason ≥ 10 chars, Owner-only role check, identity-verification instruction, one-time link display) | Implemented server-side (`lib/portal/store.ts`, `app/api/learn/staff/password-reset/route.ts`, staff console UI). The 400-level validations sit **behind** the rate-limiter gate, so they could not be reached live while the limiter returns 503. |
| RPC permissions | Code-only (draft lines quoted above). No live grant inspection was possible. |

## 3. Blocked — exact external requirements

### 3.1 Password-reset migration channel (blocks live redemption)

The RPC does not exist in Preview (re-probed in Phase 30 via the project
OpenAPI document: absent). No authorized channel exists from this environment
to apply DDL to `nbeslngnrsagarosuaab`:

- Supabase CLI: no authenticated session (`AccessTokenRequiredError`; only telemetry stored).
- No Supabase MCP/integration is available in this environment (catalog search: none).
- Dashboard: no signed-in session (sign-in wall). Owner credentials must not be requested or used.
- `pg-meta` `/pg/query`: 404. Management API with the service-role key: 401.
- No Preview database URL / password is held anywhere locally (checked `.env*` names, Vercel Preview env names, agent stores).
- The service-role key was **not** misused as a database password or Management API token (explicitly prohibited).

The held migration therefore remains **unapplied**, and live redemption
verification remains **BLOCKED**. The same conclusion was independently
recorded for this project on 2026-11-29
(`TEJAS-INDIVIDUAL-PAN-PREVIEW-VERIFICATION-REPORT.md`).

### 3.2 Preview staff-mutation rate limiting (blocks live issuance)

Preview has no Redis. On Vercel without Redis the mutation limiter fails
closed (503) by design; an in-memory fallback is deliberately not offered.
Consequences on Preview only: staff mutations (including reset issuance) and
reviewer login return 503. Owner sign-in, reads, and logout work (DB
session-version authority). Production is unaffected (its Redis is configured).

## 4. Free and secure Preview rate-limiting — solution search result

**Result: no genuinely free, secure solution is available without Owner
intervention.** Options evaluated against the rules (genuinely free, no
payment method, distributed/atomic, fail-closed, no Production sharing, no
memory fallback, deployable and verifiable from here):

| Option | Verdict | Reason |
|---|---|---|
| Second free Upstash database | **Not available** | Upstash API (Phase 29, fresh): *"You cannot have more than 1 database(s). You can add a payment method to create more in pay as you go plan."* The single free slot is the Production database. Nothing was created. |
| Share the Production Upstash database with Preview | **Prohibited / unsafe** | Absolute constraint. Also technically unsafe: the code uses a fixed key prefix (`tejas:learn-staff:`), so revoke-ledger entries would collide across environments — the exact cross-environment session risk identified in Phase 25. |
| New external free Redis provider | **Not available** | No account or authenticated session exists for any other provider; sign-up (identity, email, possible card gates) is Owner intervention, and "free, no card" terms cannot be verified from here. Project dependencies confirm Upstash is the only Redis client (`@upstash/redis` in `package.json`); any other provider also means new code + credentials. |
| Vercel-native (KV / Firewall rate limiting) | **Not available** | Vercel KV is an Upstash-backed Marketplace product (same account constraint; no free tier usable here); Firewall rate limiting is a paid-plan capability. No such integration or dependency exists in the project. |
| Supabase/Postgres-backed rate limiter (atomic counter RPC) | **Sound design, not deployable** | An atomic `UPDATE … RETURNING` counter RPC would meet the atomicity/fail-closed requirements, but deploying it requires DDL on Preview Supabase — blocked by §3.1. Approximating counters with REST reads/writes on existing tables is non-atomic and fails the concurrency requirement, so it was not attempted. |
| In-memory fallback on Vercel | **Prohibited** | Explicitly disallowed (per-instance, ineffective and insecure on serverless); also contradicts the code's designed R1 rule. |

Per the Phase 30 implementation rule, **no code change was made**: no solution
met every condition, so the secure fail-closed behaviour is left intact.

## 5. Exact next actions requiring Owner intervention

Only two external actions unblock the remaining work. Neither involves
sharing secrets in chat:

1. **Apply the held migration once, Preview only** — Supabase Dashboard →
   project `nbeslngnrsagarosuaab` → SQL Editor → run
   `supabase/held-migrations/20261203000300_tejas_learn_redeem_password_reset_DRAFT.sql`
   (creates one function; changes no existing rows; rollback is
   `drop function`). *Alternative:* add a Preview-only
   `PREVIEW_SUPABASE_DB_URL` (ref `nbeslngnrsagarosuaab` only) to the local
   `.env.preview`, after which the migration and full E2E can be run
   autonomously.
2. **Give Preview its own Redis** — this requires adding a payment method on
   Upstash (pay-as-you-go), because the Free plan allows exactly one database
   and it is Production's. That is a billing decision only the Owner can make.
   Until then, Preview staff mutations correctly remain 503; Production is
   unaffected.

After either action, the remaining verification (issuance → hash/expiry
proof → redemption → single-use → expiry → concurrency → old-session
invalidation → cleanup) can be completed autonomously in one session; the
Phase 28 harness (localhost bridge, DB verify, cleanup scripts) is ready.

## 6. Production safety confirmation

- `origin/main` unchanged: `21257f256d7c1ee35de46839dd17812329ae3c09` (local = remote; no pushes, no merges in these phases).
- PR #105 state **MERGED** (2026-12-03T17:47:28Z; merge commit = current `main`). This closure is delivered as a separate docs-only PR for Owner review; not merged.
- Production site `https://tejas.dhe.org.in` returns 200; `vercel.json` gate `git.deploymentEnabled.main = false` intact.
- No Production deployment, promotion, env change, SQL, migration, Redis change, or account/session/password mutation was performed in Phases 27–30. All API probes targeted only Preview project `nbeslngnrsagarosuaab` and the Preview deployment. Production Supabase/Redis were never written to; the one Upstash create attempt targeted a new Preview database and was rejected by the API (nothing created; Production DB verified still the only database).
- No paid resource, add-on, or plan change was created or requested. No security check was weakened or bypassed; no credential was printed in any report or log.

## 7. Final test and deployment evidence

| Check | Result |
|---|---|
| Working branch / commit | `main` @ `21257f256d7c1ee35de46839dd17812329ae3c09` (= `origin/main`); no uncommitted tracked changes |
| PR #105 | MERGED (merge commit above) |
| Tests | `npm test` — **266/266 PASS** (includes `staff-password-reset.test.ts`, RBAC/hardening suites) |
| TypeScript | `npx tsc --noEmit` — clean |
| ESLint | PASS (one pre-existing `@next/next/no-img-element` warning in `TejasEmblem.tsx`) |
| Production build | `npm run build` — PASS |
| Preview deployment | `dpl_EKmgdrA3iFfxZqwf6ts7XXPPWrci`, commit `30677f62670034e7d09a517344fc42cd0f0a04a5`, branch `feature/student-credential-support`, **READY**, alias `https://tejas-git-feature-student-credential-support-dhe-projects.vercel.app`. Tree is identical to merged `main` except the PR #132 docs file, so deployed code = merged code. No redeploy was needed in Phase 30 (no env or code change). |
| Migration RPC in Preview | **Absent** (OpenAPI re-probe, Phase 30) |
| Actual rate-limiter behaviour (live, Phase 30) | Owner sign-in 200 → overview 200 → issuance attempt **503**; reviewer login attempt **503**; logout 200. Fail-closed intact. |
| Issuance / redemption behaviour (live) | Issuance blocked at 503 (limiter) before any row is written; redemption returns 503 while RPC absent (Phase 28, fabricated token). Unauthenticated issuance 401. No reset token was ever issued on Preview. |
| Synthetic data | Phase 28: one synthetic student created via the app, used for baseline auth checks, then deleted with all its rows (students count restored to 27, audit rows for it 0). Phase 30: **no** synthetic data created (limiter probe used a null UUID; nothing written). Nothing remains to clean. |
