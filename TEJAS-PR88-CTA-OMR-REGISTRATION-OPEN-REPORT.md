# TEJAS PR #88 — Registration CTA, OMR Timing & Registration-Open Preview QA

**Branch:** `content/owner-approved-improvements`  
**Base head before this commit:** `d7a5840`  
**Scope:** Preview only. No merge. No Production deploy. No SQL. No backend/registration/payment/auth behaviour change. Registration remains open. Class 4 live answer stays `5/0`. D8/D9/P9 not activated.

---

## 1. Register Now — root cause and fix

**Root cause:** Several registration CTAs used nested `<Link><Button>` markup. Nested interactive elements are invalid HTML and can make clicks flaky (focus without navigation, or unexpected browser behaviour). Source `href` values were already internal (`/schools/register`); the defect was interaction structure, not an external Google Form href in the React tree.

**Fix:** Use `Button asChild` wrapping a single `<Link href="/schools/register">` on:

| Control | Component | href |
|---------|-----------|------|
| Desktop navbar Register Now | `components/layout/TejasNavbar.tsx` | `/schools/register` |
| Mobile navbar Register | same | `/schools/register` |
| Homepage Register Now / Register Your School | `features/home/RegisterCTASection.tsx`, `HomeLanding.tsx` | `/schools/register` |
| Floating CTA | `components/shared/FloatingCTA.tsx` | `/schools/register` (default) |
| For Schools section | `features/home/ForSchoolsSection.tsx` | `/schools/register` |
| Olympiad portal CTAs | `components/olympiads/OlympiadPortal.tsx` | `/schools/register` |

Footer “School registration” links come from `config/navigation.ts` → `/schools/register` (plain links, not nested buttons).

Legitimate external links preserved: DHE (`https://www.dhe.org.in`), email, telephone, Shiksha Mahakumbh.

**Post-deploy Preview click evidence (head `d7acce7`):**

| Control | Component | href | Click result |
|---------|-----------|------|--------------|
| Desktop navbar Register Now | `TejasNavbar.tsx` | `/schools/register` | Final URL Preview host + `/schools/register`; `nestedButton: false` |
| Homepage Register Your School / Register Now | `HomeLanding` / `RegisterCTASection` | `/schools/register` | Same Preview `/schools/register` |
| Floating “Register for TEJAS” | `FloatingCTA.tsx` | `/schools/register` | Present on homepage; same internal href |
| Footer School registration | `config/navigation.ts` | `/schools/register` | Internal only |
| Mobile menu Register | `TejasNavbar.tsx` | `/schools/register` | Same href |

CDP inventory on new deploy: **zero** `forms.gle` / Google Forms links. DHE/email/tel external links unchanged.

**Owner “leaves TEJAS” report:** Not reproduced as an external-form redirect on this Preview. Observed destination is always the Preview hostname `/schools/register`. Likely prior cause was nested `<a><button>` flaky clicks and/or brochure QR pointing at absolute Production URL (`tejas.dhe.org.in/schools/register`, still TEJAS, not a Google Form).

---

## 2. OMR Filling / Answering / Total Duration

Renamed `readingTimeMinutes` → `omrFillingTimeMinutes` in `content/syllabus/official-2026-27.ts` (+ tests). Public labels updated on syllabus pages, Olympiad Exam Pattern tables, FAQ, and olympiad FAQ copy.

Approved wording everywhere checked:

- **OMR Filling — 10 minutes**
- **Answering — 50 minutes**
- **Total Duration — 60 minutes**

Syllabus DOCX sources updated; public PDFs regenerated via Word `ExportAsFixedFormat`:

| PDF | Pages | Bytes | OMR Filling present | “Reading time” label |
|-----|-------|-------|---------------------|----------------------|
| English | 2 | 72,492 | Yes | No |
| Mathematics | 1 | 70,035 | Yes | No |
| Future Tech | 1 | 65,122 | Yes | No |

(“Reading Comprehension” section names in English remain; that is question-section naming, not duration terminology.)  
JSON evidence: `docs/syllabus-pdf-compression-report.json`.

---

## 3. Registration remains open — no 30 November closing claims in public UI

Removed/replaced public “closes 30 November” messaging on:

- `app/schools/register/page.tsx` (hero + metadata)
- `features/home/HomeLanding.tsx` (glance, steps, dates)
- `components/olympiads/OlympiadPortal.tsx` (status card)
- `app/about/page.tsx`, `app/documents/page.tsx`, `app/olympiads/page.tsx`
- Olympiad FAQ/calendar (`english` / `mathematics` / `technology`)
- `data/faq.ts`, `data/news.ts`, `content/resources/index.ts`

Brochure/invitation **file descriptions** may still mention the *originally printed* 3–30 November window; confirmed programme facts state registration **remains open**.

Constants `REGISTRATION_CLOSES_*` remain only as historical brochure dates in `content/current-cycle.ts` (commented not to use for public close claims). Automated test asserts public UI copy does not claim closure.

**Backend / form / API / DB acceptance unchanged.**

---

## 4. Consistency / privacy / Class 4 / HoF / robots

- English-only UI retained; brand **तेजस** kept.
- Class 4 Maths catalog option D remains **`5/0`**; proposed **`4/11`** only on `/preview/class4-maths-distractor` + proposal doc.
- Hall of Fame: 15 overall + 81 school-wise from 2025 report; six uncertain rows stay flagged for owner review (see prior report list: Pihu Sharma; Kanav without surname; Sehajpreet/Jagraj lowercase singh; Azmat Khaan; Gauri 8th).
- `app/robots.ts`: public Allow for general + named AI crawlers; private API/student/payment/account/owner-review/preview Disallow. Robots is not auth — protected routes still require sessions.

---

## 5. Commands executed (this machine)

| Command | Result |
|---------|--------|
| `npm test` | **PASS** — 183/183 |
| `npx tsc --noEmit` | **PASS** (exit 0) |
| `npm run lint` | **PASS** (exit 0) — existing `@next/next/no-img-element` warnings on opengraph/emblem only; Next lint deprecation notice |
| `npm run build` | **PASS** (exit 0) |

---

## 6. Safety confirmations

- PR #88 left **open** (no merge).
- No Production deploy.
- No Production Supabase / SQL.
- No registration, payment, UTR, login, session, API, validation, schema, rate-limit, or authentication behaviour changes.
- Registration **not** auto-closed.
- D8 / D9 / P9 / backups not activated.
- No student PAN/payment proofs/secrets committed (local `TEJAS-PRODUCTION-*.csv/xlsx` left untracked).

---

## 7. Post-push owner check

After Vercel finishes the Preview deploy for this commit, re-check:

1. Homepage / navbar / floating Register Now → stay on Preview host `/schools/register`.
2. Register hero shows **Remains open** (not “Closes 30 November”).
3. Syllabus pages + PDF downloads show OMR Filling 10 / Answering 50 / Total 60.
4. `/robots.txt` still Disallows private routes.
