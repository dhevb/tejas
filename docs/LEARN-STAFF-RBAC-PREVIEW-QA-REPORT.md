# Learn Staff RBAC — Preview QA Report

**Date:** 2026-12-01  
**Branch:** `security/learn-staff-rbac`  
**Implementation commit:** `9bb7c75`  
**Hosted QA against:** https://tejas-grce1u2md-dhe-projects.vercel.app (Preview target, Ready)  
**Branch alias (also live):** https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app  
**Production:** STRICT HOLD — no Production deploy, no merge  
**Database / SQL / migrations:** NONE  
**Publication / student / payment data:** No Production changes; Preview publication probe used a nonexistent id (HTTP 400); no real publication row updated  

---

## Final status

**PREVIEW PASS — READY FOR OWNER REVIEW**

Hosted Owner and Reviewer authentication QA completed on an isolated Preview deployment using a dedicated Preview Owner recovery credential (rotated for this QA; Production token untouched) and a dedicated Preview Reviewer test account stored only in gitignored `.env.preview`.

---

## Credential setup (safety)

| Check | Result |
|-------|--------|
| `.env.preview` gitignored | **Yes** (`.gitignore:9:.env*`) |
| Preview Supabase project | **Yes** (`nbeslngn…`) |
| Production recovery token used | **No** |
| Credentials printed / committed / screenshotted | **No** |
| Reviewer test account | Created/ensured via Owner `POST /api/learn/staff/accounts` on Preview only |

---

## Owner hosted QA

| Check | Expected | Actual |
|-------|----------|--------|
| Owner login | 200 + session cookie | **200**, role `owner`, cookie present |
| Overview | 200, role owner | **200**, `environment: preview`, 108 inventory rows |
| Inventory / Quality data present | rows + flags | **rowCount 108**, **flagCount 2** |
| Audit accessible | present | **auditCount 100** (Owner full) |
| Publication mutation authorized | not 401/403 | **400** (nonexistent id probe; authz passed) |
| Payment mutation authorized | not 401/403 | **400** (isolated nonexistent student id) |
| Correction mutation authorized | not 401/403 | **400** (isolated nonexistent student id) |
| Reviewer account create Owner-only | 200 or already-exists | **400 already exists** (account present) |
| Logout | 200 | **200** |
| Reuse old session | 401 | **401** |

---

## Reviewer hosted QA

| Check | Expected | Actual |
|-------|----------|--------|
| Reviewer login | 200, role reviewer | **200**, role `reviewer`, cookie present |
| Overview / inventory / quality | 200 | **200**, rowCount 108, flagCount 2 |
| `students[]` | empty | **studentCount 0** |
| Restricted audit | set-publication only; no studentId | **auditActions: ["set-publication"]**, `auditHasStudentId: false` |
| Publication API | 403 | **403** |
| Payment API | 403 | **403** |
| Correction API | 403 | **403** |
| Accounts API (with forged `role: owner`) | 403 | **403** (initial run flaked status 0; **retry PASS 403**) |
| Logout | 200 | **200** |
| Reuse old session | 401 | **401** |

---

## API-by-API matrix (hosted)

| Route | Unauth | Owner | Reviewer |
|-------|--------|-------|----------|
| `GET /api/learn/staff/overview` | **401** | **200** Owner DTO | **200** Reviewer DTO |
| `POST /api/learn/staff/publication` | 401 (prior) | **400** authz OK | **403** |
| `POST /api/learn/staff/payment` | 401 (prior) | **400** authz OK | **403** |
| `POST /api/learn/staff/correction` | 401 (prior) | **400** authz OK | **403** |
| `POST /api/learn/staff/accounts` | 401 (prior) | **400** already-exists / create path | **403** |
| `POST /api/learn/staff/session` | **401** bad creds | N/A | **200** |
| `POST /api/learn/staff/logout` | **200** clear | **200** revoke | **200** revoke |
| `POST /api/register/admin/session` | — | **200** Owner | email/password rejected (unchanged design) |

---

## Additional checks

| Check | Result |
|-------|--------|
| Inactive/unknown Reviewer login | **401** |
| Login rate limit | **429 observed** (`limitedCount: 11`) |
| PII minimization (Owner students) | Keys only: id, fullName, email, streamId, streamName, classLevel, payment — **no mobile/parentName/schoolName** |
| PII minimization (Reviewer) | **students: []**; audit studentIds absent |
| Desktop/mobile staff UI | Login surfaces render; Preview env label; Owner + Reviewer forms visible |
| Registration | **Closed** (`Registration status: Closed`, closed 1:00 PM IST 1 Dec 2026) |
| Learn catalog structure | Inventory **108 rows** (= 18 books + 90 mocks catalog). Preview publication overlay shows **0 of 18 / 0 of 90 published** (Preview DB overlay; **Production publication not accessed or changed**) |
| Sensitive values in report/logs/screenshots | **None** |

---

## Rate-limit notes

- In-memory `rateLimit` store (existing shared infrastructure); no paid service.  
- Hosted login hammering observed **429**.  
- Multi-instance limitation remains (same as Owner recovery login).

---

## Evidence artifacts (no secrets)

- Machine-readable hosted run: `docs/_rbac-hosted-qa-result.json` (local/untracked helper output; statuses only)  
- Accounts 403 retry: `docs/_rbac-accounts-403-retry.json`  

---

## Unresolved / notes for Owner

1. Preview publication overlay remains unpublished (0/18, 0/90) — expected for this Preview database; **not** a Production catalog change.  
2. A dedicated Preview Owner recovery token was rotated on Vercel **Preview only** for this QA; Production `TEJAS_ADMIN_TOKEN` was not modified. Owner may want to retain or rotate Preview token after review.  
3. Merge / Production deploy still **not authorized**.

---

## Safety close-out

| Check | Result |
|-------|--------|
| Merged to main | **No** |
| Production deploy | **No** |
| Production credentials used | **No** |
| SQL / migrations | **No** |
| Real student/payment/publication rows mutated | **No** (probes used nonexistent ids / account create for isolated reviewer only on Preview) |
| Source secrets in Git | **No** |

**Stop.** Production merge and deployment remain unauthorized pending separate Owner approval.
