# TEJAS — Post-Publication Owner Review Report (PR #78)

**Date:** 2026-11-29  
**Mode:** Documentation reconciliation · Preview-first · stop for final Owner release approval  
**PR:** [#78](https://github.com/dhevb/tejas/pull/78) · **Draft** · OPEN · base `main`  
**Branch:** `feat/learn-staff-ui-redesign`

---

## Release identity (reconciled)

### Owner review freeze tip = Current PR HEAD (named for release approval)

| Field | Value |
|-------|-------|
| Full SHA | `893e8f98f6e41a245c991f09660c62e552619376` |
| Short | `893e8f9` |
| Binding Preview deploy | `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` |
| Preview URL | `https://tejas-cjswe4prt-dhe-projects.vercel.app` |
| PR state | **Draft** (not merged, not approved for Production) |

Later commits on this branch that only edit this report are **documentation trail** and do not change application behavior. Owner freeze for Preview evidence remains `893e8f9` / `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ`.

### Commit chain (identify separately)

| Commit | Role |
|--------|------|
| `581db3761fd7802ae1a9263d46762d1a4cb7e17a` (`581db37`) | **Implementation** — redesign `/learn/staff` into sectional Learning Content Management dashboard |
| `ee20941ecfaaa61603caf3b660a902a4273e5c96` (`ee20941`) | **Correction** — remove stale `english-mathematics-absent` catalog quality note; keep genuine flags; portal test guards |
| `893e8f98f6e41a245c991f09660c62e552619376` (`893e8f9`) | **Documentation** — owner-review report tip note · **Owner-named Current PR HEAD / freeze tip** |
| `d7e38379e807d6560274d22cecfa5e33f0c656d3` (`d7e3837`) and any subsequent docs-only tips | **Documentation trail** — release documentation reconciliation of this file only (no application code) |

### Preview deployments

| Deployment | Role | Notes |
|------------|------|-------|
| `dpl_JDtK8R42PijgEuuQUYy2MeBdxfZp` | **Initial UI-only Preview** | Built from `581db37` staff redesign; older / superseded for Owner review |
| `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` | **Latest Preview for freeze tip `893e8f9`** | Owner review target deploy · URL below |
| Latest Preview URL | `https://tejas-cjswe4prt-dhe-projects.vercel.app` | Hosted Preview · Vercel Deployment Protection enabled |

### Production (unchanged — do not promote)

| Item | Value |
|------|-------|
| Commit | `2fb800a` |
| Deployment | `dpl_977KttuDDX34YT8PGErYKahh69FS` |
| Supabase ref | `zapccpipwxduzlnvjdmy` |
| Publication | **18/18 books · 90/90 mocks** published via `publicationOf(catalog, overlay)` |

---

## Explicit statement (required)

**Production publication statuses are unchanged (18/18 books · 90/90 mocks).**  
No Save / Publish / Correct / Verify (or any other mutation control) was clicked during QA.  
No Production SQL, migrations, Production seed writes, publication writes, payment writes, student-data writes, merges, Production deploys, Vercel setting changes, or promotions were performed.  
Backup / DR / Phase 2.20 / PR #10 SQL remain **HOLD**.  
No student PII, UTRs, tokens, or secrets are disclosed in this report.  
**This update is documentation-only** (no application code changes in this reconciliation step).

---

## A. Quality-flag correction (summary)

### Source and generation path

| Layer | Role |
|-------|------|
| `scripts/extract_portal_content.py` → `build()` | Original FT-only extractor **hardcoded** `english-mathematics-absent` when Eng/Math files had not been supplied |
| `content/portal/catalog.json` → `flags[]` | Static catalog seed held that note until removed in `ee20941` |
| `loadCatalog()` / `remoteStaffOverview()` / `staffOverview()` | Pass `flags: catalog.flags` unchanged — **not** a live file-presence probe |
| Staff Quality / Overview UI | Displays those catalog flags |

Genuine Eng/Math extraction / blockers remain in `scripts/extract_subject_mocks.py` (not weakened).

### Inventory confirmation

| Check | Result |
|------:|-------:|
| Eng + Math books in catalog | **16** |
| Eng + Math mocks in catalog | **80** |
| Ebook PDFs under `content/portal/sources/` | **16/16 present** |
| Unique mock `.docx` sources on disk | **16/16 present** |
| Mocks with extracted questions | **80/80** |

### Correction (`ee20941`, PR #78 / Preview only)

1. Removed stale `english-mathematics-absent` from `catalog.json` flags.
2. Removed the same hardcoded emission from `extract_portal_content.py` (comment: do not reintroduce).
3. Kept genuine flags: `class-mapping-conflict` (review), `pdf-text-layer` (note).
4. Portal test guards: stale code absent; Eng/Math 16/80 present; genuine flags present.

No publication overlay, payment, student, or validation-rule weakening.

---

## B. PR #78 file scope

| Area | Files | Introduced in |
|------|-------|---------------|
| Staff UI redesign | `app/learn/staff/page.tsx`, `app/learn/staff/staff-console.tsx` | `581db37` |
| Stale quality note cleanup | `content/portal/catalog.json`, `scripts/extract_portal_content.py`, `lib/portal/portal.test.ts` | `ee20941` |
| Owner review report | `TEJAS-POST-PUBLICATION-OWNER-REVIEW-REPORT.md` | `ee20941` / `893e8f9` (+ docs-only trail) |

---

## C. Overview publication-overlay (unchanged semantics)

`publicationOf(base, override) = override ?? base` — Overview counts use row `publicationStatus`, not catalog-seed-only inventing a different rule.

| Environment | Overlay | Effective Overview |
|-------------|---------|--------------------|
| **Preview** `nbeslngnrsagarosuaab` | 18+90 awaiting | **0/18 · 0/90 published** |
| **Production** `zapccpipwxduzlnvjdmy` | 18+90 published | **18/18 · 90/90 published** |

Production still serves the pre-PR catalog (including the old third flag) until Owner merges and deploys — **publication overlay 18/90 itself unchanged**.

---

## D. Authenticated Preview QA

### How QA was run (important)

| Item | Detail |
|------|--------|
| Method | **Local Next.js** (`next start` on `127.0.0.1:3012`) |
| Data plane | **Isolated Preview Supabase only** — project ref `nbeslngnrsagarosuaab` |
| Harness | `.local-qa/staff-ui-preview-readonly-qa.mjs` |
| Results | `.local-qa/staff-ui-owner-review/qa-results.json` · `ok: true` · `mutationsAttempted: false` |
| Hosted Preview | `https://tejas-cjswe4prt-dhe-projects.vercel.app` is behind **Vercel Deployment Protection**; headless authenticated QA against the hosted URL was **not** used as the pass gate |

### Hosted Preview Owner-review checkbox

- [ ] Hosted Preview URL independently verified under Owner Deployment Protection session  

**Left unchecked.** Local+Preview-Supabase QA passed; hosted Preview was not independently verified in this review cycle.

### Section results (local + Preview Supabase)

| Section | Result |
|---------|--------|
| Overview | PASS — 0/18 · 0/90; **2** quality flags |
| Inventory | PASS (desktop + mobile) |
| Quality | PASS — stale flag absent; `class-mapping-conflict` + `pdf-text-layer` present |
| Publication | PASS — Save visible, **not clicked** |
| Corrections | PASS — Record correction visible, **not clicked** |
| Payments | PASS — Save/Verify visible, **not clicked** |
| Reviewers | PASS |
| Audit | PASS |
| Auth gate | PASS — unauth overview 401 |

---

## E. TypeScript, build, regression tests

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | **PASS** |
| `npm run build` | **PASS** |
| `lib/portal/portal.test.ts` | **17/17 PASS** |
| `lib/portal/entitlement-access.test.ts` | **3/3 PASS** |
| Combined portal + entitlement | **20/20 PASS** |
| Eng/Math inventory + flag assertions (inside portal suite) | **PASS** |

---

## F. Owner release checklist (final)

| Item | Status |
|------|--------|
| PR #78 remains **Draft** | **Yes** — do not merge/approve until Owner decides |
| Merge / Production deploy / promote | **Not performed** · **Do not** until Owner release approval |
| Vercel settings / Deployment Protection changes | **Not performed** |
| Hosted Preview Owner-review checkbox | **Unchecked** (see §D) |
| Production `2fb800a` / `dpl_977Kttu…` / 18·90 published | **Confirmed unchanged** |
| Backup / DR / PR #10 / #54 / #63 | **HOLD** |

---

## Stop for final Owner release approval

Documentation reconciled to **Current PR HEAD / freeze tip** `893e8f98f6e41a245c991f09660c62e552619376`, latest Preview `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` (`https://tejas-cjswe4prt-dhe-projects.vercel.app`), older UI-only Preview `dpl_JDtK8R42PijgEuuQUYy2MeBdxfZp`, and Production `2fb800a` / `dpl_977KttuDDX34YT8PGErYKahh69FS` (18/18 · 90/90).

**Production unchanged. No application code changed in this reconciliation. No mutations performed. PR #78 remains Draft.**
