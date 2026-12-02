# Learn Staff RBAC — Pre-Merge Security Review Remediation

**Date:** 2026-12-02  
**Branch:** `security/learn-staff-rbac`  
**Base:** `main`  
**Review disposition:** **HOLD — do not merge** (remediation complete; awaiting Owner Review)

**STOP boundary:** No Production env changes, Production deploy/promote, merge to `main`, SQL/migrations, paid services, or backup activation.

---

## FINAL STATUS

**FINAL PRE-MERGE REMEDIATION COMPLETE ON PREVIEW/BRANCH — AWAITING OWNER REVIEW**

Cookie-argv remediation commit **`8dce51b39fea1717b1060a6b0109b452d5e675b8`** was pushed to `security/learn-staff-rbac` and hosted-QA'd on the exact Preview deployment built from that commit (see §7). Full `npm test` **217/217 PASS**. `tsc --noEmit` PASS. `npm run build` PASS. Owner recovery-token behavior preserved. Reviewer mutations remain **403×4**. No student PII leaks into Reviewer DTO/audit.

Documentation commits on top of `8dce51b` (including this evidence closure) are **docs-only**; application/runtime code is identical to the hosted-QA commit. Sanitized hosted evidence is committed at **`docs/LEARN-STAFF-FINAL-QA-EVIDENCE.json`** (see §8).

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
| Full `npm test` | **217/217 PASS**, 0 fail (incl. argv regression) |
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
| Historical Preview @ `6cbb5b8` (not used as evidence for this remediation) | `https://tejas-fm5vw4cy5-dhe-projects.vercel.app` |
| Intermediate remediation Preview @ `2a95164` (superseded) | `https://tejas-azbh6946g-dhe-projects.vercel.app` (`dpl_8ueXU8UTzLepWELEpiJvBR6JqEX8`) |
| **Authoritative Preview @ `8dce51b`** | **`https://tejas-90pzcik3p-dhe-projects.vercel.app` (`dpl_DDowhJvYXVDFefxZsge6MaQ1wjiD`, `Ready`)** |
| Authoritative inspector | `https://vercel.com/dhe-projects/tejas/DDowhJvYXVDFefxZsge6MaQ1wjiD` |
| Exact-commit proof | `vercel ls --meta githubCommitSha=8dce51b39fea1717b1060a6b0109b452d5e675b8` → only `tejas-90pzcik3p` |
| Outage one-off (same source commit, invalid Redis `-e` only) | `https://tejas-ol1u58mpp-dhe-projects.vercel.app` (`dpl_5JaSZZupHCiBiZXedj8yknEMFJ5y`) |

Local verification: **217/217** tests including spoofed-IP, invalid-role, S1 ledger, R3 rate-limit, Reviewer 403, audit PII strip, and cookie-argv regression. Production env/deploy untouched.

---

## 6) Session cookies removed from child-process argv — **FIXED**

**Problem:** QA helpers passed `cookie: tejas_staff=…` (and other auth headers) as `--header` argv to the `vercel curl` child process, visible in process listings.

**Change:**

- New shared transport `scripts/_vercel-curl-transport.mjs`: `buildVercelCurlInvocation()` puts **all** headers and the JSON body into a curl config document fed via **stdin** (`--config -`); argv contains only route, deployment URL, and non-secret flags. It asserts no cookie/token/password/body value appears in argv.
- Refactored to use it: `_preview_redis_followup_qa.mjs`, `_preview_redis_s1_r3_qa.mjs`, `_preview_redis_failclosed_qa.mjs`, `_preview_rbac_hosted_qa.mjs`, `_preview_rbac_hardening_qa.mjs`, `_retry_reviewer_accounts_403.mjs`.
- Request-body/response-snippet logging that could carry identity was removed from QA output paths.
- Live stdin-transport smoke (against the prior Preview): no-cookie overview **401**, bogus-login POST **401**, sentinel-cookie GET **401** (config stdin reaches curl correctly).

**Regression check:** `scripts/_vercel-curl-argv-regression.test.mjs` (wired into `npm test`) — sentinel cookie/token/password absent from argv; static scan forbids cookie/body argv construction in all six helpers.

---

## 7) Hosted QA on exact remediation commit `8dce51b` — **PASS**

Deployment: **`https://tejas-90pzcik3p-dhe-projects.vercel.app`** / **`dpl_DDowhJvYXVDFefxZsge6MaQ1wjiD`** (verified via `--meta githubCommitSha=8dce51b…`). Earlier `6cbb5b8` results were **not** reused. **Committed evidence:** `docs/LEARN-STAFF-FINAL-QA-EVIDENCE.json` (sanitized allowlist artifact, §8; `generatedAt 2026-12-02T05:18:42Z`). Raw local QA outputs (`docs/_final-remediation-qa-result.json`, `docs/_redis-failclosed-qa-result.json`) are **not** committed — see §8. TTL was observed via Upstash Console CLI and is recorded in the sanitized artifact.

| Check | Result | Exact evidence |
|-------|--------|----------------|
| Reviewer login | **PASS** | **200**, role `reviewer` |
| Reviewer Overview | **PASS** | **200**, role `reviewer` |
| No student PII (Reviewer) | **PASS** | `studentCount 0`; forbidden-key hits `[]`; audit keys exactly `[action, at, id]` (58 audit rows) |
| Reviewer mutations | **PASS** | publication/payment/correction/accounts = **403×4** |
| Owner recovery | **PASS** | login **200** role `owner`; overview **200**; relogin after ledger **200/200** |
| S1 ledger logout | **PASS** | **200**, `revokedVia:"ledger"` |
| S1 old session, 2 instances | **PASS** | **401, 401**; distinct `x-vercel-id` `xjfsk-…`, `nnc4r-…` |
| R3 shared rate limit | **PASS** | burst statuses `401×6, 429×8`; **14** distinct `x-vercel-id`, **8** distinct among 429s; **0× 503** |
| Redis TTL | **PASS** | isolated key `tejas:learn-staff:qa:ttl:f2`: `SET → OK`, `INCR → 1`, `EXPIRE 45 → 1`, `TTL → 32` (positive), later `TTL → -2` |
| Redis outage fail-closed | **PASS** | one-off `dpl_5JaSZZupHCiBiZXedj8yknEMFJ5y` (invalid Redis `-e`, Preview secrets untouched): Reviewer + bogus login **503** `Rate limiting is unavailable…`; unauth mutation **401** |
| No memory fallback on Vercel | **PASS** | outage summary `noInMemorySuccess: true` — no **200** under invalid Redis |

**Remaining blockers:** none from this list. Residual: docs-only commit on top of `8dce51b` records this evidence; runtime code unchanged.

---

## 8) Evidence closure (auditability) — **CLOSED**

**Why the raw JSON was not on GitHub:** `docs/_final-remediation-qa-result.json` is written by `scripts/_preview_final_remediation_qa.mjs` (line: `OUT = docs/_final-remediation-qa-result.json`). It is **not** matched by `.gitignore` (`git check-ignore` exits 1; `.gitignore` only covers `.env*`, `.local-qa/`, build/data paths). It stayed untracked because the `8dce51b` and `cb83ce9` commits used explicit `git add` file lists that never included the QA output files.

**Why the raw JSON was not committed as-is:** the raw hosted output contains full `x-vercel-id` values, and the sibling raw outage output (`docs/_redis-failclosed-qa-result.json`) contains response `bodyText`. Neither is needed for audit once statuses/counts are retained.

**Committed artifact:** `docs/LEARN-STAFF-FINAL-QA-EVIDENCE.json` (`tejas.learnStaff.finalQaEvidence/v1`), produced by an allowlist transform of the local raw outputs (no QA rerun, no new deployment, no env changes). It contains only: generated timestamps, Preview URL + deployment ID, expected commit SHA, test names/pass, HTTP statuses, role names, student count + forbidden-key result, audit key names/count, distinct Vercel instance counts, Redis TTL sequence (`f2`), and outage fail-closed statuses/`noInMemorySuccess`. It excludes cookies, tokens, passwords, emails, student/parent data, request/response bodies, env values, secret headers, and raw instance IDs.

**Automated secret/PII scan (on the committed artifact):** JSON valid; regex pattern hits all **0** (email, `tejas_staff=`, Bearer, authorization/set-cookie keys, token/password/secret keys, body fields, raw `x-vercel-id` values, env-var names, private keys); no `.env.preview` value (length ≥ 6) appears in the artifact. **Scan: PASS.**

**Vercel check (read-only):** `vercel inspect tejas-90pzcik3p…` → `dpl_DDowhJvYXVDFefxZsge6MaQ1wjiD`, target **preview**, status **Ready**; `vercel ls --meta githubCommitSha=8dce51b…` returns only that deployment. No new deployment was created for this closure.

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
