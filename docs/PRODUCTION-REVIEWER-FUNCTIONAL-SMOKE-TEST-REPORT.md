# TEJAS — G4-B Production Reviewer Functional Smoke Test Report

| Field | Value |
| --- | --- |
| Date (IST) | 2026-12-02, run window 18:44:16–18:44:35 IST |
| Authorization | Owner-approved G4-B: tests **T1, T2, T3, T4, T9 only** (plan: `docs/PRODUCTION-LEARN-STAFF-RBAC-SMOKE-TEST-PLAN.md`) |
| Target | Production `https://tejas.dhe.org.in` |
| Deployment under test | `dpl_5BU5xGTFUTY78poL4zx9f6YvLNoA` (`tejas-c30dxb6lt-dhe-projects.vercel.app`), target `production`, **Ready**, created 2026-12-02 17:55:18 IST; alias `tejas.dhe.org.in` verified on this deployment before the run |
| Test identity | Dedicated account `reviewer-smoke-test@tejas.dhe.org.in` (role `reviewer`). Credentials were loaded from the local git-ignored `.env.production.local` into process memory only; never printed, logged, or stored in this report |
| Not used | Owner recovery token/session, any real staff/student account (all prohibited actions were avoided) |

Evidence policy: only HTTP status codes, role strings, response **key names**, counts, region
codes, and timestamps are recorded. No cookies, passwords, tokens, response bodies, or PII
appear anywhere in this report. The raw overview body was scanned in memory and discarded.

---

## Preflight verification

| Check | Result |
| --- | --- |
| Test definitions, routes, expected statuses | Confirmed from `docs/PRODUCTION-LEARN-STAFF-RBAC-SMOKE-TEST-PLAN.md` §2–§3 and `docs/PRODUCTION-G2-G3-RECONCILIATION.md` |
| `tejas.dhe.org.in` on a READY deployment | ✅ Alias is attached to `dpl_5BU5xGTFUTY78poL4zx9f6YvLNoA` (Ready, production) |
| Reviewer flag in this deployment | The G2 flag was added to Production env at ~17:47 IST; this deployment was created at **17:55:18 IST**, after the flag, so the flag is bound into it. Behaviourally confirmed by T1 returning 200 (flag-off would return 503) |
| Blocked/ambiguous tests | None — all five authorized tests had clear plan definitions and safe procedures |

## Results summary

| Test | Result |
| --- | --- |
| T1 — Reviewer login succeeds | ✅ **PASS** |
| T2 — Reviewer read-only overview | ✅ **PASS** |
| T3 — No student PII in Reviewer response | ✅ **PASS** |
| T4 — Reviewer mutation attempts denied (×4) | ✅ **PASS** |
| T9 — Login rate-limit behaviour | ✅ **PASS** |
| Session cleanup (logout + old-cookie rejection) | ✅ **PASS** |
| STOP conditions triggered | None |

Tests outside the G4-B authorization — **not executed**:

| Test | Status |
| --- | --- |
| T5 — Owner recovery login succeeds | **NOT RUN** (not authorized in G4-B) |
| T6 — Owner logout invalidates the old session | **NOT RUN** (not authorized in G4-B) |
| T7 — Revocation holds across server instances | **NOT RUN** (not authorized in G4-B) |
| T8 — Redis outage / failure handling is fail-closed | **NOT RUN** (plan assigns evidence-review only; never executed against Production) |

## Per-test evidence

### T1 — Reviewer login succeeds ✅ PASS

- `POST /api/learn/staff/session` at 18:44:16 IST (dedicated test credentials, same-origin)
- Observed: **HTTP 200**, body role `"reviewer"`, `tejas_staff` session cookie issued
- Expected: 200 + `role:"reviewer"` + cookie → **match**
- This also proves behaviourally that the G2 flag (`TEJAS_LEARN_STAFF_REVIEWER_LOGIN=1`) is
  effective in deployment `dpl_5BU5…`: with the flag off, this route returns 503 before
  credential checks.

### T2 — Reviewer read-only overview ✅ PASS

- `GET /api/learn/staff/overview` at 18:44:18 IST with the T1 session cookie
- Observed: **HTTP 200**
- Response top-level key names (values not recorded): `audit`, `capabilities`, `environment`,
  `flags`, `ok`, `paymentSummary`, `role`, `rows`, `students`

### T3 — Reviewer receives no student PII ✅ PASS

Offline in-memory scan of the T2 response (body discarded afterwards):

| Check | Observed |
| --- | --- |
| `students` is an empty array | ✅ `[]` |
| Forbidden-key scan (recursive; token match on `password`, `passwd`, `hash`, `salt`, `secret`, `mobile`, `phone`, `parent`, `pan`, `dob`, `birth`, `address`) | **0 hits** |
| Audit array present | Yes, with **0 entries** in this response, so the audit key-subset rule (keys ⊆ `{action, at, id}`) is satisfied (vacuously for this run) |

No student PII or forbidden field was observed. **PASS.**

### T4 — Reviewer mutation attempts denied ✅ PASS

All four attempts used the Reviewer cookie and dummy/example values only (all-zero UUID,
throwaway `example.test` address). The owner gate runs before any handler, so no write can occur.

| Attempt | Route | HTTP status |
| --- | --- | --- |
| publication | `POST /api/learn/staff/publication` | **403** |
| payment | `POST /api/learn/staff/payment` | **403** |
| correction | `POST /api/learn/staff/correction` | **403** |
| accounts | `POST /api/learn/staff/accounts` | **403** |

All four returned the expected 403. No non-403 response occurred, so no STOP was triggered and
no record was created, updated, or deleted. **PASS.**

### T9 — Rate-limit behaviour ✅ PASS

Run **last**, from the single operator IP, using bogus credentials (`qa-smoke-*@example.test`).
Attempts stopped at the first 429 (the prescribed limit was not exceeded):

| Attempt sequence (bogus logins) | Statuses |
| --- | --- |
| 8 attempts | `401, 401, 401, 401, 401, 401, 401, 429` |

- The 429 arriving on the 8th bogus attempt is consistent with the shared login limit
  (8 / 15 min / IP) given T1 had already consumed one unit from the same IP in the same window.
- No bogus attempt returned 200 or 503 → no abort condition. Redis-backed limiting is behaving
  as designed in Production. **PASS.**
- Side effect: the operator IP's login bucket is exhausted for up to 15 minutes (self-healing
  TTL). No staff member uses this operator connection; no other IP is affected.

## Server-instance evidence

All responses in the run were served from Vercel region **`bom1`** (recorded from
`x-vercel-id` region prefixes; full header values and instance IDs were not retained, per the
evidence policy). No cross-instance test (plan T7) was in scope for G4-B.

## Session cleanup ✅ PASS

| Step | Observed |
| --- | --- |
| `POST /api/learn/staff/logout` with the test session cookie | **200** |
| `GET /api/learn/staff/overview` reusing the old (pre-logout) cookie | **401** |

The test session is terminated and the old cookie is invalid. Only the dedicated test session
was logged out; no Owner session existed or was touched.

## Side effects (complete list)

1. One Reviewer session created for the dedicated test account (T1) and revoked at cleanup
   (logout 200; old cookie rejected with 401). The logout/session-version mechanics invalidate
   only the test account's sessions.
2. Login rate-limit counter keys (`tejas:learn-staff:rl:login:*`, app-owned, ≤15 min TTL) were
   incremented for the operator IP; the bucket self-heals by TTL expiry. No Redis key was
   written, read, or deleted directly by the operator.
3. Normal application audit/log lines for the test sign-in/logout may exist server-side; these
   are expected system records and were left untouched.
4. **No** registration, payment, student, school, or content record was created, updated, or
   deleted (T4 was denied at the RBAC gate, before any handler).
5. **No** changes to Production environment variables, database/SQL, Git, PRs, or deployments.
   No deployment was triggered, promoted, cancelled, or rolled back by this run.
6. The local test script was deleted after the run; credentials remained in process memory
   only and were discarded with the process.

## Conclusion

**G4-B result: T1 ✅, T2 ✅, T3 ✅, T4 ✅, T9 ✅, cleanup ✅ — 5/5 authorized tests PASS, no
STOP condition triggered.**

Production Reviewer access on deployment `dpl_5BU5xGTFUTY78poL4zx9f6YvLNoA` behaves exactly as
designed: the dedicated Reviewer can log in (G2 flag effective), read the PII-free overview,
is denied all four mutations with 403, is protected by the shared Redis login rate limit, and
its session is cleanly revocable.

Open Owner decisions (not acted on here): disposition of the still-active dedicated test
account now that the flag is live, and any future test phases (T5–T8 were **not** part of this
authorization and were not run).

**STOP — G4-B complete. The test run itself took no commit, PR, merge, deployment, or further
Production action. This report is submitted separately as a documentation-only change.
Awaiting Owner review.**
