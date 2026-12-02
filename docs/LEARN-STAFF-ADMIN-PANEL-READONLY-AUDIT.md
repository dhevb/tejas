# Learn Admin Panel — Complete Read-only Audit

**Date:** 2026-12-01  
**Scope:** `/learn/staff` (8 sections) + Learn staff APIs  
**Mode:** Read-only. No Save / Publish / Verify / Reject / Correct / Create Account / Logout clicks. No SQL. No publication mutations in this audit.  
**Environment under test:** Isolated Preview host `tejas-git-content-maths-ebook-blur-preview-dhe-projects.vercel.app` (staff UI code path matches main for this panel).  
**PR #91:** MERGED `9bf6c4c` on `main`; Production deployment observed for `9bf6c4cc3841`.  
**Changes / Production follow-up:** HOLD (recommendations only).

---

## 1. Branch / deploy baseline

| Item | Value |
|------|--------|
| PR #91 | MERGED 2026-12-01T17:47:14Z |
| Merge commit | `9bf6c4cc3841db0aee80b179b90611f2abb44b60` |
| `origin/main` tip | `9bf6c4c` Fix Maths e-book Hi-DPI rendering |
| Production deploy | SHA `9bf6c4cc3841` (2026-12-01T17:49:01Z) |
| Local branch at audit | `content/maths-ebook-blur-preview` @ `501e8db` (same staff panel sources as merge for Learn staff; reader DPR was the PR focus) |

---

## 2. Section-by-section matrix

| Section | Code UI | Preview view | Auth gate | Mutating controls present | Result |
|---------|---------|--------------|-----------|---------------------------|--------|
| Overview | PASS | PASS (live counts 0/18 · 0/90 on Preview) | Staff session | None | **PASS** |
| Inventory | PASS | PASS (18 books, filters/search) | Staff session | Expand only | **PASS** |
| Quality | PASS (flags + status table) | UNVERIFIED click this run; code present | Staff session | None | **PASS** (code + overview data) |
| Publication | PASS | PASS (form visible; **not submitted**) | `staffIdentity` only | Save + confirm | **PASS** (view) / **FAIL** role model (see §5) |
| Corrections | PASS | UNVERIFIED click; code shows email + forms | `staffIdentity` only | Record correction | **PASS** (view/code) / **FAIL** PII+role (see §5–6) |
| Payments | PASS | UNVERIFIED click; code shows verify/reject | `staffIdentity` only | Save payment | **PASS** (view/code) / **FAIL** role (see §5) |
| Reviewers | PASS | UNVERIFIED click; code “Owner-only” copy | API: any staff identity | Create account | **FAIL** (copy vs API; dead reviewer login) |
| Audit | PASS | UNVERIFIED click; API returns ≤100 events | Staff session | None | **PASS** (API evidence) |

Layout: sticky horizontal section nav works; on narrow viewport (~412px) later tabs require horizontal scroll — **PASS with UX note**.

---

## 3. API and authorization matrix

| Route | Method | Auth | Owner-only? | DB / store ops | CSRF / origin | Rate limit | Cache |
|-------|--------|------|-------------|----------------|---------------|------------|-------|
| `POST /api/register/admin/session` | POST | `TEJAS_ADMIN_TOKEN` recovery only; **email/password rejected** | Yes (recovery) | `tejas_staff_bump_session` | `sameOrigin` | 8 / 15 min | `no-store` |
| `DELETE /api/register/admin/session` | DELETE | Existing staff cookie | N/A | bump session + clear cookie | — | none | `no-store` |
| `GET /api/learn/staff/overview` | GET | `staffAuthorised()` | **No** | `staffOverview` / `remoteStaffOverview`: catalog + `tejas_learn_publication` + **all** `tejas_learn_students` + entitlements + audit | none | none | `no-store` |
| `POST /api/learn/staff/publication` | POST | `staffIdentity()` | **No** | `setPublication` → `tejas_learn_set_publication` + audit | `sameOrigin` | none | `no-store` |
| `POST /api/learn/staff/payment` | POST | `staffIdentity()` | **No** | `reviewPayment` → entitlement update + audit | `sameOrigin` | none | `no-store` |
| `POST /api/learn/staff/correction` | POST | `staffIdentity()` | **No** | `correctRegistration` + audit | `sameOrigin` | none | `no-store` |
| `POST /api/learn/staff/accounts` | POST | `staffIdentity()` | **No** (UI says owner-only) | `createStaffAccount` → `tejas_learn_staff` insert + audit `create-staff` | `sameOrigin` | none | `no-store` |

**Files:**  
`app/api/learn/staff/*/route.ts`, `app/api/register/admin/session/route.ts`, `lib/registration/staff.ts`, `lib/registration/staff-directory.ts`, `lib/registration/auth.ts`, `lib/portal/store.ts` (`staffOverview`, `setPublication`, `reviewPayment`, `correctRegistration`), `lib/portal/remote-store.ts` (`remoteStaffOverview`, `remoteSetPublication`, …).

---

## 4. `authenticateStaff()` — why unused

| Finding | Detail |
|---------|--------|
| Function | `authenticateStaff()` in `lib/registration/staff-directory.ts` — loads `tejas_learn_staff` by email, verifies scrypt hash, returns `{ id, email, roleName, active }`. |
| Login UI | `StaffConsole.signIn` posts **only** `{ token }` to `/api/register/admin/session`. |
| Login API | Explicitly rejects `email`/`password` with owner-only error (`app/api/register/admin/session/route.ts`). |
| Session mint | Only recovery subject is minted (`STAFF_RECOVERY_SUBJECT = "recovery"`). |
| Consequence | Reviewer rows can be **created** via `/api/learn/staff/accounts`, but there is **no live route** that calls `authenticateStaff` or mints a reviewer UUID cookie. Reviewer login is dead code. |
| Tests | `staff-recovery.test.ts` exercises `authenticateStaff` against missing schema → `"unavailable"`; no Learn staff email-login integration test. |

Historical docs (`TEJAS-PR65-PREVIEW-ENVIRONMENT-SAFETY-AUDIT.md`) still describe an email path; **current code does not**.

---

## 5. Role separation — can reviewers reach owner actions?

| Question | Answer |
|----------|--------|
| Can reviewers log in today? | **No** (no route). |
| If a reviewer session were minted (`createSessionValue(uuid)` is format-compatible), would APIs allow publication / payment / correction / account-create? | **Yes** — all mutating Learn staff routes use `staffIdentity()` / `staffAuthorised()` with **no** `isRegistrationOwnerSubject` / role check. |
| UI claim “Owner-only” on Reviewers | **Not enforced** server-side. |
| Registration admin APIs | Correctly owner-gated via `registrationOwnerAuthorised()` — **not** reused by Learn staff mutators. |

**Severity: High (latent privilege model)** — accounts can be created that the product copy says are limited, but APIs are flat “any staff session”.

---

## 6. Security and functional findings

### High

1. **No Learn staff RBAC** — publication, payment, correction, account-create share one gate (`staffIdentity`). (`app/api/learn/staff/*`)  
2. **Reviewer accounts without login** — create path exists; auth path removed/rejected → operational confusion + latent risk if login is re-added without roles.  
3. **Overview PII over-fetch** — `remoteStaffOverview` returns `fullName`, `email`, `mobile`, `parentName`, `schoolName` for every student (Preview sample: 27 students). UI renders name/email but **JSON still carries mobile/parent/school**. (`lib/portal/remote-store.ts` `publicStudent` / `remoteStaffOverview`)

### Medium

4. **No logout control on Learn staff UI** — `DELETE /api/register/admin/session` exists (used by school review dashboard); `staff-console.tsx` has **no** Sign out. Session lasts 8h (`SESSION_MS`).  
5. **Rate limit only on login** — mutating staff POSTs have no rate limit (`lib/registration/http.ts` in-memory buckets anyway weak on Vercel).  
6. **Publication confirm copy always says “Production”** — misleading on Preview (`staff-console.tsx` confirm + page blurb).  
7. **Form reset incomplete** — Reviewers form resets after submit; Publication / Corrections / Payments do not reset fields on success.  
8. **Overview unpaginated** — full student + entitlement dump; will not scale.

### Low

9. **Sticky nav overflow on mobile** — later sections require horizontal scroll (observed ~412×915).  
10. **Quality flag React keys** use `flag.code` only — duplicate codes could collide.  
11. **Audit list** capped at 100 remote rows; no filter/export in UI.

### PASS notes

- Staff APIs use `Cache-Control: no-store` (confirmed on overview).  
- Mutating POSTs require `sameOrigin`.  
- Publication reason ≥10 chars; payment note ≥5; correction reason ≥10 (server).  
- Publication UI requires `window.confirm` before POST.  
- Unsigned overview is 401 by design (`staffAuthorised`).  
- Cookie: HttpOnly, SameSite=Lax, Secure in production, HMAC with admin secret, version bump on login.

---

## 7. Session expiry / logout / rate limiting

| Control | Status |
|---------|--------|
| Cookie TTL | 8 hours (`lib/registration/auth.ts`) |
| Version bump on login | Yes (`bumpStaffSession`) |
| Logout API | `DELETE /api/register/admin/session` |
| Logout UI (Learn staff) | **Missing** → **FAIL** UX / **UNVERIFIED** end-to-end logout click (forbidden this audit) |
| Login rate limit | 8 / 15 min per IP key |
| Mutating API rate limit | **Absent** |

---

## 8. Audit trail / reason / errors

| Action | Audit | Reason validation | UI error surfacing |
|--------|-------|-------------------|--------------------|
| set-publication | Yes (RPC/local) | ≥10 chars | `error` banner via `post()` |
| review-payment | Yes | note ≥5 | same |
| correct-registration | Yes | reason ≥10 | same |
| create-staff | Best-effort REST insert; failure only logged | email + password rules | same |
| Overview load failure | N/A | N/A | sets error / 401 clears overview |

---

## 9. Desktop / mobile layout (Preview evidence)

| Check | Result |
|-------|--------|
| Desktop 1440×900 section nav + Publication form | PASS (viewed; no submit) |
| Mobile ~412×915 Overview cards + sticky tabs | PASS with horizontal tab scroll |
| Screenshot | `docs/qa-screenshots/learn-staff-audit/overview-desktop.png` (captured under mobile-width emulation earlier; desktop Publication viewport confirmed 1440×900 in CDP) |

---

## 10. Tests and evidence

| Evidence | Location / note |
|----------|-----------------|
| Preview login + overview metadata (counts/keys only, no PII values) | CDP on Preview `/learn/staff` |
| Section nav 8 buttons; no logout text | CDP DOM probe |
| Inventory 18 books visible | Browser snapshot |
| Publication form visible, not submitted | Browser snapshot |
| Unit: email path rejected on admin session | `lib/registration/india-address.test.ts` |
| Unit: `authenticateStaff` unavailable without schema | `lib/registration/staff-recovery.test.ts` |
| Portal publication/payment store tests | `lib/portal/portal.test.ts` (local file store; not RBAC) |

**Not exercised (forbidden):** Save / Publish / Verify / Reject / Correct / Create Account / Logout clicks; Production staff testing; SQL.

---

## 11. Recommended fixes (HOLD — do not implement in this audit)

1. **Introduce Learn staff RBAC** before enabling reviewer login: e.g. owner (`recovery`) vs `reviewer`; gate accounts + publication (and optionally payment/correction) with `isRegistrationOwnerSubject` or role from `tejas_learn_staff.role_name`.  
2. **Either wire `authenticateStaff` into a dedicated Learn staff login** with RBAC, **or** remove/hide Reviewers create UI and `authenticateStaff` until designed.  
3. **Minimize overview student DTO** (id, name, stream, class, payment status only; drop mobile/parent/school from staff overview JSON).  
4. **Add Sign out** on Learn staff console calling `DELETE /api/register/admin/session`.  
5. **Environment-aware copy** (Preview vs Production) on publication confirm.  
6. **Reset mutating forms** on success; paginate students.  
7. **Rate-limit** staff mutating POSTs (shared store when available).  
8. Align docs that still claim email/password staff login with current owner-token-only route.

---

## 12. Verdict

**Read-only audit complete.** Panel is functionally usable for owner recovery sessions on Preview. Primary gaps are **missing reviewer login**, **missing RBAC on Learn staff mutators**, **PII over-exposure in overview JSON**, and **no logout UI**.  

**All code changes and further Production deployment work: HOLD.**
