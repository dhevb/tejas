# TEJAS — PR #78 Final Production Release Readiness Gate

**Date:** 2026-11-29  
**PR:** [#78](https://github.com/dhevb/tejas/pull/78) · **Draft** · OPEN  
**Mode:** Readiness gate only · **no merge / undraft / promote / deploy / SQL / Vercel setting changes**  
**Final recommendation:** **READY** (hosted authenticated eight-section QA **PASS**; awaiting explicit Owner release approval)  
**Hosted Owner QA:**  
- Earlier attempts blocked (agent session missing)  
- **2026-11-29 ~15:30 IST — PASS:** authenticated Cursor browser session on freeze Preview; all eight sections inspected read-only

---

## 1. Exact commit and deployment identity

### Frozen review tip (Owner freeze)

| Field | Value |
|-------|-------|
| Frozen HEAD (full) | `893e8f98f6e41a245c991f09660c62e552619376` |
| Short | `893e8f9` |
| Message | Note PR #78 tip ee20941 and Preview rebuild in owner review report. |

### Commit chain up to freeze (identify separately)

| Commit | Role |
|--------|------|
| `581db37` | **Implementation** — `/learn/staff` sectional dashboard |
| `ee20941` | **Correction** — remove stale `english-mathematics-absent` |
| `893e8f9` | **Documentation** — Owner freeze tip |

### Branch tip after freeze (docs-only trail; not the freeze)

| Field | Value |
|-------|-------|
| Current branch tip (docs trail; not freeze) | includes readiness report commits after `893e8f9` |
| Delta after freeze (app code) | **None** — only documentation files |
| Application code vs freeze | **Identical** (no app/SQL/env code after freeze) |

### Preview deployment (freeze binding)

| Field | Value |
|-------|-------|
| Deployment ID | `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` |
| Status | **READY** · `target=preview` |
| URL | https://tejas-cjswe4prt-dhe-projects.vercel.app |
| Branch alias | https://tejas-git-feat-learn-staff-ui-redesign-dhe-projects.vercel.app |
| HEAD ↔ deploy mapping | GitHub commit status on `893e8f9`: Vercel **success** → `…/Eh3KVdbecWsEny7z4KQR7aWpBuwQ` |
| Older UI-only Preview | `dpl_JDtK8R42PijgEuuQUYy2MeBdxfZp` (superseded; built from `581db37`) |

### Production (unchanged)

| Field | Value |
|-------|-------|
| Commit | `2fb800a` |
| Deployment | `dpl_977KttuDDX34YT8PGErYKahh69FS` |
| Status | **READY** · `target=production` |
| Host | https://tejas.dhe.org.in |
| Supabase ref | `zapccpipwxduzlnvjdmy` |
| Publication | **18/18 books · 90/90 mocks** (re-verified read-only 2026-11-29) |

---

## 2. Phase 1 — Hosted Owner QA evidence

### 2.1 Deployment Protection / page load

| Check | Result |
|-------|--------|
| Unauthenticated / non-SSO HTTP to Preview URL | **302** → `vercel.com/sso-api?url=…` (Deployment Protection active) |
| Owner browser session with Protection satisfied | **PASS** — `https://tejas-cjswe4prt-dhe-projects.vercel.app/learn/staff` loads |
| Page title / H1 | “TEJAS Olympiad e-book inventory” / **Learning content management** |
| Owner sign-in gate | **PASS** — “Owner-only access” + token field + “Open the inventory” |
| Section nav (Overview…Audit) before staff login | **Not visible** (expected) |

### 2.2 Unauthenticated staff overview

| Check | Result |
|-------|--------|
| `GET /api/learn/staff/overview` on hosted Preview (browser, no staff cookie) | **401** · `ok:false` · error “Staff sign-in is required.” |

### 2.3 Authenticated eight-section hosted walk (Owner browser session)

**Completed (2026-11-29 ~15:30 IST)**

1. Authenticated Cursor browser session available on freeze Preview URL (Owner sign-in; token **not** requested/copied/logged by agent).
2. `GET /api/learn/staff/overview` with session cookies → **200** · `ok:true` · 108 rows · flags `class-mapping-conflict`, `pdf-text-layer` · stale `english-mathematics-absent` **absent**.
3. Publication counts from API + Overview UI: **books 0/18 · mocks 0/90**.
4. Navigated each section via staff nav only (read-only). **No** Save / Publish / Correct / Verify / Create account clicks.
5. No Next.js error overlay / runtime error banner observed.

| Section | Result | Loads | Expected content / controls | Errors | Evidence (no PII) |
|---------|--------|-------|------------------------------|--------|-------------------|
| Overview | **PASS** | Yes | Dashboard overview; 0/18 · 0/90; stream cards; 2 flagged | None | Heading `Dashboard overview`; payment snapshot counts only (5 verified / 2 reported / 13 unpaid) |
| Inventory | **PASS** | Yes | Content inventory; stream filters; expandable book groups; awaiting publication pills | None | Heading `Content inventory`; Eng/Math/FT groups render |
| Quality | **PASS** | Yes | Quality review table; genuine flags present; stale Eng/Math flag absent | None | Heading `Quality review`; `class-mapping-conflict` + `pdf-text-layer`; **no** `english-mathematics-absent` |
| Publication | **PASS** | Yes | Publication management form; Save control **visible, not clicked** | None | Heading `Publication management`; `Save publication status` present |
| Corrections | **PASS** | Yes | Student access corrections; Record correction **visible, not clicked** | None | Heading `Student access corrections`; forms render (identities not recorded) |
| Payments | **PASS** | Yes | Payment verification; Save payment / Verify option **visible, not clicked** | None | Heading `Payment verification`; no UTRs/payment refs recorded |
| Reviewers | **PASS** | Yes | Create learn content reviewer form; Create account **visible, not clicked** | None | Heading `Create a learn content reviewer` |
| Audit | **PASS** | Yes | Audit trail list from overview API | None | Heading `Audit trail`; action/actor lines present (no PII copied) |

| Gate hygiene | Result |
|--------------|--------|
| Mutations clicked | **None** |
| Token handled by agent | **No** |
| Hosted Owner-review checkbox | **Checked (PASS)** |

### 2.4 Preview backend isolation (reconfirmed)

| Check | Result |
|-------|--------|
| Deploy target | `preview` (not production) · `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` **READY** |
| Frozen HEAD mapping | `893e8f9` Vercel status → `…/Eh3KVdbecWsEny7z4KQR7aWpBuwQ` |
| Isolated Preview project ref | **`nbeslngnrsagarosuaab`** (REST overlay probe reconfirmed this attempt) |
| Preview effective publication | **0/18 books · 0/90 mocks** published |
| Production ref | `zapccpipwxduzlnvjdmy` (unchanged; not used for Preview probes) |

Supporting authenticated evidence (not a substitute for hosted Owner checkbox): earlier **local Next.js + Preview Supabase** read-only QA passed all eight sections with **0/18 · 0/90**, stale flag removed, no mutations.

### Phase 1 verdict

**PASS** — hosted authenticated eight-section QA completed on freeze Preview with Owner session in Cursor browser.  
Preview deploy/backend identity reconfirmed: `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` **READY** · backend **`nbeslngnrsagarosuaab`** · effective **0/18 · 0/90**.

---

## 3. Phase 2 — Final release audit

### 3.1 Diff vs `main` at frozen HEAD

`git diff --stat origin/main...893e8f9` → **6 files**, +903 / −160 (approx.):

| File | Change type | Risk notes |
|------|-------------|------------|
| `app/learn/staff/page.tsx` | Modified | Staff UI shell copy/layout only |
| `app/learn/staff/staff-console.tsx` | Modified | Sectional dashboard UI; uses existing overview API `publicationStatus` |
| `content/portal/catalog.json` | Modified | Removes stale `english-mathematics-absent` flag only |
| `scripts/extract_portal_content.py` | Modified | Stops emitting that stale note; comment only for reintroduction guard |
| `lib/portal/portal.test.ts` | Modified | Assertions: stale flag absent; Eng/Math 16/80; genuine flags kept |
| `TEJAS-POST-PUBLICATION-OWNER-REVIEW-REPORT.md` | Added | Documentation |

**Not present in freeze diff:** SQL, `supabase/migrations`, `.env*`, `vercel.json` changes, `app/api/**`, payment/registration logic, RLS policies, student-data writers.

### 3.2 Security / unexpected-change review

| Concern | Result |
|---------|--------|
| Secrets in diff | **None observed** |
| SQL / migrations | **None** |
| Payment / entitlement / RLS / student mutation paths | **Unchanged** (0-line diff under `app/api`, `lib/registration`, `supabase`) |
| Quality-flag correction scope | **Limited** to catalog + extractor + portal test (intended) |
| Genuine flags retained | `class-mapping-conflict`, `pdf-text-layer` |
| Weakened validation | **No** |

### 3.3 CI for exact frozen HEAD `893e8f9`

| Check | Conclusion |
|-------|------------|
| `guard` (recovery-restore-guard) | **SUCCESS** |
| `validate` (recovery-backup workflow) | **SUCCESS** |
| `backup` | **SKIPPED** (expected) |
| `Supabase Preview` | **SKIPPED** |
| `Vercel` commit status | **SUCCESS** → deploy `dpl_Eh3KVdbecWsEny7z4KQR7aWpBuwQ` |
| `Vercel Preview Comments` | **SUCCESS** |

### 3.4 Build / unit tests (from Owner review package; freeze content)

| Check | Result |
|-------|--------|
| TypeScript (`tsc --noEmit`) | **PASS** |
| `npm run build` | **PASS** |
| `lib/portal/portal.test.ts` | **17/17 PASS** |
| `lib/portal/entitlement-access.test.ts` | **3/3 PASS** |
| Combined | **20/20 PASS** |

### 3.5 Publication overlay semantics (unchanged)

| Environment | Effective counts | Evidence |
|-------------|------------------|----------|
| Preview `nbeslngnrsagarosuaab` | **0/18 books · 0/90 mocks** published (18+90 awaiting) | REST overlay + hosted authenticated overview API/UI (2026-11-29 ~15:30 IST) |
| Production `zapccpipwxduzlnvjdmy` | **18/18 books · 90/90 mocks** published | Staff overview read-only 2026-11-29 (earlier gate; Production not mutated) |

Semantics remain `publicationOf(catalog, overlay) = override ?? base`. PR does not alter overlay write paths in the freeze diff.

### 3.6 Vercel Production auto-deploy on merge (do not execute)

| Item | Expected behavior |
|------|-------------------|
| Trigger | Merging PR #78 into `main` (after undraft/approve) causes GitHub → Vercel integration to build a **new Production** deployment for project `tejas` (Production URL `https://tejas.dhe.org.in`) |
| What ships | Staff UI redesign + catalog flag cleanup + report docs (and any docs-only tip commits if merged as current tip) |
| What does **not** auto-run from this PR | SQL migrations, Supabase schema changes, publication status flips, payment logic |
| Env | Production env (`zapccpipwxduzlnvjdmy` etc.) remains the Production binding — **not** Preview `nbeslng…` |
| Alias cutover | Vercel assigns the new READY Production deployment to the Production alias when the Production build succeeds |

**Rollback procedure (document only — not executed):**

1. In Vercel → project `tejas` → Deployments, locate current known-good Production deploy `dpl_977KttuDDX34YT8PGErYKahh69FS` (`2fb800a`).
2. Use **Promote to Production** / Instant Rollback on that deployment (or redeploy commit `2fb800a`) so `tejas.dhe.org.in` points back to it.
3. Confirm `/learn` still shows **18/18 · 90/90** and staff page returns to pre-redesign shell if rolled back to `2fb800a`.
4. Do **not** run SQL rollbacks for this PR (no SQL shipped).

---

## 4. Remaining blockers

| ID | Item | Severity |
|----|------|----------|
| ~~B1~~ | Hosted authenticated eight-section QA | **Cleared (PASS)** |
| B2 | PR remains **Draft**; Owner has not yet given explicit release approval to undraft/merge/deploy | Process gate (intentional) |
| B3 | Docs-only commits exist after freeze tip `893e8f9`; app code identical to freeze | Low / process |
| HOLD | Backup/DR · PR #10 / #54 / #63 | Out of scope |

Technical release blockers for PR #78 Preview verification are cleared. Production action still requires **explicit Owner approval**.

---

## 5. Final recommendation

### **READY** (for Owner release decision)

Hosted Preview Owner QA on freeze HEAD is complete and **PASS**.  

**Still do not** undraft, approve, merge, or Production-deploy until Owner gives **explicit** release confirmation.

Expected Owner-driven path after approval: undraft → approve → merge to `main` → Vercel Production auto-deploy → smoke `/learn` 18/90 + staff redesign → keep rollback target `dpl_977KttuDDX34YT8PGErYKahh69FS` ready.

---

## Explicit gate statements

- PR #78 remains **Draft**.
- No approve / undraft / merge / promote / Production deploy performed.
- No SQL, migrations, Vercel setting changes, or Production publication/payment/student writes.
- Backup/DR and PR #10/#54/#63 remain **HOLD**.
- No credentials, cookies, tokens, student PII, or payment details disclosed.

**Stopped for explicit Owner release approval before any Production release action.**
