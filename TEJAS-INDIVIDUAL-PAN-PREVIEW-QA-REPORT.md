# TEJAS — Individual PAN Nullability · Preview QA Report

**Status:** **PASS** (Preview-only)  
**When:** 2026-11-29  
**PR:** https://github.com/dhevb/tejas/pull/79 — **OPEN, not merged**  
**Preview app:** https://tejas-git-fix-individual-registration-pan-null-dhe-projects.vercel.app  
**Target:** `nbeslngnrsagarosuaab` (confirmed)  
**Production:** not contacted · not modified · no merge · no Production deploy · no backup/DR

Owner had already applied `preview-sql/individual-pan-nullability/02-apply-preview-only.sql` on Preview before this run.

---

## 1. Project identity

| Check | Result |
|-------|--------|
| Credential source | `.env.preview` → `PREVIEW_SUPABASE_*` only |
| Host | `nbeslngnrsagarosuaab.supabase.co` |
| Production deny | `zapccpipwxduzlnvjdmy` not used |
| Baseline `tejas_schools` count | **5** (matches Owner: 5 present / 0 null / 0 empty before fixture) |

---

## 2. `pan` nullability + CHECK

Direct `information_schema` SQL remains unavailable to the agent (no Preview DB URL; service-role SQL APIs 404/401). Verification used equivalent evidence:

| Evidence | Result |
|----------|--------|
| OpenAPI `tejas_schools.required` includes `pan`? | **No** (PostgREST reflection of DROP NOT NULL) |
| Insert `pan: null` then read back | **Succeeds**; stored value **`null`** |
| Insert `pan: ""` | **Rejected** (CHECK / 400) |
| Insert `pan: "not-a-pan"` | **Rejected** (CHECK / 400) |
| Owner-reported CHECK | `pan is null or pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$'` |

**Verdict:** Preview `pan` is nullable; non-NULL format CHECK preserved. Behavioral + OpenAPI evidence substitutes for the blocked `information_schema.columns.is_nullable` SELECT.

---

## 3. Fixture plan (reviewed before create)

| Item | Value |
|------|--------|
| Identity | School marker `SYNTH PANNULL QA School FIXA2BC DO-NOT-KEEP` + reference `TEJAS-2026-SYNTHPANNULLQAFXA2BC` |
| Data class | Synthetic Preview-only (no real student/school/payment/PAN/PII) |
| Create path | Preview HTTP preferred; **Vercel Deployment Protection** returned HTML login → **durable service-role mirror** using `durablePan("") → null` |
| Cleanup | Exact IDs + marker + reference only; never the baseline 5 schools |

Plan artifact (gitignored): `.local-qa/individual-pan-preview-fixture-plan.json`

---

## 4. Blank-PAN individual fixture

| Check | Result |
|-------|--------|
| Create | **201** via durable mirror |
| Saved `tejas_schools.pan` | **`NULL`** |
| Registration complete | 1 registration, 1 student, 1 stream (TEJAS English), 1 payment ₹150, 1 ebook row, 1 file, 1 audit, 0 book orders, principal + coordinator |
| Duplicates / partials | **None** (single reference row) |
| School count during fixture | 5 → **6** → 5 after cleanup |

---

## 5. Invalid PAN + school PAN requirement

| Check | Result |
|-------|--------|
| `durablePan("not-a-pan")` | Throws (rejected before insert) |
| DB invalid PAN insert | Rejected |
| `parsePan` invalid | `null` |
| `readSchoolForm` blank PAN | Rejected (`errors.pan` set; no value) |

---

## 6. Fees (unchanged)

| Rule | Result |
|------|--------|
| Individual 1 stream | ₹150 total, school share **0**, payable ₹150 |
| Individual 2 streams | ₹300 / 0 / 300 |
| School 1 stream | ₹150 gross, ₹30 school, ₹120 TEJAS |
| School 2 streams | ₹300 / ₹60 / ₹240 |
| Constants | `FEE_TOTAL=150`, `FEE_SCHOOL=30`, `FEE_TEJAS=120` |

---

## 7. Cleanup

| Check | Result |
|-------|--------|
| Fixture registrations left | **0** |
| Marker schools left | **0** |
| Final school count | **5** (baseline restored) |

---

## 8. Residual notes / risks

1. **Preview HTTP path not exercised end-to-end** — Vercel Deployment Protection blocked unauthenticated POST to the Preview deployment. Durable mirror proved schema + `durablePan` null mapping on the same Preview project.
2. **`information_schema` not queried literally** — OpenAPI required-list + behavioral null insert used instead. Owner may optionally paste `is_nullable` from SQL editor for belt-and-suspenders.
3. **Preview place columns remain NOT NULL** (`state_name`, `district`, `city`, `pin_code`, `affiliation_board`). The HTTP individual form still sends empties → SQL null for those fields. That is **separate** from PAN nullability; fixture used synthetic place values so the PAN test was isolated. Confirm whether Production place columns are already nullable before Production release of the app-only path.
4. **Do not merge PR #79 or deploy Production** until Owner explicitly approves the Production SQL + app release sequence.

---

## Release gate

| Action | Status |
|--------|--------|
| Preview SQL (Owner) | Applied (prior to this QA) |
| Preview QA (this report) | **PASS** |
| Merge PR #79 | **Not done — waiting** |
| Production SQL / deploy | **Not done — waiting** |

**Stopped for Owner Production (or next Preview HTTP) approval.**
