# Learn Staff RBAC — Preview QA Report

**Date:** 2026-12-02  
**Branch:** `security/learn-staff-rbac`  
**Base:** `main` @ `9bf6c4c`  
**Implementation commit:** `9bb7c75`  
**Hardening commit:** `5d01092` (tip at report time)  
**Hosted QA against:** https://tejas-53dwdzt5m-dhe-projects.vercel.app (Preview, Ready)  
**Branch alias:** https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app  
**Production:** STRICT HOLD — no Production deploy, no merge  
**Database / SQL / migrations:** NONE  
**Publication / student / payment data:** No Production access; no real Preview student/payment/publication mutations in hosted probes (mutations return 503 fail-closed). Owner success mutations covered by isolated file-store unit tests only.

---

## Final status

**PREVIEW BLOCKED — DO NOT RELEASE**

Hardening remediations for rate-limit fail-closed, Learn session fail-closed auth, honest logout, Reviewer audit allowlist, and Owner success-mutation unit tests are in place and verified. Release remains blocked because:

1. **No approved shared durable rate-limit store** — on Vercel, Learn mutations and Reviewer login intentionally return **503** (feature disabled rather than silent per-instance memory).
2. **Failed logout revocation residual** — when session-version bump fails, logout correctly returns **503 / ok:false**, but after DB recovery the pre-logout session version can still match (documented in tests). Secure “cannot become valid again” cannot be guaranteed without an unavailable durable dependency.

Stop here. Wait for separate Owner approval before merge or Production deployment.

---

## Blocker remediation matrix

| Blocker | Status | Evidence |
|---------|--------|----------|
| **A. Distributed rate limiting** | **Resolved via fail-closed** (release-blocking limitation documented) | No Redis/Upstash/KV/SQL store in repo. `lib/registration/learn-staff-rate-limit.ts`: `VERCEL=1` → **503**. Hosted: publication/payment/correction/accounts/Reviewer login all **503** `"Rate limiting is unavailable for this deployment."` Unit: fail-closed on Vercel + memory off-Vercel. |
| **B. Session revocation / fail-closed auth** | **Partial — residual BLOCKED** | Learn auth denies `missing`/`down`/version `0`. Logout claims success only after bump. Hosted Owner logout **200** then reuse **401**. Residual: failed bump → DB recovery still accepts old cookie (unit test asserts 200 replay). Registration Owner recovery path unchanged. |
| **C. Reviewer audit redaction** | **Fixed** | `presentStaffAudit` Reviewer allowlist: `{id,at,action}` only; filtered to approved actions. Synthetic PII/secret probes asserted absent in `learn-staff-rbac-hardening.test.ts`. Hosted Reviewer DTO deferred (login 503); unit coverage complete. |
| **D. Owner successful mutation tests** | **Fixed (isolated fixtures)** | File-store unit test: publication change + restore, payment review, registration correction; audits created; cleanup/restore. Never used Production records. Hosted mutations unavailable by design (503). |
| **E. Required regression tests** | **Fixed** | `lib/registration/learn-staff-rbac-hardening.test.ts` + updates in `learn-staff-rbac.test.ts` (11 tests pass). |

---

## Exact files (hardening commit `5d01092`)

| Area | Files |
|------|-------|
| Rate limit | `lib/registration/learn-staff-rate-limit.ts` |
| Auth | `lib/registration/learn-staff-auth.ts` |
| Mutation gate | `lib/registration/learn-staff-mutate.ts` |
| Routes | `app/api/learn/staff/{session,logout,publication,payment,correction,accounts}/route.ts` |
| Audit DTO / UI | `lib/portal/staff-dto.ts`, `app/learn/staff/staff-console.tsx` |
| Tests | `lib/registration/learn-staff-rbac-hardening.test.ts`, `learn-staff-rbac.test.ts`, `package.json` |
| Hosted harness | `scripts/_preview_rbac_hardening_qa.mjs` |

---

## Rate-limit architecture and failure behavior

| Environment | Backend | Login (Reviewer) | Owner mutations |
|-------------|---------|------------------|-----------------|
| Local / tests (`VERCEL` unset) | Process memory | Counted; **429** when exceeded | Counted; **429** when exceeded |
| Vercel Preview/Production (`VERCEL=1`) | **None (fail closed)** | **503** | **503** |

**Limitation:** No approved shared durable store; paid services and SQL/migrations are not authorized.  
**Resulting behavior:** Learn Reviewer login and Owner sensitive mutations are **disabled** on Vercel until Owner approves a durable store. Owner recovery login via `POST /api/register/admin/session` is intentionally unchanged (registration path; not silently rewired).

---

## Session revocation under database failure

| Scenario | Behavior |
|----------|----------|
| Session-version read `missing` / `down` | Learn Owner **and** Reviewer requests → **401** (fail closed). Registration recovery auth path not altered. |
| Cookie `version === 0` | Learn staff → **401** |
| Logout bump succeeds | **200** `{ok:true}`; cookie cleared; old cookie → **401** |
| Logout bump fails | **503** `{ok:false}`; cookie cleared in browser; **do not claim revocation succeeded** |
| After failed bump + DB recovery | Old cookie version still matches DB → session can authorize again (**residual BLOCKED**) |

---

## Audit redaction evidence

- Reviewer payload keys: **`id`, `at`, `action` only**  
- Actions restricted to approved Reviewer set (e.g. `set-publication`)  
- Free-text `reason`, `actor`, `studentId`, before/after state **never** returned to Reviewers  
- Unit probes: mobile, parent name, PAN-like string, token secret, email leak, student id — **none** present in Reviewer JSON  

---

## Owner successful mutation test results (isolated)

From `Owner successful mutation paths create audits and restore publication` (file store, off-Vercel):

| Path | Result |
|------|--------|
| Publication change | Success; audit; restored afterward |
| Payment review | Success; audit |
| Registration correction | Success; audit |
| Unrelated data | No unintended changes; cleanup/restore completed |

Hosted Preview: mutations return **503** (rate-limit fail-closed) — no live mutation against Preview student/payment/publication rows.

---

## Hosted Preview verification (`5d01092` → `tejas-53dwdzt5m`)

| Check | Expected | Actual |
|-------|----------|--------|
| Preview Supabase (`nbeslngn…`) | Yes | **Yes** |
| Owner recovery login | 200 + cookie | **200**, role `owner` |
| Owner overview | 200 Owner DTO | **200**, env `preview`, 108 rows, 2 flags |
| Owner publication / payment / correction / accounts | 503 fail-closed | **503** each |
| Owner logout + reuse | 200 then 401 | **200** / **401** |
| Reviewer login | 503 fail-closed | **503** |
| Unauth overview | 401 | **401** |
| Learn catalog page | reachable | **200** |
| Registration page | reachable / closed policy unchanged | **200** (registration remains closed by product window) |
| 18 e-book / 90 mock publication state | unchanged | Inventory **108** rows; no publication mutation executed |

Machine-readable: `docs/_rbac-hardening-hosted-qa-result.json` (local/untracked statuses only; no secrets).

---

## Automated verification

| Check | Result |
|-------|--------|
| `npx tsx --test` RBAC + hardening | **11 pass** |
| `npx tsc --noEmit` | **pass** |
| `npm run lint` | **pass** (existing img warnings only) |
| `npm run build` | **pass** |

Regression coverage map:

1. DB unavailable during Owner authentication/authorization — **401**  
2. DB unavailable during Reviewer authorization — **401**  
3. DB unavailable during logout — **503 / ok:false**  
4. Old session replay after failed revocation + DB recovery — documented **200** residual  
5. Distributed rate-limit fail-closed — unit + hosted **503**  
6. Reviewer audit free-text redaction — unit with synthetic secrets  
7. Owner successful mutation paths — isolated fixtures  
8. Owner recovery authentication — unit + hosted **200**  
9. Reviewer direct API mutations **403** — unit (hosted Reviewer login unavailable by fail-closed)

---

## Credential / safety close-out

| Check | Result |
|-------|--------|
| `.env.preview` gitignored | **Yes** |
| Production recovery token used | **No** |
| Production data mutated | **No** |
| SQL / migrations | **No** |
| Paid infrastructure added | **No** |
| Secrets/PII in Git or this report | **No** |
| Merged to main | **No** |
| Production deploy | **No** |

---

## Owner decisions required before release

1. Approve a **shared durable rate-limit** approach (no paid service / no unauthorized SQL unless Owner explicitly authorizes), **or** accept Learn mutations + Reviewer login remaining disabled on Vercel.  
2. Accept residual **failed-revocation replay** risk, **or** authorize a durable revocation dependency.  
3. Separate approval for merge to `main` and Production deployment.

**Stop.** Preview QA complete. Merge and Production remain unauthorized.
