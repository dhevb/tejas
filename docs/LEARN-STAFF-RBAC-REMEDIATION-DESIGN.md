# Learn Admin Panel — RBAC Remediation Design

**Phase:** Security Remediation Planning → Preview implementation (Owner-approved)  
**Date:** 2026-12-01  
**Baseline audit:** `docs/LEARN-STAFF-ADMIN-PANEL-READONLY-AUDIT.md`  
**Code baseline:** `main` @ `9bf6c4c` (PR #91 merged; Production deployed)  
**Implementation branch:** `security/learn-staff-rbac`  
**Preview QA evidence:** `docs/LEARN-STAFF-RBAC-PREVIEW-QA-REPORT.md`

---

## Status summary

| Item | Value |
|------|--------|
| Design verdict | **DESIGN READY** (retained) |
| Owner §10 decisions | **Approved and implemented as specified** |
| Implementation | Preview-only on `security/learn-staff-rbac` |
| Database / SQL / migrations | **None** |
| Publication / student / payment data | **Unchanged** |
| Production actions | **None** (STRICT HOLD) |
| Merge to main | **Not authorized** |
| Reviewer login activation | Gated by `TEJAS_LEARN_STAFF_REVIEWER_LOGIN=1` (Preview only after RBAC tests pass) |

---

## 1. Goals and non-goals

### Goals
- Define Owner vs Reviewer permissions for Learn `/learn/staff`.
- Require **server-side** enforcement on every Learn staff API (UI hide is not auth).
- Design a secure reviewer email/password login that does **not** weaken Owner recovery-token auth.
- Minimize student PII in overview responses.
- Design logout, rate limits, form/error UX, environment labelling, and audit events.
- Provide a test matrix proving 401/403 behaviour before any merge/deploy.

### Non-goals (this phase)
- No source changes, no feature flags flipped, no reviewer login enabled.
- No Production form use, no SQL, no RLS weakening, no merge/deploy.
- No school-registration admin redesign (already owner-gated via `registrationOwnerAuthorised()`).

---

## 2. Phase A — Proposed role-permission matrix

### 2.1 Roles (authoritative, server-resolved)

| Role | How established | Notes |
|------|-----------------|-------|
| **Owner** | Signed session subject === `STAFF_RECOVERY_SUBJECT` (`"recovery"`) after successful `TEJAS_ADMIN_TOKEN` match | Same subject already used for school registration owner gate (`isRegistrationOwnerSubject`). |
| **Reviewer** | Signed session subject === UUID of an **active** row in `tejas_learn_staff` with `role_name = 'reviewer'` | Role read from DB at request time; **never** from request body/headers/client. |

**Schema note (ambiguity — Owner decision #1):**  
`lib/registration/pan-access.ts` documents that `tejas_learn_staff.role_name` is constrained to `'reviewer'` only. This design therefore treats **Owner as recovery-only**, not as a `tejas_learn_staff` row. Do not invent additional DB roles without schema + Owner approval.

### 2.2 Capability matrix (proposed default)

| Capability | Owner | Reviewer | Notes |
|------------|-------|----------|-------|
| Overview (read) | Allow | Allow | Minimized DTO (Phase C). |
| Inventory (read) | Allow | Allow | Catalog/inventory rows only. |
| Quality (read) | Allow | Allow | Flags + upload/review/publication status. |
| Publication **changes** | Allow | **Deny** | Matches UI intent; enforce on API. |
| Payment verify / reject | Allow | **Deny** | Financial decision. |
| Registration / stream-class corrections | Allow | **Deny** | Identity/access change. |
| Reviewer account creation | Allow | **Deny** | Prevents self-promotion / peer escalation. |
| Audit history | Allow (full Learn staff audit list) | **Restricted read-only** | See §2.3. |
| Logout | Allow | Allow | When reviewer login is activated. |

### 2.3 Audit “Restricted/read-only” for Reviewer (proposed)

| Field / behaviour | Owner | Reviewer |
|-------------------|-------|----------|
| Content actions (`set-publication`, catalog-related) | Full | Visible |
| Student-linked actions (`review-payment`, `correct-registration`) | Full (actor, reason, studentId) | **Omit `studentId`** or replace with opaque token; keep action + time + actor |
| `create-staff` | Full (email in after_state today) | Deny viewing account-create events **or** show action only without email — **Owner decision #2** |
| before/after JSON blobs | As returned today | Strip student PII keys if present |

Until Owner decides #2, default proposal: Reviewer audit = content publication events only; exclude payment/correction/create-staff rows from reviewer overview payload.

### 2.4 Organizational ambiguity (do not silently change policy)

| Topic | Evidence today | Design stance |
|-------|----------------|---------------|
| May Reviewers ever publish? | UI copy implies reviewers “manage” publication; mutators ungated; no org doc in-repo granting Reviewer publish | **Default Deny**; Owner may override before implementation |
| May Reviewers verify payments? | Payments section available to any staff session; UI does not say Reviewer-only | **Default Deny** |
| May Reviewers correct stream/class? | Corrections section available to any staff session | **Default Deny** |
| Is email required on Corrections UI for Owner? | UI shows `fullName` + `email` | Keep email for Owner DTO; optional mask for Reviewer if Reviewer later gains a limited corrections view (not proposed now) |

---

## 3. API-by-API authorization matrix (proposed)

Deny by default. Unauthenticated → **401**. Authenticated but wrong role → **403**.

| Route | Method | Unauth | Owner | Reviewer | Server checks (proposed) |
|-------|--------|--------|-------|----------|---------------------------|
| `POST /api/register/admin/session` | POST | 401 on bad token | Issues Owner session | N/A (token path); email/password on this route stays **rejected** for Owner recovery purity | Keep current recovery-only behaviour |
| `POST /api/learn/staff/session` *(new, not activated until approved)* | POST | 401 | N/A | Issues Reviewer session | `authenticateStaff`; active; bump session; rate limit; generic errors |
| `DELETE /api/register/admin/session` **or** shared logout | DELETE | 200 clear / 401 | Allow | Allow | Bump version + clear cookie |
| `GET /api/learn/staff/overview` | GET | 401 | Allow (Owner DTO) | Allow (Reviewer DTO) | Session + role; shape DTO by role |
| `POST /api/learn/staff/publication` | POST | 401 | Allow | **403** | `requireLearnStaff('owner')` + sameOrigin + reason ≥10 + rate limit |
| `POST /api/learn/staff/payment` | POST | 401 | Allow | **403** | `requireLearnStaff('owner')` + sameOrigin + note ≥5 + rate limit |
| `POST /api/learn/staff/correction` | POST | 401 | Allow | **403** | `requireLearnStaff('owner')` + sameOrigin + reason ≥10 + rate limit |
| `POST /api/learn/staff/accounts` | POST | 401 | Allow | **403** | `requireLearnStaff('owner')` + sameOrigin + password rules + rate limit; refuse creating non-reviewer roles |

### 3.1 Proposed server helper (conceptual — not implemented yet)

```
requireLearnStaff(minRole: 'reviewer' | 'owner'):
  1. Open signed tejas_staff cookie (HMAC + expiry) — fail 401
  2. Resolve session version against tejas_staff_sessions — fail 401 if mismatch/expired
  3. If subject === 'recovery' → role = owner
  4. Else load tejas_learn_staff by id: must exist, active=true, role_name==='reviewer' → role = reviewer
     (inactive / missing → 401)
  5. If minRole === 'owner' && role !== 'owner' → 403
  6. Return { subject, role, actorLabel } for audit
```

**Never** read `role` from JSON body, query string, or custom headers.

### 3.2 Existing vs proposed auth flows

```
EXISTING
  Browser ──token──► POST /api/register/admin/session
                      ├─ reject email/password
                      ├─ tokenMatches(TEJAS_ADMIN_TOKEN)
                      └─ cookie subject=recovery
  Browser ──cookie─► Learn staff GET/POST
                      └─ staffAuthorised / staffIdentity only (no RBAC)

PROPOSED (after Owner approval + implementation)
  Owner:   token ──► same recovery session route (unchanged strength)
  Reviewer: email/password ──► NEW Learn staff session route only
  Both:    cookie ──► requireLearnStaff(...) on every Learn staff API
  UI:      hide denied mutators; API still enforces 403
```

---

## 4. Phase B — Reviewer authentication design (inactive until approved)

### 4.1 Keep Owner recovery separate
- Do **not** add email/password success path to `POST /api/register/admin/session`.
- That route remains Owner recovery + explicit rejection of email/password (preserves registration-admin owner model).
- Optional copy tweak later: “Owner recovery token” vs “Reviewer sign-in” on separate forms.

### 4.2 New route (proposed name)
`POST /api/learn/staff/session`  
`DELETE /api/learn/staff/session` (or reuse DELETE admin session for both subjects — **Owner decision #3**)

**POST behaviour:**
1. `sameOrigin` → else 403.
2. Rate limit e.g. `learn-staff-login:${clientKey}` **8 / 15 min** (align with recovery login).
3. Parse email/password only (ignore any `role` field).
4. `authenticateStaff(email, password)`:
   - unavailable → 503 generic.
   - null → **401** with generic `"The email or password was not accepted."` (no user enumeration).
   - account with `active !== true` → same generic 401.
5. `bumpStaffSession(account.id)` → session version.
6. `staffCookieHeader(createSessionValue(account.id, version))`.
7. Response body: `{ ok: true, identity: email, role: "reviewer" }` — **role is informational only**; server re-resolves on each request.
8. **Never** return `password_hash`, `password_salt`, or raw subject UUID if avoidable (UUID as subject inside HttpOnly cookie is OK).

### 4.3 Session properties
- Cookie: `tejas_staff`, HttpOnly, SameSite=Lax, Secure in production, 8h TTL (`SESSION_MS`) — reuse `lib/registration/auth.ts`.
- Subject for reviewers: staff UUID (already allowed by `createSessionValue` / `staffSessionVersion` UUID branch).
- Logout: bump session version + clear cookie → old cookies fail `sessionAllowed`.
- Inactive mid-session: on each `requireLearnStaff`, re-check `active`; if false → 401.

### 4.4 Activation gate
Reviewer login UI + route wiring ship **behind Owner approval**. Until then:
- Keep creating accounts Owner-only (after RBAC) **or** freeze create-account UI.
- Do not document a public reviewer login URL in Production.

### 4.5 Must not weaken Owner auth
- No shared password fallback.
- No accepting browser-supplied role=owner.
- Recovery token path remains timing-safe `tokenMatches` + separate subject.

---

## 5. Phase C — Student data minimization

### 5.1 Current consumers (`staff-console.tsx`)

| UI need | Fields used |
|---------|-------------|
| Overview payment snapshot counts | `payment[].status` only |
| Corrections list / search | `fullName`, `email`, `streamName`, `classLevel`, `payment` (bookId, status) |
| Payments list | `fullName`, `streamName`, `classLevel`, `payment` (bookId, status, amountInr); `student.id` for POST |
| Search haystack | name, email, stream, class, bookId, status |

**Not rendered but present in API today:** `mobile`, `parentName`, `schoolName`, `contentQa`, `streamId` (streamName shown).

### 5.2 Proposed overview student DTO

| Field | Owner | Reviewer | Rationale |
|-------|-------|----------|-----------|
| `id` | Yes | Yes (if any student-adjacent read remains) / omit if audit-only | Needed for Owner payment/correction POST |
| `fullName` | Yes | Yes (inventory context only if shown) | Corrections/payments identity |
| `email` | Yes | **No** (default) | Owner decision #4 — Reviewer inventory may not need email |
| `streamName` / `classLevel` | Yes | Yes | Display |
| `streamId` | Yes | Optional | Prefer server map from streamName; include for Owner correction forms |
| `payment[]` `{ bookId, status, amountInr }` | Yes | **status counts only** or omit detail | Reviewer overview cards can use aggregate counts without per-student rows |
| `mobile` | **Remove** | **Remove** | Not used in UI |
| `parentName` | **Remove** | **Remove** | Not used in UI |
| `schoolName` | **Remove** | **Remove** | Not used in UI |
| `contentQa` | Remove or Owner-only boolean | Remove | Avoid advertising QA accounts |

**Strong proposal:** Reviewer overview response **omits `students` array entirely**; provide aggregate payment counts + inventory/flags/audit(restricted) only. Owner keeps minimized `students` for Corrections/Payments.

### 5.3 Implementation touchpoints (later)
- `lib/portal/remote-store.ts` — `remoteStaffOverview` / `publicStudent` usage for staff
- `lib/portal/store.ts` — local `staffOverview` mapping
- `app/api/learn/staff/overview/route.ts` — pass role into overview builder
- `app/learn/staff/staff-console.tsx` — TypeScript types aligned to DTO
- **Do not log** student field values in tests or server logs

---

## 6. Phase D — Operational and UI improvements (design)

### 6.1 Logout
- Add **Sign out** control on authenticated Learn staff shell (`staff-console.tsx`).
- Call `DELETE` session endpoint; clear client overview state; show login form.
- After logout, any in-flight GET/POST must 401.

### 6.2 Environment labelling
- Detect Preview vs Production via existing deployment signals (e.g. `VERCEL_ENV`, host allowlist) — **server-provided** `environment: "preview" | "production"` on overview GET.
- Replace hard-coded “production database” strings in:
  - `app/learn/staff/page.tsx`
  - `staff-console.tsx` publication blurb + `window.confirm` text
- Preview: “This environment’s publication overlay / database.”
- Production: keep explicit Production warning.

### 6.3 Forms
- Disable submit while request in flight.
- On **success**: reset fields (publication, correction, payment, accounts).
- On **failure**: preserve field values; show `error` from API.
- Map 401 → “Sign in again.”; 403 → “You do not have permission for this action.”; 429 → “Too many attempts.”

### 6.4 Rate limiting (mutating Learn staff POSTs)
| Key | Limit (proposed) | Window |
|-----|------------------|--------|
| `learn-staff-login:${ip}` | 8 | 15 min |
| `learn-staff-mut:${subject}` | 30 | 15 min |
| `learn-staff-mut-ip:${ip}` | 60 | 15 min |

Reuse `rateLimit` in `lib/registration/http.ts` initially; document Vercel multi-instance limitation (same as current staff login) — Owner decision #5 if Redis/Upstash required before Production enablement of reviewer login.

### 6.5 Audit events (successful sensitive actions)
| Action | Actor | Required reason/note | Extra |
|--------|-------|----------------------|-------|
| set-publication | Owner actor label | yes | kind, id, before→after |
| review-payment | Owner | note | bookId, decision |
| correct-registration | Owner | reason | stream/class before→after |
| create-staff | Owner | fixed reason OK | email only (no password) |
| learn-staff-login | Reviewer email / recovery | — | success only; no password |
| learn-staff-logout | subject | — | optional |

Failures: log code + subject role, **not** passwords, tokens, or full student PII.

---

## 7. Exact source files / functions to change (implementation phase only)

| Area | Files / symbols |
|------|-----------------|
| Session crypto | `lib/registration/auth.ts` — reuse; no weakening |
| Staff gates | `lib/registration/staff.ts` — add `requireLearnStaff` / `learnStaffRole`; keep `isRegistrationOwnerSubject` for registration admin |
| Directory | `lib/registration/staff-directory.ts` — `authenticateStaff`, `createStaffAccount`, `staffSessionVersion`, `bumpStaffSession` |
| Owner login | `app/api/register/admin/session/route.ts` — keep recovery-only |
| Reviewer login (new) | `app/api/learn/staff/session/route.ts` *(new)* |
| Overview | `app/api/learn/staff/overview/route.ts`, `staffOverview`, `remoteStaffOverview` |
| Mutators | `app/api/learn/staff/publication/route.ts`, `payment/route.ts`, `correction/route.ts`, `accounts/route.ts` |
| UI | `app/learn/staff/staff-console.tsx`, `app/learn/staff/page.tsx` |
| Tests | `lib/registration/*.test.ts`, `lib/portal/portal.test.ts`, new Learn-staff authz tests |
| Docs | Update stale PR65 email-login claims after ship |

**Out of scope unless Owner expands:** school review dashboard, RLS policies, `tejas_admin_users`.

---

## 8. Phase E — Test matrix (required before implementation approval)

| # | Scenario | Expected |
|---|----------|----------|
| 1 | Unauthenticated GET `/api/learn/staff/overview` | **401** |
| 2 | Unauthenticated POST each mutator | **401** |
| 3 | Owner GET overview | **200**; Owner DTO fields only (no mobile/parent/school) |
| 4 | Owner POST publication / payment / correction / accounts (fixture) | **200** (or 400 validation); audit written |
| 5 | Reviewer GET overview | **200**; no forbidden PII; no/empty students per design; restricted audit |
| 6 | Reviewer POST publication | **403** |
| 7 | Reviewer POST payment | **403** |
| 8 | Reviewer POST correction | **403** |
| 9 | Reviewer POST accounts | **403** |
| 10 | Inactive reviewer login | **401** generic |
| 11 | Expired cookie | **401** |
| 12 | Revoked session (version bumped) | **401** |
| 13 | Forged body/header `role=owner` with reviewer cookie | **403** on mutators; role ignored |
| 14 | Self-promotion: reviewer create-staff or patch own `role_name` via API | **403** / no such API |
| 15 | Direct API mutator bypassing UI with reviewer cookie | **403** |
| 16 | Login rate limit exceeded | **429** |
| 17 | Mutator rate limit exceeded | **429** |
| 18 | Logout then GET overview | **401** |
| 19 | Overview DTO assertion | keys allowlist test (no mobile/parentName/schoolName) |
| 20 | Owner recovery login still works; email/password on **admin** session still rejected | **200** / **401** respectively |

Tests must hit **route handlers / requireLearnStaff**, not only CSS/`disabled` attributes.

---

## 9. Risks and rollback

| Risk | Mitigation | Rollback |
|------|------------|----------|
| Owner locked out if role helper bugs | Keep recovery subject short-circuit first in `requireLearnStaff`; Preview soak | Revert PR; recovery token path unchanged in design |
| Reviewer login expands attack surface | Separate route; rate limits; activate only after tests + Owner OK | Feature-flag or remove session route; leave accounts inert |
| Breaking Corrections UI by removing email | Owner DTO keeps email; Reviewer omits students | Restore field in Owner DTO only |
| In-memory rate limit ineffective on Vercel | Document; optional Upstash later | Limits still best-effort like today |
| Stale docs describing email on admin session | Update docs in same implementation PR | — |

---

## 10. Owner decisions (approved → implemented)

| # | Decision | Implementation |
|---|----------|----------------|
| 1 | Reviewer read-only; mutations **403** | `requireLearnStaffRequest(..., "owner")` on publication/payment/correction/accounts |
| 2 | Restricted Reviewer audit | `presentStaffAudit`: content `set-publication` only; `studentId` null |
| 3 | POST logout with server revocation | `POST /api/learn/staff/logout` (+ DELETE session compat) bumps session version and clears cookie |
| 4 | No `students[]` for Reviewers; drop mobile/parentName/schoolName for all roles | `presentStaffOverview` / `toStaffOverviewStudent` |
| 5 | Shared durable rate-limit if available; else existing store; no paid service | No durable store in repo → reuse in-memory `rateLimit` (same as Owner recovery); document multi-instance limit; fail closed on limit exceeded (429) |
| 6 | Separate Reviewer login; activate after tests; Preview OK | `POST /api/learn/staff/session` gated by `TEJAS_LEARN_STAFF_REVIEWER_LOGIN=1` |
| 7 | Owner remains recovery-token-only; no schema role expansion | Owner path unchanged; no SQL |

---

## 11. Implementation notes (Preview branch)

Exact modules: `lib/registration/learn-staff-auth.ts`, `lib/portal/staff-dto.ts`, Learn staff API routes under `app/api/learn/staff/*`, UI `app/learn/staff/*`, tests `lib/registration/learn-staff-rbac.test.ts`.

Production merge/deploy remains **blocked** until separate Owner authorization. See Preview QA report for evidence.

---

## 12. Phase close-out (design retained; implementation separate)

| Question | Answer |
|----------|--------|
| Design ready? | **DESIGN READY** |
| Implementation? | See `docs/LEARN-STAFF-RBAC-PREVIEW-QA-REPORT.md` |
| Any database or publication data changed? | **No** |
| Any Production action? | **No** |
| Next step | Owner review of Preview QA; separate approval required before merge/Production |
