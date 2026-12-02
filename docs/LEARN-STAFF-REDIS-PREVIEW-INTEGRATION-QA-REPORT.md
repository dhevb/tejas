# Learn Staff — Preview-Only Redis Integration & QA Report

**Date:** 2026-12-02  
**Authorization:** Owner approval dated 2 Dec 2026 (Preview-only S1 + R3)  
**Mode:** Preview integration + QA only  
**STOP boundary:** No merge to main, no Production deploy/alias/env changes, no SQL/migrations, no paid Upstash features  

---

## FINAL STATUS

**PREVIEW INTEGRATION COMPLETE — AWAITING OWNER REVIEW**

S1 durable revoke ledger and R3 shared Redis rate limiting are implemented on branch `security/learn-staff-rbac` at commit `c049a0b`, deployed to a Vercel **Preview** deployment with Preview-scoped Upstash REST secrets only. Unit/integration tests pass. Hosted Preview QA demonstrates shared rate-limit denies across distinct serverless instance IDs and post-logout session rejection. Production env, Production deploy, SQL, migrations, and `main` were not modified.

---

## Branch / commit / deployment

| Field | Value |
|-------|--------|
| Branch | `security/learn-staff-rbac` |
| Commit SHA | `c049a0b2fd413bb7e8f0f5bd627c354ffbaf01d9` |
| Commit subject | Wire Preview Redis for Learn staff S1 revoke ledger and R3 shared rate limits |
| Preview deployment URL | `https://tejas-mzlv0u9zc-dhe-projects.vercel.app` |
| Preview alias | `https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app` |
| Deployment ID | `dpl_4S9RXjPvBM4v55VcPzWnhykqcrkF` |
| Deployment target | **Preview** (`Ready`) |
| Vercel project | `dhe-projects/tejas` |

---

## Preview environment variables (names only — never values)

Added this phase (Secret, **Preview only**):

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Already present on Preview (unchanged values; names only):

- `TEJAS_ADMIN_TOKEN`
- `TEJAS_LEARN_STAFF_REVIEWER_LOGIN`
- (plus prior Preview Supabase / content-QA secrets)

**Production Redis check:** `vercel env ls production` filtered for `UPSTASH` / `REDIS` / `KV` → **empty** (no Production Redis vars created or modified).  
**No `NEXT_PUBLIC_` Redis variables.** Credentials are server-only (REST client in `lib/registration/learn-staff-redis.ts`).

Redis database (unchanged provisioned Free store):

| Field | Value |
|-------|--------|
| Name | `tejas-learn-security` |
| ID | `058e4016-9ea4-412d-9da8-f2062a2d77c1` |
| Region | AWS Mumbai `ap-south-1` |
| Plan | Free Tier; Cost **$0.00** |
| Endpoint host (non-secret) | `known-drake-233702.upstash.io` |

---

## S1 — Session revocation (implementation)

**Files:** `learn-staff-redis.ts`, `learn-staff-revoke-ledger.ts`, `learn-staff-logout.ts`, `learn-staff-auth.ts`, logout/session routes.

| Behavior | Detail |
|----------|--------|
| Ledger key | `tejas:learn-staff:revoke:{subject}` |
| Write semantics | `SET NX` create, then `SET IFEQ` raise loop (max 8 attempts); never reports success on write failure |
| TTL | 9 hours (`LEARN_STAFF_REVOKE_TTL_SECONDS`) |
| Auth gate | `learnStaffRevokeStatus`: `revoked` / `down` → session denied; Redis configured but unread → **fail closed** |
| Logout | Prefer Postgres `bumpStaffSession`; on bump failure write ledger from cookie version; clear cookie; **no success if both bump and ledger fail** |
| Owner recovery | Unchanged (`POST /api/register/admin/session`); Learn logout uses signed cookie subject (not Redis-gated auth) so bump can still run |
| No in-memory revoke on Vercel | Ledger is Redis-only when configured; no process-local revoke fallback |

---

## R3 — Shared rate limiting (implementation)

**Files:** `learn-staff-rate-limit.ts` (+ mutate/session call sites).

| Behavior | Detail |
|----------|--------|
| Counter key | `tejas:learn-staff:rl:{bucket}` |
| Atomicy | Redis `INCR`; first hit sets `EXPIRE`; subsequent hits repair `TTL === -1` |
| Login limit | 8 / 15 minutes (per client key) |
| Mutation limits | 30/subject and 60/IP / 15 minutes |
| Redis errors | HTTP **503** fail closed |
| Vercel without Redis | HTTP **503** (R1 preserved) — **no in-memory fallback on Vercel** |
| Local/dev without Redis | Process-local memory allowed (single instance only) |

---

## Test results

### 1) Unit / integration (local)

| Suite | Result |
|-------|--------|
| `learn-staff-rbac.test.ts` + `learn-staff-rbac-hardening.test.ts` | **14/14 PASS** |
| Full `npm test` | **206/206 PASS**, 0 fail |

Hardening coverage includes: R1 Vercel-without-Redis 503; S1 ledger logout + post-recovery rejection; S1 Redis-down fail-closed + logout write failure not claimed success; R3 shared counters + Redis-error 503; Reviewer mutation 403; Owner recovery; audit redaction / DTO PII strip.

### 2–5) Hosted Preview S1 / R3 (evidence: `docs/_redis-s1-r3-preview-qa-result.json`)

Base: `https://tejas-mzlv0u9zc-dhe-projects.vercel.app`

| Test | Result | Notes |
|------|--------|-------|
| Preview session endpoint reachable | **PASS** | 405 on GET (route is POST/DELETE) |
| Owner recovery login | **PASS** | 200 + `tejas_staff` cookie |
| Owner overview after login | **PASS** | 200 |
| Owner logout | **PASS** | 200 via Postgres bump path |
| Old session rejected after logout (2 requests) | **PASS** | both **401**; distinct `x-vercel-id` values |
| R3 login rate-limit Redis path | **PASS** | parallel same-IP burst → **12× 429**, **0× 503** |
| R3 cross-instance shared counter | **PASS** | **12 distinct** `x-vercel-id` on same-IP burst; alias wave also **429** |
| Reviewer login (hosted this run) | **FAIL / rate-limited** | 429 on leftover IP window from prior bursts — see limitations |
| Live Redis REST atomics via process env | **BLOCKED** | Did not pull Preview secrets to disk; Console CLI used instead |

**Cross-instance claim:** **YES for R3** — concurrent Preview invocations with distinct `x-vercel-id` shared one Redis counter (all 429 after limit; no per-instance bypass).  
**S1 cross-instance:** post-logout **401** on two requests with distinct `x-vercel-id` (Postgres bump path on this run). Ledger path (bump unavailable) is covered by unit tests with memory Redis stand-in, not by forced hosted bump failure.

### 6) Redis atomics / failure modes

**Console CLI** against `tejas-learn-security` (isolated keys `tejas:learn-staff:qa:*`, EX 60):

| Primitive | Result |
|-----------|--------|
| `SET … NX EX 60` then second `NX` | **PASS** (`OK` then `nil`) |
| `SET … IFEQ` match | **PASS** (`OK`) |
| `SET … IFEQ` mismatch | **PASS** (`nil`) |
| `INCR` after seed | **PASS** (`1` then `2`) |
| `TTL` after INCR | **INCONCLUSIVE** (CLI returned `-2` immediately after INCR; EX was accepted on SET; prior provisioning report recorded positive TTL) |

**Failure-mode matrix:**

| Mode | Result | Where |
|------|--------|-------|
| Redis unavailable / read-write fail | Auth deny + logout does not claim success; rate limit **503** | Unit (memory Redis fail flags) |
| Invalid credentials | REST rejects | Unit pattern + invalid-token probe design in QA script (blocked without local token) |
| Vercel without Redis | **503** (R1) | Unit + prior hardening; old Preview URL without wired path returned 503 in first hosted attempt |
| No in-memory fallback on Vercel | Confirmed by code path + 503-not-allow behavior | Unit + hosted |

### 7) No in-memory fallback under Redis failure

**PASS** (unit): configured Redis that throws → rate limit 503 / auth fail-closed; logout write failure → 503 body, not `ok: true`.

### 8–9) RBAC / Owner recovery / logout

| Check | Result |
|-------|--------|
| Reviewer read-only + mutation denial | **PASS** in unit matrix; hosted reviewer mutation wave **not re-run this pass** (login 429) — prior Preview RBAC hosted QA remains evidence |
| Owner recovery + logout | **PASS** hosted (login 200, logout 200, reuse 401) |
| Reviewer audit redaction / DTO PII | **PASS** unit |

### 10) Learn / e-book / publication regression

Unauthenticated `curl` to Preview `/`, `/learn`, `/learn/ebook` returned **302** (deployment protection / redirect). Staff overview without cookie via `vercel curl` in prior steps behaved as auth-gated. No SQL/publication mutations performed. Publication Owner paths remain covered by unit hardening tests.

---

## Production / SQL / main untouched

| Constraint | Confirmed |
|------------|-----------|
| No Production env create/modify for Redis | **Yes** (prod Redis name filter empty) |
| No Production deployment / alias promote | **Yes** (target Preview only) |
| No SQL / schema / migrations / DB writes for this work | **Yes** |
| No merge to `main` | **Yes** (branch ahead on `security/learn-staff-rbac` only) |
| No paid Upstash / card / backups activation | **Yes** (Free, Cost $0.00; Backups left off) |
| No credentials in repo / report values | **Yes** |

---

## Limitations / unresolved risks / follow-up

1. **Hosted reviewer mutation re-check** blocked this pass by login **429** after R3 bursts; rely on unit + prior hosted RBAC QA until rate-limit windows expire or a dedicated client IP is used.  
2. **S1 ledger path on Preview** (Postgres bump unavailable → Redis revoke) exercised in **unit tests**, not by inducing a live DB bump outage on Preview.  
3. **TTL `-2`** observed once in Console CLI immediately after INCR on a QA key — treat as inconclusive for that single probe; EX on SET and hosted R3 windowing remain the primary expiry evidence (plus prior provisioning TTL PASS).  
4. **Free-tier risks** (no uptime SLA, command quota, possible idle archival) unchanged from provisioning report — app fail-closed posture mitigates outage/quota at the HTTP layer.  
5. **Local Preview secret pull to disk** was avoided; live REST probes from the agent host remain blocked without a safer Owner-approved credential path.  
6. QA helper scripts under `scripts/_preview_redis_s1_r3_qa.mjs` are local/uncommitted tooling — not required for runtime.

---

## Owner Review — STOP

**STOP for Owner Review.**

Do **not** (without separate explicit Owner authorization):

- merge to `main`
- promote/alias Preview → Production
- modify Production environment variables
- deploy to Production
- run SQL / migrations
- enable paid Upstash features / backups / billing changes
