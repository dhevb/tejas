# Learn Staff — Preview-Only Redis Integration & QA Report

**Date:** 2026-12-02  
**Authorization:** Owner approval dated 2 Dec 2026 (Preview-only S1 + R3); Owner Review follow-up for unresolved QA checks  
**Mode:** Preview integration + QA only  
**STOP boundary:** No merge to main, no Production deploy/alias/env changes, no SQL/migrations, no paid Upstash features  

---

## FINAL STATUS

**FOLLOW-UP RE-QA COMPLETE — AWAITING OWNER REVIEW**

All five Owner follow-up checks on branch `security/learn-staff-rbac` are **PASS** with hosted evidence. Project Preview Redis secrets were not modified by the fail-closed probe (one-off deployment `-e` overrides only). Production env, Production deploy, SQL, migrations, paid Upstash, backups, and `main` were not modified.

This report keeps **two distinct QA runs**:

1. **Initial Preview Redis integration QA** (historical) — Postgres-bump logout path, R3 shared 429 wave; Reviewer login hit 429; one CLI TTL probe was inconclusive.  
2. **Owner follow-up re-QA** (authoritative for previously unresolved items) — hosted S1 ledger path, positive TTL then expiry, Reviewer 200/403×4, invalid-cred fail-closed 503.

---

## Branch / commit / deployment

| Field | Value |
|-------|--------|
| Branch | `security/learn-staff-rbac` |
| Primary Redis wiring commit | `c049a0b2fd413bb7e8f0f5bd627c354ffbaf01d9` |
| Follow-up QA gate commit | `6cbb5b8143c65d638dd346af03a5c0ef98cbc911` (Preview-only bump-fail header gate) |
| **Healthy Preview (Redis wired, authoritative)** | **`https://tejas-fm5vw4cy5-dhe-projects.vercel.app`** at commit **`6cbb5b8`** (`Ready`, target **preview**) |
| Initial Redis Preview (historical) | `https://tejas-mzlv0u9zc-dhe-projects.vercel.app` / `dpl_4S9RXjPvBM4v55VcPzWnhykqcrkF` |
| One-off fail-closed deploy (isolated; invalid Redis via `vercel -e` only) | `https://tejas-8bie49hi8-dhe-projects.vercel.app` / `dpl_3Bm7WkxvPysfJDDftHqR8Y4fRVHn` |
| Preview alias | `https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app` |
| Vercel project | `dhe-projects/tejas` |

**Isolation note:** The one-off invalid-credential deployment used runtime `-e UPSTASH_REDIS_REST_URL=…` / `-e UPSTASH_REDIS_REST_TOKEN=…` for that deployment only. It did **not** run `vercel env rm` / `vercel env add`, and did **not** modify the project's stored Preview secrets. Healthy Preview `tejas-fm5vw4cy5` remains the Redis-wired reference.

---

## Preview environment variables (names only — never values)

Preview-only secrets (project store unchanged by fail-closed one-off):

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN` (Preview-only; gates `x-tejas-qa-bump-fail`)

Already present on Preview (names only): `TEJAS_ADMIN_TOKEN`, `TEJAS_LEARN_STAFF_REVIEWER_LOGIN`, prior Preview Supabase / content-QA secrets.

**Production Redis check:** no `UPSTASH` / `REDIS` / `KV` Production vars created or modified.  
**No `NEXT_PUBLIC_` Redis variables.**

Redis database:

| Field | Value |
|-------|--------|
| Name | `tejas-learn-security` |
| ID | `058e4016-9ea4-412d-9da8-f2062a2d77c1` |
| Region | AWS Mumbai `ap-south-1` |
| Plan | Free Tier; Cost **$0.00** |
| Endpoint host (non-secret) | `known-drake-233702.upstash.io` |

---

## A) Initial Preview Redis integration QA (historical)

Evidence artifact: `docs/_redis-s1-r3-preview-qa-result.json`  
Base: `https://tejas-mzlv0u9zc-dhe-projects.vercel.app`  
Commit context: `c049a0b` wiring + report `6cba3b8`

### A.1 Unit / integration (local)

| Suite | Result |
|-------|--------|
| `learn-staff-rbac.test.ts` + `learn-staff-rbac-hardening.test.ts` | **14/14 PASS** at initial report (later **15/15** after bump-fail gate) |
| Full `npm test` | **206/206 PASS**, 0 fail |

Hardening coverage includes: R1 Vercel-without-Redis 503; S1 ledger logout (unit) + post-recovery rejection; S1 Redis-down fail-closed; R3 shared counters + Redis-error 503; Reviewer mutation 403; Owner recovery; audit redaction / DTO PII strip.

### A.2 Hosted S1 / R3 (initial run)

| Test | Result | Notes |
|------|--------|-------|
| Preview session endpoint reachable | **PASS** | 405 on GET (route is POST/DELETE) |
| Owner recovery login | **PASS** | 200 + `tejas_staff` cookie |
| Owner overview after login | **PASS** | 200 |
| Owner logout | **PASS** | 200 via **Postgres bump** path (not ledger) |
| Old session rejected after logout (2 requests) | **PASS** | both **401**; distinct `x-vercel-id` values |
| R3 login rate-limit Redis path | **PASS** | parallel same-IP burst → **12× 429**, **0× 503** |
| R3 cross-instance shared counter | **PASS** | **12 distinct** `x-vercel-id` on same-IP burst |
| Reviewer login (hosted this run) | **FAIL / rate-limited** | **429** on leftover IP window from prior bursts — **superseded by follow-up §B.3** |
| Live Redis REST atomics via process env | **BLOCKED** | Did not pull Preview secrets to disk; Console CLI used instead |

**Cross-instance claim (initial):** **YES for R3** — concurrent Preview invocations with distinct `x-vercel-id` shared one Redis counter.  
**S1 (initial):** post-logout **401** on two instances via **Postgres bump** path. Hosted ledger path (bump unavailable) was **not** proven in this initial run — **superseded by follow-up §B.1**.

### A.3 Redis atomics / CLI (initial)

Console CLI against `tejas-learn-security` (isolated keys `tejas:learn-staff:qa:*`):

| Primitive | Result |
|-----------|--------|
| `SET … NX EX 60` then second `NX` | **PASS** (`OK` then `nil`) |
| `SET … IFEQ` match | **PASS** (`OK`) |
| `SET … IFEQ` mismatch | **PASS** (`nil`) |
| `INCR` after seed | **PASS** (`1` then `2`) |
| `TTL` after INCR (one probe) | **INCONCLUSIVE** — CLI returned **`-2`** immediately after INCR — **superseded by follow-up §B.2** (positive TTL then expiry) |

### A.4 Failure-mode matrix (initial)

| Mode | Result | Where |
|------|--------|-------|
| Redis unavailable / read-write fail | Auth deny + logout does not claim success; rate limit **503** | Unit |
| Invalid credentials | REST rejects / design noted | Unit + script design; **hosted one-off proven in follow-up §B.4** |
| Vercel without Redis | **503** (R1) | Unit + early Preview without Redis |
| No in-memory fallback on Vercel | Confirmed by code path + 503-not-allow | Unit + **hosted follow-up §B.4** |

### A.5 RBAC / Owner recovery (initial)

| Check | Result |
|-------|--------|
| Reviewer read-only + mutation denial | **PASS** unit; hosted Reviewer mutation wave **not completed** this pass (login **429**) — **superseded by follow-up §B.3** |
| Owner recovery + logout (Postgres bump) | **PASS** hosted |
| Reviewer audit redaction / DTO PII | **PASS** unit |

### A.6 Initial limitations (as recorded then; status now)

1. Hosted Reviewer mutation re-check blocked by login **429** → **resolved in §B.3**.  
2. S1 ledger path on Preview not induced live → **resolved in §B.1**.  
3. TTL `-2` immediately after INCR inconclusive → **resolved in §B.2**.  
4. Free-tier risks (no SLA) — unchanged residual note.  
5. Local Preview secret pull avoided — unchanged practice.

---

## B) Owner follow-up re-QA (authoritative for unresolved items)

Healthy base: **`https://tejas-fm5vw4cy5-dhe-projects.vercel.app`** @ commit **`6cbb5b8`**.  
Evidence: `docs/_redis-followup-qa-result.json`, `docs/_redis-failclosed-qa-result.json`, Upstash Console CLI.

### B.1 Hosted S1 Redis-ledger fallback — **PASS**

Controlled Preview-only simulation: `VERCEL_ENV=preview` + secret `TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN` + header `x-tejas-qa-bump-fail` forces logout to treat Postgres session bump as `"down"` and write Redis revoke ledger. Gate is false outside Preview / without matching secret.

Evidence (`docs/_redis-followup-qa-result.json`, `generatedAt` `2026-12-02T03:28:37.037Z`):

| Step | Result | Exact evidence |
|------|--------|----------------|
| Owner recovery login | **PASS** | status `200` |
| Overview before ledger logout | **PASS** | status `200` |
| Logout with bump-fail header | **PASS** | status `200`; body **`{"ok":true,"revokedVia":"ledger"}`** |
| Old session rejected on 2 instances | **PASS** | statuses **`[401, 401]`**; distinct `x-vercel-id`: `bom1::iad1::895mv-1796182142521-63ba39fa3152`, `bom1::iad1::zl58g-1796182147466-1b6fd35430b8` (`distinctIds: 2`) |
| Owner re-login after ledger | **PASS** | login `200`, overview `200`; then normal logout |

### B.2 R3 TTL (INCR → EXPIRE → TTL positive → expire) — **PASS**

Console CLI on `tejas-learn-security`, isolated key `tejas:learn-staff:qa:ttl:f1` (~08:57–08:58 IST, 2026-12-02).  
**Supersedes** initial inconclusive immediate `-2` (§A.3).

| Command | Result |
|---------|--------|
| `SET tejas:learn-staff:qa:ttl:f1 0` | `OK` |
| `INCR tejas:learn-staff:qa:ttl:f1` | **`1`** |
| `EXPIRE tejas:learn-staff:qa:ttl:f1 25` | **`1`** |
| `TTL tejas:learn-staff:qa:ttl:f1` (immediate) | **`4`** (positive — **PASS**; `-1`/`-2` not accepted as positive) |
| `TTL tejas:learn-staff:qa:ttl:f1` (after wait) | **`-2`** (key expired; expiry confirmation only) |

### B.3 Hosted Reviewer login + mutation denial — **PASS**

Fresh client IP `203.0.113.220` after rate-limit window.  
**Supersedes** initial Reviewer hosted **429** (§A.2 / §A.5).

Evidence in `docs/_redis-followup-qa-result.json`:

| Step | Result | Exact evidence |
|------|--------|----------------|
| Reviewer login | **PASS** | status **`200`**; role `reviewer`; identity `rbac.preview.reviewer.1796149634120@example.test` |
| Overview read-only | **PASS** | status **`200`** |
| Mutations denied | **PASS** | publication **`403`**, payment **`403`**, correction **`403`**, accounts **`403`** (**403×4**) |
| Cleanup | logout called | no lasting Reviewer session left by script |

### B.4 Invalid-credential / outage fail-closed — **PASS**

**Method:** isolated one-off deploy  
`vercel deploy --target=preview -e UPSTASH_REDIS_REST_URL=https://qa-outage.invalid.upstash.io -e UPSTASH_REDIS_REST_TOKEN=qa-invalid-token-fail-closed-probe-only --force`  
→ `https://tejas-8bie49hi8-dhe-projects.vercel.app` (`dpl_3Bm7WkxvPysfJDDftHqR8Y4fRVHn`).

**Project Preview secrets were not modified** (no env rm/add). Healthy Redis Preview `tejas-fm5vw4cy5` left intact.

Evidence (`docs/_redis-failclosed-qa-result.json`, `generatedAt` `2026-12-02T03:37:53.745Z`):

| Probe | Result | Exact evidence |
|-------|--------|----------------|
| Reviewer login | **PASS fail-closed** | status **`503`**; body `{"ok":false,"error":"Rate limiting is unavailable for this deployment."}`; `x-vercel-id` `bom1::iad1::2jgxt-1796182679188-301100fb7748` |
| Bogus login | **PASS fail-closed** | status **`503`**; same error; `x-vercel-id` `bom1::iad1::d79kw-1796182684377-c798ffa931ac` |
| Unauth mutation | **PASS (not success)** | status **`401`** (not 200) |
| In-memory fallback | **NONE** | `noInMemorySuccess: true` — **no in-memory 200** under invalid Redis |

### B.5 Isolation / Production untouched — **PASS**

- TTL key: `tejas:learn-staff:qa:ttl:f1` only  
- Fail-closed used synthetic invalid URL/token via deployment `-e` only  
- No Production env/deploy/SQL/migration/paid plan/backup activation  
- Existing Owner Production accounts and real Production sessions untouched  

---

## S1 / R3 implementation summary (unchanged)

**S1:** ledger `tejas:learn-staff:revoke:{subject}` via `SET NX` / `SET IFEQ`, TTL 9h; logout prefers Postgres bump, else ledger; auth fail-closed when ledger down.  
**R3:** `INCR` + `EXPIRE` shared counters; Redis errors → **503**; Vercel without Redis → **503** (R1); **no in-memory fallback on Vercel**.

---

## Production / SQL / main untouched

| Constraint | Confirmed |
|------------|-----------|
| No Production env create/modify for Redis | **Yes** |
| No Production deployment / alias promote | **Yes** |
| No SQL / schema / migrations for this work | **Yes** |
| No merge to `main` | **Yes** |
| No paid Upstash / backups activation | **Yes** (Free, Cost $0.00) |
| No credentials in report values | **Yes** |
| Project Preview `UPSTASH_*` not modified by fail-closed probe | **Yes** (one-off `-e` deploy only) |
| No application code / Redis data changes in this documentation commit | **Yes** |

---

## Residual notes (non-blocking)

1. Free-tier Upstash: no uptime SLA; app fail-closed mitigates outage at HTTP layer (hosted evidence §B.4).  
2. Local QA helper scripts under `scripts/_preview_redis_*.mjs` are tooling only — not runtime.  
3. One-off fail-closed deployment `tejas-8bie49hi8` may remain as an orphan Preview URL; project secrets and healthy `tejas-fm5vw4cy5` @ `6cbb5b8` are authoritative for Redis-wired Preview.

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
