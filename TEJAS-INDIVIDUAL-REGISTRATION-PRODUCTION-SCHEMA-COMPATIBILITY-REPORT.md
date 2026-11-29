# TEJAS — Individual Registration · Production Schema Compatibility Audit

**Mode:** READ-ONLY · no SQL executed · no Production writes · no merge · no deploy · no backup/DR  
**When:** 2026-11-29  
**PR #79:** OPEN / UNMERGED (Preview PAN QA PASS)  
**Production ref:** `zapccpipwxduzlnvjdmy`  
**Preview ref (contrast only):** `nbeslngnrsagarosuaab`

**Live Production OpenAPI/SQL probe:** blocked in this environment (local Production env placeholders only). Schema evidence is from committed migrations, held-migration apply notes, prior Production diagnostic, and current application code. Owner should confirm nullability with a read-only `information_schema` SELECT before Production SQL apply.

---

## 1. Save path (what individual registration sends)

```
POST /api/register/individual
  → readIndividualForm
  → individualSchool / individualStudent / fee
  → saveRegistration → insertRegistration (durable)
```

`prepareStoredRecord` forces `representative_* = null` and `principalDesignation = "Principal"` before inserts.

Empty strings are converted with `value || null` (or `?? null` / `durablePan`) as noted below. **There is no Production column named `district_name`** — the column is `district`.

---

## 2. Field-by-field matrix — `tejas_schools` (first insert; current Production failure point)

| App field → DB column | Individual value after mapping | Sent as | Production constraint (evidence) | Compatible after PR #79 app only? | Compatible after PR #79 app + PAN-null SQL? |
|----------------------|--------------------------------|---------|-----------------------------------|-----------------------------------|---------------------------------------------|
| `schoolName` → `school_name` | Form school name (≥3) | non-null text | `NOT NULL` + `char_length(btrim(...)) >= 3` (`20261031`) | Yes | Yes |
| `schoolAddress` → `school_address` | `"Individual student registration"` (31 chars) | non-null text | `NOT NULL` + length ≥ 10 (`20261031`) | Yes | Yes |
| `state` → `state_name` | `""` → **`null`** | NULL | Originally `NOT NULL`; **held `20261103_optional_school_place.sql` notes Applied 2026-11-03 → DROP NOT NULL** | Yes *if* 20261103 live | Yes *if* 20261103 live |
| `district` → `district` | `""` → **`null`** | NULL | Same as state (20261103) | Yes *if* 20261103 live | Yes *if* 20261103 live |
| `city` → `city` | `""` → **`null`** | NULL | Same as state (20261103) | Yes *if* 20261103 live | Yes *if* 20261103 live |
| `pin` → `pin_code` | `""` → **`null`** | NULL | 20261103: nullable + `CHECK (pin_code is null or ~ '^[1-9][0-9]{5}$')` | Yes *if* 20261103 live | Yes *if* 20261103 live |
| `pan` → `pan` | `""`; **PR #79 `durablePan` → `null`** (today Prod still gets `""` until deploy) | NULL (post-#79) | **`NOT NULL` + `CHECK (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$')`** (`20261031`); place migration did **not** relax PAN | **No** — NULL or `""` both fail today | **Yes** if CHECK becomes `(pan is null or pan ~ …)` |
| `panHolder` → `pan_holder` | `null` | NULL | `CHECK (pan_holder is null or in ('school','authorised-staff'))` (`20261031` / `20261119`) | Yes | Yes |
| `panDuplicate` → `pan_duplicate` | `false` | boolean | `NOT NULL DEFAULT false` | Yes | Yes |
| `schoolEmail` → `school_email` | student email | non-null | `NOT NULL` | Yes | Yes |
| `schoolMobile` → `school_mobile` | student mobile (validated `^[6-9]…`) | non-null | `NOT NULL` + mobile CHECK | Yes | Yes |
| `affiliationBoard` → `affiliation_board` | `""` → **`null`** | NULL | 20261103 DROP NOT NULL | Yes *if* 20261103 live | Yes *if* 20261103 live |
| `affiliationNumber` → `affiliation_number` | `null` | NULL | nullable (`20261031`) | Yes | Yes |
| `schoolCategory` → `school_category` | `"Other recognised school"` | non-null | `NOT NULL` | Yes | Yes |
| `previousParticipation` → `previous_participation` | `false` | boolean | additive column (nullable in DDL; value provided) | Yes | Yes |
| `previousReference` → `previous_reference` | `null` | NULL | nullable | Yes | Yes |
| reps → `representative_name` / `representative_designation` | forced **`null`** | NULL | additive nullable | Yes | Yes |
| (DB) `created_at` | default `now()` | default | `NOT NULL DEFAULT now()` | Yes | Yes |

**Contrast — Preview:** place/`affiliation_board` were still **NOT NULL** during Preview QA (fixture filled synthetics). Production is **documented** as having 20261103 applied; that must be reconfirmed before release.

---

## 3. Subsequent tables (individual path)

### `tejas_principals`

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `school_id` | new school id | PK/FK → schools | OK after school insert |
| `full_name` | parent name | `NOT NULL` | OK |
| `mobile` | student mobile | `NOT NULL` + mobile CHECK | OK |
| `email` | student email | `NOT NULL` | OK |
| `designation` | forced `"Principal"` | `NOT NULL` | OK |

### `tejas_coordinators`

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `school_id` | school id | PK/FK | OK |
| `full_name` / `mobile` / `email` | parent / mobile / email | NOT NULL (+ mobile CHECK) | OK |
| `designation` | `"Parent / Guardian"` | `NOT NULL` | OK |

### `tejas_registrations`

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `school_id` | school id | `NOT NULL` FK | OK |
| `reference` | `TEJAS-2026-…` | `NOT NULL UNIQUE` | OK |
| `status` | `"awaiting_payment"` | `NOT NULL` text (no enum CHECK in migration) | OK |
| `record_snapshot` | full JSON record | additive jsonb (live present per 2026-11-01 note) | OK |
| `created_at` | default | default | OK |

### `tejas_students` (one row)

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `registration_id` | reg id | FK | OK |
| `full_name`, `class_label` | form | `NOT NULL` | OK |
| `section_name`, `roll_number` | form or `"-"` | `NOT NULL` | OK (never empty string from reader) |
| `date_of_birth` | `isoDate(DD-MM-YYYY)` → `YYYY-MM-DD` | `date NOT NULL` | OK if DOB validated |
| `parent_*` | form | `NOT NULL` | OK |

### `tejas_registration_streams`

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `student_id` | student id | PK part / FK | OK |
| `stream_name` | official names via `streamById` | CHECK in (English, Mathematics, Future Tech) | OK |

### `tejas_payments`

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `registration_id` | reg id | FK | OK |
| `status` | `awaiting_payment` | `NOT NULL` | OK |
| `mode`, `paid_on`, `payer_name` | `null` | nullable | OK |
| `transaction_reference` | `null` | unique; Postgres allows multiple NULLs | OK |
| `amount_due` | `streams × 150` | `NOT NULL` + `>= 0` | OK |
| `review_note` | `null` | nullable | OK |
| `history` | pending note array | jsonb `NOT NULL DEFAULT '[]'` | OK |

### `tejas_book_orders`

**Not inserted** (printed books = 0). No risk.

### `tejas_ebook_access`

| Column | Individual send | Constraint | Risk |
|--------|-----------------|------------|------|
| `registration_id` | reg id | PK/FK | OK |
| `student_count` | `0` | `>= 0` | OK |
| `amount` | `0` | `>= 0` | OK |
| `activated` | `false` | `NOT NULL DEFAULT false` | OK |

### Storage + `tejas_registration_files`

| Item | Individual send | Constraint | Risk |
|------|-----------------|------------|------|
| Bucket | `tejas-registration-files` | private; allows `text/csv` (held additive) | OK if bucket live |
| Object | `{reference}/upload.csv` | dummy CSV bytes | OK |
| `byte_size` | `upload.length` | `> 0` and `<= 10MB` | OK (payload non-empty) |

### `tejas_payment_proofs`

**Skipped** (`receipt: null`). OK.

### `tejas_audit_logs`

| Column | Send | Risk |
|--------|------|------|
| `registration_id`, `actor=school`, `action_name=registration_submitted`, `note=status` | all present | OK |

### `tejas_idempotency`

| Column | Send | Risk |
|--------|------|------|
| `idempotency_key`, `payload_hash`, `reference` FK to registrations.reference | after registration exists | OK |

---

## 4. School-registration validation (must not weaken)

| Rule | Individual | School form (`readSchoolForm`) |
|------|------------|--------------------------------|
| PAN | Not collected; blank → SQL NULL after #79 + SQL | **Required** via `parsePan`; blank/dummy rejected |
| PAN holder | `null` | Required `school` / `authorised-staff` |
| Place / affiliation | Omitted → NULL | Collected on school form (address required; place may be optional in UI depending on release) |
| Fee | ₹150/stream, school share **0** | ₹150/stream, ₹30 school + ₹120 TEJAS |

**Recommendation:** Keep school `parsePan` / holder checks unchanged. Production PAN-null SQL must use `CHECK (pan is null or pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$')` so school-supplied PANs remain format-enforced.

---

## 5. Incompatibilities that can still 400/503 after PAN app fix alone

| # | Issue | Severity | Notes |
|---|--------|----------|-------|
| A | `pan` still `NOT NULL` + format CHECK on Production | **Blocker** | App sending `null` fails until Production PAN-null SQL; without app, `""` still fails CHECK |
| B | Place / `affiliation_board` still `NOT NULL` if `20261103` **not** actually live | **Blocker if true** | Individual sends NULL for state/district/city/pin/affiliation_board. File claims Applied 2026-11-03; **reconfirm** |
| C | Preview ≠ Production place nullability | Operational | Preview still NOT NULL on place; Production expected nullable. Do not treat Preview place behavior as Production proof |
| D | Storage bucket missing / MIME reject | Low (later stage) | Would fail after school insert; compensation would roll back |
| E | `record_snapshot` / history columns missing | Low | Prior live inspect said present |
| F | Weakening school PAN validation | Out of scope / forbidden | Not proposed |

No other CHECKs on principals/coordinators/students/streams/payments look incompatible with the individual payload once (A) and (B) are cleared.

---

## 6. Recommended minimal Production fix (design only — not executed)

### Ordered sequence

1. **Read-only Production preflight** (Owner SQL editor on `zapccpipwxduzlnvjdmy` only):

```sql
select column_name, is_nullable, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'tejas_schools'
  and column_name in ('pan','state_name','district','city','pin_code','affiliation_board','pan_holder');

select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.tejas_schools'::regclass
  and pg_get_constraintdef(oid) ilike '%pan%';
```

Expect: place/affiliation `YES`; `pan` still `NO` until step 2; pan CHECK without null-or clause.

2. **Apply Production PAN-nullability SQL** (same body as reviewed Preview pack):

```sql
alter table public.tejas_schools alter column pan drop not null;
alter table public.tejas_schools drop constraint if exists tejas_schools_pan_check;
alter table public.tejas_schools
  add constraint tejas_schools_pan_check
  check (pan is null or pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$');
```

Do **not** change school form validation. Do **not** nullify place constraints if they are already nullable.

3. **Then** merge/deploy PR #79 (`durablePan` + staged diagnostics). Prefer **SQL before app** so a mixed window does not 400 on NULL pan.

4. If preflight shows place columns still `NO`: **stop** — apply/verify `20261103_optional_school_place.sql` (or equivalent) before relying on individual NULL place fields. Do not invent fake place/PAN values in the individual path as a Production workaround without Owner product approval.

### Minimal app change already in PR #79

- Blank PAN → SQL `NULL` (`durablePan`)
- Invalid PAN still rejected in app before insert
- Public error remains generic; logs stage-only

No further app schema weakening is required for compatibility **if** Production place nullability is confirmed and PAN-null SQL is applied.

---

## 7. Verdict

| Question | Answer |
|----------|--------|
| Can individual satisfy Production schema **today**? | **No** — `pan` NOT NULL + CHECK blocks blank PAN at step 1 |
| Can individual satisfy Production **after PR #79 app only**? | **No** — NULL pan still blocked by NOT NULL |
| Can individual satisfy Production **after PR #79 + PAN-null SQL**, assuming 20261103 place migration is live? | **Yes** (remaining stages look compatible) |
| Does school PAN validation need weakening? | **No** |
| Highest residual uncertainty | Live confirmation that Production place/`affiliation_board` are nullable |

---

## 8. Strict stop

- No SQL/migrations executed  
- No test registrations / no Production data changes  
- PR #79 not merged  
- No Production deploy  
- No backup/DR work  
- No secrets, student data, PAN values, or payment details printed  

**Waiting for Owner approval** of Production preflight results and release sequence before any Production change.
