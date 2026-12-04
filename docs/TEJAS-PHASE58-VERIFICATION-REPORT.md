# TEJAS Phase 58 — Disposable PostgreSQL Verification and Legacy Guard Alignment

Date: 4 December 2026  
Decision: **NOT READY — disposable PostgreSQL integration evidence is unavailable.**

> Historical Phase 58 record. Phase 65 supersedes its proposed ₹98 retain
> path with a permanent move-only correction policy. The results below remain
> a record of what Phase 58 did and did not verify; they are not current
> authorization for retain mode.

## Baseline and isolation

- Required worktree: `C:\Users\Admin\Desktop\tejas\p53-stream-safety`
- Verified starting branch: `phase56-stream-correction-blockers`
- Verified starting SHA: `a23c06b1b22331c7ef45d8a2a3d608527273abef`
- Verified parents: `8a22343e8d140e7b0c28d54c63ef427cd6949c14` then `b5a8988ded246de78b974e0064cd1b9d7e64af96`
- Held draft SHA-256: `E369125A8DE28A1E86EA5F9943B6445E2072A4C63360F207F402BBAA78496804`
- Phase 58 branch: `phase58-stream-correction-pg-verify`
- The Phase 56 branch still points to the required starting SHA.

## Disposable PostgreSQL availability

No already-available disposable PostgreSQL environment was found:

- `psql`: unavailable
- PostgreSQL Windows service/process: unavailable
- PostgreSQL installation under the standard Program Files path: unavailable
- Docker/Docker Desktop: unavailable
- Podman: unavailable
- Supabase CLI: unavailable
- WSL executable exists, but no installed distribution was listed

No software or infrastructure was installed. No Production or shared Preview database was contacted. No database, container, fixture, or temporary credential was created, so database cleanup was not required; the post-check still found no PostgreSQL process or service.

PostgreSQL version: **not available**  
Live PostgreSQL result: **0 passed, 0 failed, 14 skipped (environment blocker)**

The unit tests below are not represented as substitutes for live PostgreSQL evidence.

## Owner brief PostgreSQL matrix

| # | Required live check | Result |
|---|---|---|
| 1 | Clean disposable DB, version capture, baseline and draft apply | SKIP — no PostgreSQL runtime |
| 2 | Durable baseline schema prerequisites | SKIP — no PostgreSQL runtime |
| 3 | Held Phase 56 draft applies transactionally | SKIP — no PostgreSQL runtime |
| 4 | Function owner, `SECURITY DEFINER`, and safe `search_path` | SKIP — no PostgreSQL runtime |
| 5 | `PUBLIC` EXECUTE denied | SKIP — no PostgreSQL runtime |
| 6 | `anon` and `authenticated` direct execution denied | SKIP — no PostgreSQL runtime |
| 7 | `service_role` / Owner app contract succeeds where authorized | SKIP — no PostgreSQL runtime |
| 8 | Reviewer app contract remains denied | SKIP — no PostgreSQL runtime |
| 9 | Legacy correction allows only active `unpaid`; all other states fail closed | SKIP — no PostgreSQL runtime |
| 10 | Capacity boundaries: sub-₹49, ₹49, ₹98, and ambiguous values | SKIP — no PostgreSQL runtime |
| 11 | Move mode preserves history and reallocates only the selected source | SKIP — no PostgreSQL runtime |
| 12 | Retain mode requires proved two-unit capacity | SKIP — no PostgreSQL runtime |
| 13 | Concurrent requests serialize and rollback leaves no partial mutation | SKIP — no PostgreSQL runtime |
| 14 | Audit/provenance is complete and `tejas_learn_entitlements_fee_49` remains enforced | SKIP — no PostgreSQL runtime |

## Legacy app-layer alignment

`correctRegistration` now treats an active entitlement as safe only when its status is exactly `unpaid`. `reported`, `rejected`, `verified`, unknown future states, and malformed/ambiguous states fail closed before mutation. Superseded history is excluded, matching the held database guard.

The remote precheck now asks for any active row whose status is neither `superseded` nor `unpaid`. File persistence performs the same check inside its mutation lock. The held SQL remains unchanged and is still authoritative for direct RPC calls.

Added coverage explicitly checks `reported`, `rejected`, `pending`, `verified`, `refunded`, and `inconsistent`, plus the allowed `unpaid` case and the remote query contract.

## ₹98 Production policy

`docs/TEJAS-PHASE58-98-PRODUCTION-BACKFILL-POLICY.md` records the future Owner-reviewed fields, deterministic eligibility rules, mandatory ambiguity exclusions, duplicate-allocation controls, and separate authorization gate. It does not scan or change Production.

Production remains move-only for unbackfilled legacy rows because a `NULL` capacity falls back to the durable ₹49 entitlement amount. Retain mode requires separately proved and approved ₹98 capacity.

## Local validation

- Targeted unit/route set: 47 passed, 0 failed
- Full test command: 305 passed, 0 failed, 0 skipped
- TypeScript (`tsc --noEmit`): pass
- Lint: pass with two pre-existing `<img>` optimization warnings and a workspace-root warning
- `git diff --check`: pass

## Scope and remaining blocker

No push, PR, merge, deployment, Production/shared Preview access, real student data, Vercel, Redis, environment secret, billing action, password reset, Vinayak flow, or `staff.ts` change occurred.

The code and policy work is locally validated, but the required disposable PostgreSQL integration ceremony did not run. ACL behavior, role execution, transactional apply/rollback, concurrent row-lock behavior, audit persistence, and live constraints therefore remain unverified integration blockers.

NOT READY — INTEGRATION OR SECURITY GAPS REMAIN
