# Learn Staff RBAC — Preview QA Report

**Date:** 2026-12-01  
**Branch:** `security/learn-staff-rbac`  
**Commits:** `d17357f` (implementation), `225b33f` (Preview redeploy trigger)  
**Base:** `main` @ `9bf6c4c`  
**Production:** STRICT HOLD — no Production deploy, no merge  
**Database / SQL / migrations:** NONE  
**Publication / student / payment data:** UNTOUCHED  

---

## Final status

**PREVIEW BLOCKED — DO NOT RELEASE**

### Blocker (exact)

Live authenticated Owner and Reviewer Preview session QA was **not** completed because this phase forbids using recovery tokens / Production credentials, and no Owner-supplied isolated Preview Owner token or Reviewer test account credentials were available for browser/API session proof.

Automated route-handler tests **do** cover the full 401/403 RBAC matrix (including Owner recovery preservation, Reviewer denials, logout revocation, rate limits, and PII minimization). Preview unauthenticated API probes and UI smoke **did** run successfully.

**Owner action needed to unblock:** authorize use of the Preview-only recovery token (or provide isolated Preview Owner/Reviewer test credentials) for authenticated Preview verification of logout, role DTO shaping, and mutation 403s against the hosted deployment.

---

## Changed files

| Path | Change |
|------|--------|
| `lib/registration/learn-staff-auth.ts` | **New** — `requireLearnStaff` / request variant, env helpers |
| `lib/portal/staff-dto.ts` | **New** — role DTO shaping, audit redaction, PII strip |
| `lib/registration/staff-directory.ts` | `activeStaffAccount()` |
| `lib/registration/http.ts` | `resetRateLimitBucketsForTests()` |
| `app/api/learn/staff/overview/route.ts` | Request auth + shaped DTO |
| `app/api/learn/staff/publication/route.ts` | Owner-only + rate limits |
| `app/api/learn/staff/payment/route.ts` | Owner-only + rate limits |
| `app/api/learn/staff/correction/route.ts` | Owner-only + rate limits |
| `app/api/learn/staff/accounts/route.ts` | Owner-only + rate limits; ignore client role |
| `app/api/learn/staff/session/route.ts` | **New** — gated Reviewer login + DELETE logout compat |
| `app/api/learn/staff/logout/route.ts` | **New** — POST logout with session bump |
| `app/learn/staff/page.tsx` | Env-correct copy; pass flags to console |
| `app/learn/staff/staff-console.tsx` | Logout, RBAC nav, forms, Reviewer login UI |
| `lib/registration/learn-staff-rbac.test.ts` | **New** security matrix |
| `lib/portal/portal.test.ts` | Copy / Sign out assertions |
| `package.json` | Register new test file |
| `docs/LEARN-STAFF-RBAC-REMEDIATION-DESIGN.md` | Owner decisions marked implemented |
| `docs/LEARN-STAFF-ADMIN-PANEL-READONLY-AUDIT.md` | Prior audit (tracked) |

---

## API-by-API permission matrix (implemented)

| Route | Method | Unauth | Owner | Reviewer |
|-------|--------|--------|-------|----------|
| `POST /api/register/admin/session` | POST | 401 bad token | Issues Owner session (unchanged strength) | Email/password still rejected |
| `POST /api/learn/staff/session` | POST | 401 bad creds; 503 if gate off | N/A | Issues Reviewer session when `TEJAS_LEARN_STAFF_REVIEWER_LOGIN=1` |
| `POST /api/learn/staff/logout` | POST | 200 clear cookie | Revoke + clear | Revoke + clear |
| `DELETE /api/learn/staff/session` | DELETE | 200 clear | Revoke + clear | Revoke + clear |
| `GET /api/learn/staff/overview` | GET | **401** | 200 Owner DTO | 200 Reviewer DTO (`students: []`, restricted audit) |
| `POST /api/learn/staff/publication` | POST | **401** | Allow (validation/business may 400) | **403** |
| `POST /api/learn/staff/payment` | POST | **401** | Allow | **403** |
| `POST /api/learn/staff/correction` | POST | **401** | Allow | **403** |
| `POST /api/learn/staff/accounts` | POST | **401** | Allow (always creates `reviewer`) | **403** |

Server helper: `requireLearnStaffRequest` — signed cookie → session version → recovery=`owner` or active DB reviewer; never trusts browser `role`.

---

## Automated test results

Command: `npx tsx --test --test-concurrency=1 lib/registration/learn-staff-rbac.test.ts`

| Suite | Result |
|-------|--------|
| staff DTO PII / Reviewer students omit / audit restrict | **PASS** |
| Learn staff RBAC API matrix (401/403/logout/rate-limit/owner recovery) | **PASS** |
| Reviewer login gated when flag off | **PASS** |
| **Totals** | **3 / 3 pass, 0 fail** |

Also re-verified: `lib/portal/portal.test.ts` + `lib/registration/staff-recovery.test.ts` + `lib/registration/pan-access.test.ts` → **pass**.

Coverage vs required matrix:

1. Unauthenticated GET/POST → 401 — **PASS** (automated + Preview browser CDP)  
2. Owner permitted mutations under test conditions — **PASS** (automated; Owner not blocked at auth layer)  
3. Reviewer read overview — **PASS** (automated)  
4. Reviewer mutators → 403 — **PASS** (automated)  
5. Inactive Reviewer → 401 — **PASS** (automated)  
6. Expired/forged session → 401 — **PASS** (automated)  
7. Revoked session → 401 — **PASS** (automated)  
8. Forged browser role → no escalation — **PASS** (automated; body `role` ignored)  
9. Self-promotion via accounts — **PASS** (Reviewer 403)  
10. Direct API bypass UI — **PASS** (route tests)  
11. Rate-limit login + mutators → 429 — **PASS** (automated)  
12. Logout then reuse → 401 — **PASS** (automated)  
13. Reviewer audit restricted — **PASS** (DTO + overview shaping)  
14. Reviewer overview no `students[]` — **PASS**  
15. No mobile/parentName/schoolName — **PASS**  
16. Owner recovery preserved; admin email/password rejected — **PASS**  

---

## Preview deployment

| Item | Value |
|------|--------|
| Preview URL (branch alias) | https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app |
| Deployment (latest) | https://tejas-96beixwkc-dhe-projects.vercel.app — **Ready** |
| Environment | Preview only |
| `TEJAS_LEARN_STAFF_REVIEWER_LOGIN` | Set to `1` on **Preview** only (not Production) |
| Reviewer login UI | Visible on Preview staff page after redeploy |

---

## Preview live evidence (no credentials used)

### Unauthenticated API (browser CDP on protected Preview)

| Call | Status | Error (safe) |
|------|--------|--------------|
| GET overview | 401 | Staff sign-in is required. |
| POST publication | 401 | Staff sign-in is required. |
| POST payment | 401 | Staff sign-in is required. |
| POST correction | 401 | Staff sign-in is required. |
| POST accounts | 401 | Staff sign-in is required. |
| POST session (bad password) | 401 | The email or password was not accepted. |
| POST logout | 200 | ok (clears cookie) |
| GET /learn | 200 | catalog page loads |

### UI / layout

| Check | Result |
|-------|--------|
| Environment: Preview copy | **PASS** (no hardcoded “production database” on staff page) |
| Owner recovery form | **PASS** |
| Reviewer sign-in form (gated) | **PASS** (visible with Preview env flag) |
| Mobile staff login layout | **PASS** (viewport smoke) |
| Learn catalog `/learn` | **PASS** (loads; Preview publication overlay shows environment counts — not Production) |
| Sign out control | Present in authenticated UI code; **live authenticated UI not exercised** (blocker) |

### Owner / Reviewer login outcomes (hosted)

| Role | Outcome |
|------|---------|
| Owner recovery (hosted) | **NOT RUN** — recovery token use forbidden in this phase |
| Reviewer email/password (hosted) | **NOT RUN** — no isolated Preview Reviewer credentials; requires Owner account or Owner-created Preview test reviewer |

---

## Rate-limit implementation and limitations

- Reuses existing in-memory `rateLimit` in `lib/registration/http.ts` (same store as Owner recovery login and Learn student login).  
- No durable shared store (Redis/Upstash/KV) exists in-repo; **no paid service added**.  
- Limits: login `8 / 15 min` per IP; mutators `30 / 15 min` per subject and `60 / 15 min` per IP; exceeded → **429** (fail closed).  
- **Limitation:** multi-instance Vercel memory is not shared — best-effort per instance (same as current staff recovery). Documented for Production enablement review.

---

## PII response inspection

Automated DTO assertions confirm Owner/Reviewer overview payloads **do not** include `mobile`, `parentName`, or `schoolName`. Reviewer payloads use `students: []`. No student field values, PAN, passwords, or tokens were logged or written into this report.

Hosted authenticated overview JSON was **not** inspected live (auth blocker above).

---

## Unresolved issues

1. Hosted authenticated Owner/Reviewer Preview QA blocked without approved Preview credentials.  
2. In-memory rate limits are per-instance only.  
3. Preview Learn catalog publication counts reflect Preview overlay (0 published books/mocks observed on `/learn`) — expected Preview state; **Production publication data was not accessed or changed**.

---

## Safety close-out

| Check | Result |
|-------|--------|
| Source changed on feature branch | **Yes** (listed above) |
| Merged to main | **No** |
| Production deploy | **No** |
| Database / SQL / migrations | **No** |
| Student / payment / publication records mutated | **No** |
| Secrets / PII in Git or this report | **No** |
| Owner recovery security weakened | **No** |
| Reviewer login on Production | **No** (Preview env only) |

---

## Next step

Stop for Owner review. Provide Preview credentials authorization or isolated test accounts to complete hosted authenticated QA, then re-run Preview verification before any merge/Production consideration.
