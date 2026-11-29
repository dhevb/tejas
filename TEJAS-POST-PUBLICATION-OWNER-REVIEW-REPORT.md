# TEJAS — Post-Publication Owner Review Report (PR #78)

**Date:** 2026-11-29  
**Mode:** Preview-first · stop for Owner review  
**Branch:** `feat/learn-staff-ui-redesign` · tip `ee20941`  
**PR:** [#78](https://github.com/dhevb/tejas/pull/78) · draft · OPEN · base `main`

---

## Explicit statement (required)

**Production publication statuses are unchanged (18/18 books · 90/90 mocks).**  
No Save / Publish / Correct / Verify (or any other mutation control) was clicked during QA.  
No Production SQL, migrations, Production seed writes, publication writes, payment writes, student-data writes, merges, or Production deploys were performed.  
Backup / DR / Phase 2.20 / PR #10 SQL remain **HOLD**.  
No student PII, UTRs, tokens, or secrets are disclosed in this report.

Production (left untouched):

| Item | Value |
|------|-------|
| Deployment | `dpl_977KttuDDX34YT8PGErYKahh69FS` |
| Commit | `2fb800a` |
| Supabase ref | `zapccpipwxduzlnvjdmy` |
| Live publication (re-verified 2026-11-29) | **18/18 books · 90/90 mocks** |

---

## A. Quality-flag correction (this follow-up)

### Source and generation path

| Layer | Role |
|-------|------|
| `scripts/extract_portal_content.py` → `build()` | Original FT-only extractor **hardcoded** the note `english-mathematics-absent` when Eng/Math files had not been supplied |
| `content/portal/catalog.json` → `flags[]` | Static catalog seed retains that note until removed |
| `loadCatalog()` (`lib/portal/catalog.server.ts`) | Loads catalog JSON |
| `remoteStaffOverview()` / `staffOverview()` | Passes `flags: catalog.flags` unchanged — **not** a live file-presence probe |
| Staff Quality / Overview UI | Displays those catalog flags |

Genuine Eng/Math extraction lives in `scripts/extract_subject_mocks.py` (separate fragment/`blockers` for real missing ebooks/mocks). That path was **not** weakened.

### Inventory confirmation (before removal)

| Check | Result |
|------:|-------:|
| Eng + Math books in catalog | **16** |
| Eng + Math mocks in catalog | **80** |
| Ebook PDFs under `content/portal/sources/` | **16/16 present** |
| Unique mock `.docx` sources on disk | **16/16 present** |
| Mocks with extracted questions | **80/80** |

### Correction applied (PR #78 / Preview only)

1. **Removed** the stale `english-mathematics-absent` object from `content/portal/catalog.json` `flags`.
2. **Removed** the same hardcoded emission from `scripts/extract_portal_content.py` (with comment: do not reintroduce; real gaps belong in `extract_subject_mocks.py` blockers).
3. **Kept** genuine flags: `class-mapping-conflict` (review) and `pdf-text-layer` (note).
4. **Added** portal test guards: stale code absent; Eng/Math 16/80 present; genuine flags still present.

No publication overlay rows, payment rows, student rows, or validation rules were changed.

---

## B. PR #78 scope after correction

| Area | Files |
|------|-------|
| Staff UI redesign | `app/learn/staff/page.tsx`, `app/learn/staff/staff-console.tsx` |
| Stale quality note cleanup | `content/portal/catalog.json`, `scripts/extract_portal_content.py`, `lib/portal/portal.test.ts` |

UI redesign commit: `581db37` · Preview deploy `dpl_JDtK8R42PijgEuuQUYy2MeBdxfZp`.  
Flag correction commit: `ee20941` (pushed to PR #78; Vercel Preview rebuild expected).

---

## C. Overview publication-overlay (unchanged semantics)

`publicationOf(base, override) = override ?? base` — Overview counts come from `publicationStatus` on staff overview rows, not from catalog seed alone.

| Environment | Overlay | Effective Overview |
|-------------|---------|--------------------|
| **Preview** `nbeslngnrsagarosuaab` | 18+90 awaiting | **0/18 · 0/90 published** |
| **Production** `zapccpipwxduzlnvjdmy` | 18+90 published | **18/18 · 90/90 published** |

Re-verified after flag correction:

- Preview REST overlay + authenticated staff overview API: **0 published / 18+90 awaiting**; `staleFlagPresent: false`; flag codes = `class-mapping-conflict`, `pdf-text-layer`.
- Production staff overview (read-only): **books 18 published / 0 awaiting · mocks 90 published / 0 awaiting**. Production still shows the old third flag until this PR is merged and Production is deployed (by Owner later) — **publication overlay itself unchanged**.

---

## D. Authenticated Preview QA (post-correction)

**Harness:** `.local-qa/staff-ui-preview-readonly-qa.mjs`  
**Results:** `.local-qa/staff-ui-owner-review/qa-results.json` · `ok: true` · `mutationsAttempted: false`  
**Backend:** Preview `nbeslngnrsagarosuaab` only (local `next start` :3012; hosted Preview URL blocked by Vercel Deployment Protection)

| Section | Result |
|---------|--------|
| Overview | PASS — 0/18 · 0/90; **2** quality flags called out |
| Inventory | PASS (desktop + mobile) |
| Quality | PASS — stale flag **absent**; `class-mapping-conflict` + `pdf-text-layer` **present** |
| Publication | PASS — Save visible, **not clicked** |
| Corrections | PASS — Record correction visible, **not clicked** |
| Payments | PASS — Save/Verify visible, **not clicked** |
| Reviewers | PASS |
| Audit | PASS |
| Auth gate | PASS — unauth overview 401 |

---

## E. TypeScript, build, regression tests (post-correction)

| Check | Result |
|-------|--------|
| `npx tsc --noEmit` | **PASS** |
| `npm run build` | **PASS** |
| `lib/portal/portal.test.ts` (+ entitlement suite) | **20/20 PASS** |
| Eng/Math inventory + flag assertions | **PASS** (new) |

---

## F. Remaining Owner decisions

| Item | Status |
|------|--------|
| Undraft / merge PR #78 | **Awaiting Owner** — Preview verified; no auto Production deploy |
| Production deploy of redesign + flag cleanup | **Do not deploy** until Owner accepts |
| Production still shows stale flag in live catalog | Expected until merge+Production deploy; **does not affect 18/90 publication** |
| Backup / DR / PR #10 / #54 / #63 | **HOLD** |

---

## Stop for Owner review

Preview verification of the quality-flag correction is complete on PR #78.  

**Production unchanged (18/18 · 90/90). No mutations performed during QA.**
