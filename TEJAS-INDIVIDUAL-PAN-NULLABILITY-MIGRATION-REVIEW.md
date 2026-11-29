# TEJAS — Individual PAN Nullability Migration Review

**Status:** DESIGN ONLY · **not executed** · not under `supabase/migrations/`  
**Companion app PR:** Preview-only branch `fix/individual-registration-pan-null` (blank PAN → SQL `null` + stage logs)  
**Production:** do not apply until explicit Owner approval after Preview proof

---

## 1. Intent

Allow `tejas_schools.pan` to be **NULL** for individual registrations (no school PAN collected).  
Preserve the existing format CHECK for **non-NULL** values: `^[A-Z]{5}[0-9]{4}[A-Z]$`.

School registrations still **require** a valid PAN in `readSchoolForm` / `parsePan`. This migration does not weaken that application rule.

---

## 2. Proposed SQL (Preview first)

Files (HOLD pack):

| File | Role |
|------|------|
| `preview-sql/individual-pan-nullability/01-preflight-readonly.sql` | SELECT-only constraint/index/aggregate occupancy |
| `preview-sql/individual-pan-nullability/02-apply-preview-only.sql` | DROP NOT NULL + replace CHECK |
| `preview-sql/individual-pan-nullability/03-rollback.sql` | Restore NOT NULL + original CHECK if no nulls |

Apply body:

```sql
alter table public.tejas_schools
  alter column pan drop not null;

alter table public.tejas_schools
  drop constraint if exists tejas_schools_pan_check;

alter table public.tejas_schools
  add constraint tejas_schools_pan_check
  check (pan is null or pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$');
```

No UPDATE/DELETE. No RLS change. No policy change. No index drop (`tejas_schools_pan_idx` remains valid for NULLs).

---

## 3. Existing records, constraints, indexes, code

| Item | Review |
|------|--------|
| Current column | `pan text not null check (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$')` (`20261031_tejas_registration.sql`) |
| Place-column migration (2026-11-03) | Did **not** relax PAN |
| Empty-string occupancy | Preflight counts `pan = ''` vs `null` (values not selected) |
| Unique on PAN | **None** (index only). Nulls will not collide. |
| FK/dependent tables | Principals/coordinators/registrations key off `tejas_schools.id`, not PAN |
| App `durablePan()` | `""` → `null`; valid format kept; invalid throws `(pan)` before INSERT |
| `panSeen` / school duplicate flag | Queries `pan=eq.{value}`; unused for individual (no PAN) |
| Staff export / maskPan | Already treat blank/non-format as masked placeholder |
| RLS | Enabled, no anon policies; service role used by server |

---

## 4. Compatibility

| Caller | After apply |
|--------|-------------|
| Individual insert (`pan: null`) | Succeeds **only if this SQL is applied** on that project |
| App PR **without** this SQL | Individual insert still **400** on CHECK/NOT NULL |
| This SQL **without** app PR | Individual still sends `""` → CHECK still fails |
| School insert with valid PAN | Unchanged |
| Rollback | Blocked if any `pan IS NULL` row exists (by design) |

**Both** the Preview app PR **and** Preview SQL apply are required for a successful individual save on durable Preview.

---

## 5. Safe sequence

1. Read-only preflight on the **intended** project (confirm URL ref).  
2. Apply `02` on **Preview only**.  
3. Confirm app Preview maps blank PAN to null (unit tests) then Owner fixture save **on Preview**.  
4. Production apply only after Owner approval, same preflight on `zapccpipwxduzlnvjdmy`.  
5. Deploy app that contains `durablePan` **with or immediately after** Production SQL (order: SQL first so a mixed window does not 400).

---

## 6. Rollback considerations

`03-rollback.sql` restores NOT NULL + original CHECK **only if zero NULL pans**. After real individual saves, rollback needs an Owner data decision (do not invent PANs). This review does **not** propose deleting those rows.

---

## 7. Risks

| Risk | Mitigation |
|------|------------|
| Apply on wrong project | Preflight `current_database` + dashboard URL ref check |
| App deploy before SQL | Individual remains 503/400 until SQL |
| Constraint name differs live | `DROP CONSTRAINT IF EXISTS tejas_schools_pan_check`; preflight lists actual names |
| Empty-string rows already stored | Preflight `pan_empty_string` count; app will not write `""` after `durablePan` |

---

## 8. Execution status

**Not executed** on Preview or Production as part of this review.
