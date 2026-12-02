# Learn Staff RBAC — Pre-Merge Security Review Remediation

**Date:** 2026-12-02  
**Branch:** `security/learn-staff-rbac`  
**Base:** `main`  
**Review disposition:** **HOLD — do not merge** (remediation complete; awaiting Owner Review)

**STOP boundary:** No Production env changes, Production deploy/promote, merge to `main`, SQL/migrations, paid services, or backup activation.

---

## FINAL STATUS

**PRE-MERGE REMEDIATION COMPLETE ON PREVIEW/BRANCH — AWAITING OWNER REVIEW**

Five security-review findings were remediated on `security/learn-staff-rbac` only. Full `npm test` **215/215 PASS**. `tsc --noEmit` PASS. `npm run build` PASS. Owner recovery-token behavior preserved. Reviewer mutations remain **403**. No PII leaks into Reviewer DTO/audit (existing allowlist tests still PASS).

---

## Findings remediated

### 1) Login rate-limit client IP — **FIXED**

**Problem:** `clientKey()` trusted the first arbitrary `x-forwarded-for` value (spoofable).

**Change (`lib/registration/http.ts`):**

- Added `trustedClientIp()` / tightened `clientKey()`.
- On **Vercel** (`VERCEL=1`): only accept platform-injected **`x-vercel-forwarded-for`** (validated IP). Do **not** fall back to client-supplied `x-forwarded-for`. Missing/untrusted → `null`.
- Learn staff rate limit (`learn-staff-rate-limit.ts`) and registration/learn rate-limit call sites **fail closed (503)** when `clientKey()` is `null`.
- Off Vercel (local/dev): valid IP headers, or opaque `dev:<label>` for non-IP test labels, else `"local"`.

**Tests:** `lib/registration/http-client-ip.test.ts` — forged XFF rejected on Vercel; changing spoofed XFF does not change trusted IP; rate limit 503 without trusted IP; off-Vercel fallbacks.

### 2) Role validation — **FIXED**

**Problem:** `authenticateStaff()` / `activeStaffAccount()` defaulted missing/invalid `role_name` to `"reviewer"`.

**Change (`lib/registration/staff-directory.ts`):**

- Added `parseLearnStaffRoleName()` — allows only `"reviewer"`; rejects `null`, empty, `"owner"`, `"admin"`, and other unexpected values.
- Both auth lookup paths return `null` on invalid role (no silent default).
- Owner recovery remains recovery-token-only via `STAFF_RECOVERY_SUBJECT` in `resolveLearnStaff()` (unchanged).

**Tests:** negative cases for invalid/missing roles; Owner recovery path unchanged in RBAC matrix.

### 3) QA evidence labeling — **DOCUMENTED**

Authoritative Redis/S1/R3 hosted evidence remains in:

- `docs/LEARN-STAFF-REDIS-PREVIEW-INTEGRATION-QA-REPORT.md`

That report already separates:

- **§A Initial Preview Redis integration QA (historical)** — including Reviewer **429** and inconclusive TTL `-2` (labelled historical / superseded).
- **§B Owner follow-up re-QA (authoritative)** — S1 ledger, positive TTL, Reviewer 200/403×4, fail-closed 503.

This pre-merge report does **not** claim historical failed/blocked probes passed. No credentials, cookies, tokens, or secret values are included here.

### 4) QA helper secret handling — **FIXED**

**Problem:** Preview QA helpers put JSON bodies (including `TEJAS_ADMIN_TOKEN`) into child-process **argv** via `--data-binary <json>`.

**Change:** `scripts/_preview_redis_followup_qa.mjs`, `_preview_redis_s1_r3_qa.mjs`, `_preview_redis_failclosed_qa.mjs`, `_preview_rbac_hardening_qa.mjs`, `_preview_rbac_hosted_qa.mjs` now send bodies with `--data-binary @-` and `spawnSync({ input })` (stdin). Secrets are not placed in argv. Scripts do not print secret values.

### 5) Logout Origin / CSRF — **FIXED**

**Problem:** `DELETE /api/learn/staff/session` lacked the same-origin gate that `POST /api/learn/staff/logout` already had.

**Change (`app/api/learn/staff/session/route.ts`):**

- `DELETE` now requires `sameOrigin(request)` → **403** on cross-origin.
- Server-side revocation via `revokeLearnStaffSessionResponse` unchanged (Postgres bump / Redis ledger / fail-closed 503).

**Tests:** cross-origin DELETE → 403 (no bump); same-origin DELETE → 200 and session bumped.

---

## Verification

| Check | Result |
|-------|--------|
| Full `npm test` | **215/215 PASS**, 0 fail |
| `npx tsc --noEmit` | **PASS** |
| `npm run build` | **PASS** |
| RBAC matrix (401/403, Owner recovery) | **PASS** |
| Invalid role rejection | **PASS** |
| Spoofed / missing trusted IP on Vercel | **PASS** (fail closed) |
| S1 revoke-ledger unit tests | **PASS** |
| R3 shared rate-limit + Redis failure | **PASS** |
| Reviewer mutations 403 | **PASS** |
| Reviewer DTO/audit PII strip | **PASS** |

---

## Preview deployment

| Field | Value |
|-------|--------|
| Branch | `security/learn-staff-rbac` |
| Prior healthy Redis Preview (pre-remediation follow-up QA) | `https://tejas-fm5vw4cy5-dhe-projects.vercel.app` @ `6cbb5b8` |
| Remediation Preview (this work) | `https://tejas-azbh6946g-dhe-projects.vercel.app` (`dpl_8ueXU8UTzLepWELEpiJvBR6JqEX8`, `Ready`) |
| Inspector | `https://vercel.com/dhe-projects/tejas/8ueXU8UTzLepWELEpiJvBR6JqEX8` |

Local verification (authoritative for this remediation): **215/215** unit/integration tests including spoofed-IP, invalid-role, S1 ledger, R3 rate-limit, Reviewer 403, and audit PII strip. Hosted Redis follow-up evidence remains in `docs/LEARN-STAFF-REDIS-PREVIEW-INTEGRATION-QA-REPORT.md` §B (historical §A clearly labelled). Production env/deploy untouched.

---

## Restrictions confirmed intact

| Constraint | Status |
|------------|--------|
| No Production environment changes | **Yes** |
| No Production deployment / promotion | **Yes** |
| No merge to `main` | **Yes** |
| No SQL / migrations | **Yes** |
| No paid services / backup activation | **Yes** |
| No Production publication/student/payment data changes | **Yes** |

---

## Owner Review — STOP

**STOP for Owner Review. Do not merge.**

Do **not** without separate explicit Owner authorization:

- merge to `main`
- promote/alias Preview → Production
- modify Production environment variables
- deploy to Production
- run SQL / migrations
- enable paid Upstash features / backups / billing changes
