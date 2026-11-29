# TEJAS — Production PAN Nullability Execution Report

**Status:** **STOPPED before write** — Production database credentials unavailable to the agent  
**When:** 2026-11-29  
**Authorized target:** `zapccpipwxduzlnvjdmy`  
**Denied:** `nbeslngnrsagarosuaab` (Preview)  
**PR #79:** not merged · **Production app:** not deployed · **No test rows** · **No backup/DR**

Owner explicitly authorized the reviewed PAN-nullability SQL on Production. Mandatory preflight + apply could not start because this environment has no usable Production DB URL.

---

## 1. Credential / access gate (sanitized)

| Source | Result |
|--------|--------|
| Vercel `production` env pull | Secret values written as `[SENSITIVE]` placeholders (12 secrets not pullable) |
| `.env.production.local` | No usable Supabase/DB keys |
| `.local-qa/prod-readonly/.env.production.pulled` | Key **names** include `SUPABASE_URL`, `SUPABASE_DB_URL`, service role — **values not usable** |
| Supabase SQL editor | Redirects to **sign-in** for `/project/zapccpipwxduzlnvjdmy/sql/new` |
| Service-role DDL APIs | Not used (and previously 401/404 even on Preview) |

**No Production connection was opened. No ALTER was executed.**

---

## 2. Mandatory preflight — not run

Required checks (blocked):

- Exact project identity `zapccpipwxduzlnvjdmy`
- `tejas_schools.pan` currently `NOT NULL`
- Constraint name `tejas_schools_pan_check` with original regex (no `IS NULL` clause)
- Aggregate NULL PAN count (values not selected)
- Confirm migration does not UPDATE existing PAN values (DDL-only by design)

**STOP rule:** do not apply if identity/schema/constraint differ — cannot evaluate until a Production SQL session exists.

---

## 3. Authorized SQL (ready; not executed)

File: `preview-sql/individual-pan-nullability/02-apply-production-authorized.sql`

```sql
begin;

alter table public.tejas_schools
  alter column pan drop not null;

alter table public.tejas_schools
  drop constraint if exists tejas_schools_pan_check;

alter table public.tejas_schools
  add constraint tejas_schools_pan_check
  check (pan is null or pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$');

commit;
```

This does **not** modify existing PAN values, registrations, payments, RLS, indexes (aside from constraint replace), or school form validation.

---

## 4. Owner resume options (choose one)

### Option A — Owner runs in Supabase SQL editor

1. Sign in → project **`zapccpipwxduzlnvjdmy`** (confirm URL ref).  
2. Run read-only `preview-sql/individual-pan-nullability/01-preflight-readonly.sql`.  
3. If preflight matches reviewed assumptions, run `02-apply-production-authorized.sql`.  
4. Re-run the occupancy + `is_nullable` + CHECK definition selects.  
5. Reply with sanitized results only, e.g.:

```text
Prod ref: zapccpipwxduzlnvjdmy
Preflight: pan NOT NULL=yes; check=tejas_schools_pan_check original; null_count=N; rows=R
Apply: success
Verify: is_nullable=YES; check allows null; rows unchanged; pan_present unchanged
```

### Option B — Provide Production DB URL to the agent (gitignored)

Create `.local-qa/prod-readonly/.env.production.supabase` (never commit):

```text
PRODUCTION_SUPABASE_URL=https://zapccpipwxduzlnvjdmy.supabase.co
PRODUCTION_SUPABASE_DB_URL=postgresql://postgres.zapccpipwxduzlnvjdmy:...@.../postgres
```

Then authorize: `Resume Production PAN SQL apply`.  
Agent script ready: `.local-qa/prod-pan-nullability-apply.mjs` (hard-refuses Preview; preflight → transaction apply → verify; no test inserts).

---

## 5. Strict stop compliance

| Action | Status |
|--------|--------|
| Production ALTER / migration | **Not executed** |
| Merge PR #79 | Not done |
| Production app deploy | Not done |
| Registrations / payments / accounts | Untouched |
| School PAN form validation | Untouched |
| Backup/DR | Untouched |
| Unrelated SQL | Not run |

**Waiting for Owner** to complete Option A or B before any Production schema write or PR merge/deploy.
