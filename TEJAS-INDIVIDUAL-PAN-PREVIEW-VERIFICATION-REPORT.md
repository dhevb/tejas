# TEJAS — Individual PAN Nullability · Preview Verification Report

**Status:** **STOPPED** after read-only preflight — Preview SQL apply path unavailable  
**When:** 2026-11-29 (UTC)  
**PR:** https://github.com/dhevb/tejas/pull/79 — **OPEN, not merged**  
**Preview app:** https://tejas-git-fix-individual-registration-pan-null-dhe-projects.vercel.app  
**Target project (confirmed):** `nbeslngnrsagarosuaab`  
**Production:** not contacted · not modified · PR not merged · no backup/DR work

---

## 1. Read-only preflight (COMPLETED)

| Check | Result |
|-------|--------|
| Credential source | Local `.env.preview` → `PREVIEW_SUPABASE_*` only |
| Host allowlist | `nbeslngnrsagarosuaab.supabase.co` |
| Production deny | `zapccpipwxduzlnvjdmy` not used |
| REST identity | `HEAD /rest/v1/tejas_schools` → **200**, count **5** |
| OpenAPI `tejas_schools.pan` | present, **required**, **not nullable**, type string |
| SQL via service role | **Unavailable** — `pg-meta` 404, `/pg/query` 404, Management API 401 |
| Preview Vercel env | Has `SUPABASE_URL` + service role; **no** `SUPABASE_DB_URL` on Preview |
| Supabase SQL editor | Requires Owner sign-in (dashboard redirected to `/sign-in`) |
| DDL RPC | None (no pan/schema/sql/migrate RPCs) |

Artifacts (gitignored):  
`.local-qa/individual-pan-preview-preflight.json`  
`.local-qa/individual-pan-preview-constraint-probe.json`

### Constraint probe (no durable rows)

Full required school columns supplied; only `pan` varied. Marker rows cleaned (count before/after = 0).

| Attempt | HTTP | Postgres code | Meaning |
|---------|------|---------------|---------|
| `pan: null` | 400 | **23502** | NOT NULL (matches review assumption) |
| `pan: ""` | 400 | **23514** | CHECK failed (matches format CHECK assumption) |

**Schema matches the reviewed assumptions** for PAN: NOT NULL + format CHECK. No unexpected leftover probe rows.

---

## 2. Apply Preview SQL (BLOCKED — STOP)

Reviewed apply file: `preview-sql/individual-pan-nullability/02-apply-preview-only.sql`

**Not executed.** No DDL path is available to this agent with current Preview credentials:

- Service-role REST cannot run `ALTER TABLE`
- No Preview database URL in Vercel Preview env or `.env.preview`
- Management API rejects service-role JWT
- Supabase dashboard is not authenticated in this session

Per Owner gate: **STOP when SQL cannot be safely applied with confirmed tooling.**

---

## 3–7. Deferred (depend on SQL apply)

| Step | Status |
|------|--------|
| 3. Verify schema / CHECK after apply | **Not run** |
| 4. Synthetic blank-PAN individual fixture | **Not run** |
| 5. Verify PAN NULL + complete registration + no orphans | **Not run** |
| 6. Invalid PAN / school PAN requirement (live Preview) | **Not run** against durable Preview DB (unit coverage already on PR #79) |
| 7. Cleanup synthetic fixture | **N/A** — no fixture created |
| 8. This report | **Recorded** |

---

## Evidence summary (sanitized)

- Identity: **confirmed** `nbeslngnrsagarosuaab`
- Pre-apply PAN: **NOT NULL** + CHECK rejects empty string
- Schools in Preview: **5** (aggregate only; no names/PAN logged)
- PR #79 / Production / payments / real registrations: **untouched**

---

## Owner action required to resume

Choose **one** Preview-only path (never Production `zapccpipwxduzlnvjdmy`):

**Option A — Owner runs SQL in dashboard**  
1. Sign in to Supabase → project **`nbeslngnrsagarosuaab`** (confirm URL ref).  
2. Run read-only `preview-sql/individual-pan-nullability/01-preflight-readonly.sql`.  
3. Run apply `preview-sql/individual-pan-nullability/02-apply-preview-only.sql`.  
4. Reply: `Preview PAN SQL applied on nbeslngnrsagarosuaab` (no secrets).

**Option B — Provide Preview DB URL locally**  
Add to gitignored `.env.preview` only:

```text
PREVIEW_SUPABASE_DB_URL=postgresql://postgres.nbeslngnrsagarosuaab:...@...pooler.../postgres
```

(Must resolve to Preview ref only.) Then authorize the agent to continue steps 2–7.

After either path, the agent will: re-verify CHECK, run one synthetic blank-PAN individual fixture on Preview, verify `pan IS NULL`, test invalid/school PAN without extra rows, clean up the fixture, and update this report.

---

## Remaining risks

1. Until Preview SQL is applied, PR #79 Preview app still cannot persist blank-PAN individuals (NOT NULL / CHECK).  
2. App + SQL are both required; do not merge #79 or deploy Production yet.  
3. Do not put Production `SUPABASE_DB_URL` into Preview tooling.
