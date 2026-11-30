# TEJAS — Owner-Approved Content & Website Improvements (Preview)

**Branch:** `content/owner-approved-improvements`  
**Base:** `main` (`f380141`)  
**Mode:** Preview-only — **no merge, no Production deploy, no Production SQL, no P9, no D8/D9 activation**  
**Date:** 30 November 2026

---

## 1. Changed files / commits

See PR file list. Major paths:

| Area | Files |
|------|--------|
| A Marks/duration | `content/syllabus/official-2026-27.ts`, `app/syllabus/[subject]/page.tsx`, olympiad content + `OlympiadPortal.tsx`, `data/faq.ts` |
| B Syllabus copy + PDF | `app/syllabus/page.tsx`, `public/syllabus/*.pdf` (new), DOCX retained |
| C Class 4 proposal | `docs/CLASS4-MATHS-DISTRACTOR-PROPOSAL.md` (**not** catalog) |
| D Language / identity | English-first syllabus copy; `तेजस` retained in brand/nav; English Connection removed as **current** partner |
| E Hall of Fame | `content/hall-of-fame/index.ts`, `app/hall-of-fame/page.tsx` |
| F AI crawlers | `app/robots.ts` |
| G D9 hold | `docs/D9-INDEXNOW-HOLD-REPORT.md` |
| Registration open | `content/current-cycle.ts` display status (APIs untouched) |
| Tests | `content/syllabus/official-2026-27.test.ts`, `content/current-cycle.test.ts`, `package.json` |
| PDF report | `docs/syllabus-pdf-compression-report.json`, `scripts/compress-syllabus-pdfs.py` |

---

## 2. Marks and duration verification

| Subject | Classes / Group | Total marks | Reading | Answering | Total |
|---------|-----------------|-------------|---------|-----------|-------|
| English | 3–5 | 40 | 10 | 50 | 60 |
| English | 6–8 | 45 | 10 | 50 | 60 |
| English | 9–10 | 50 | 10 | 50 | 60 |
| Mathematics | 3–5 | 40 | 10 | 50 | 60 |
| Mathematics | 6–10 | 50 | 10 | 50 | 60 |
| Future Tech — Junior | 6–8 | 40 | 10 | 50 | 60 |
| Future Tech — Senior | 9–10 | 50 | 10 | 50 | 60 |

**Not displayed:** MCQ / HOTS / Assertion–Reason counts; “No negative marking” wording removed from syllabus pages.

---

## 3. Syllabus wording verification

- Heading: **TEJAS Approved Syllabus** (index)
- Removed: “Approved content is taken only from owner approved syllabus document” / Owner-approved mirror sentence
- Public download labels: **PDF only**; source DOCX kept in `public/syllabus/*.docx`

---

## 4. PDF compression report

| File | DOCX bytes | Public PDF bytes | Pages |
|------|------------|------------------|-------|
| English | 13,099 | 71,587 | 2 |
| Future Tech | 12,321 | 64,878 | 1 |
| Mathematics | 13,150 | 69,846 | 1 |

Word `ExportAsFixedFormat` → public PDF. pymupdf deflate did **not** shrink further (slightly larger), so Word export is published. Visual/technical check: pages render; text readable; no blank pages; chapter text matches site tables. Full JSON: `docs/syllabus-pdf-compression-report.json`.

---

## 5. Class 4 Maths replacement — proposal only

See `docs/CLASS4-MATHS-DISTRACTOR-PROPOSAL.md`.

| | Original (live) | Proposed (NOT live) |
|--|-----------------|---------------------|
| Q | 9/11 − 4/11 | same |
| Correct C | 5/11 | 5/11 |
| D | **5/0** | **4/11** |

**Not committed** to `catalog.json`.

---

## 6. Hall of Fame source-to-page

Source: `public/documents/dhe-english-olympiad-2025-brief-report.pdf` p.5 overall winners.  
All 15 overall Level A–E names match the page.  
Removed previously invented “School Excellence” ranked summaries. School-wise PDF tables **not transcribed** (owner may request a follow-up).  
Page cites the PDF; distinguishes 2025 English Olympiad vs TEJAS 2026–27.

---

## 7. DHE official-link verification (https://www.dhe.org.in)

| Claim | Verified on dhe.org.in |
|-------|-------------------------|
| Name | Department of Holistic Education (DHE) |
| Trust | VBITR / Vidya Bharti Institute of Training and Research Trust |
| Phone | +91 7903431900 (also listed on TEJAS) |
| Office | E-7, Orchid Towers, Sector 125, Sunny Enclave, SAS Nagar, Punjab-140301 |
| Email (DHE director) | director@dhe.org.in — TEJAS public olympiad contact remains **tejas@dhe.org.in** (programme channel) |
| Vision quote on DHE site | Present under leadership — **not newly invented** on TEJAS in this PR beyond existing about copy |

No new social URLs or affiliations invented. English Connection **not** described as a partner for the current TEJAS session (historical 2025 FAQ mention only).

---

## 8. AI crawler accessibility + private-route protection

- `robots.ts`: explicit **Allow** for GPTBot, Claude*, PerplexityBot, Google-Extended, Bytespider, Bingbot, `*`
- **Disallow** private surfaces: `/api/`, `/beta`, `/learn/pay|dashboard|staff|account|books|tests|attempts`, `/schools/register/review`
- Auth/authorization/privacy controls unchanged
- No new AI blocks

---

## 9. Preview screenshots

Captured after Vercel Preview is ready (attach in PR): syllabus index/subject 375 & 1366; olympiad marks table; HoF; robots.txt.

---

## 10. Required checks

| Command | Result |
|---------|--------|
| `npm test` | PASS (182) |
| `npx tsc --noEmit` | PASS |
| `npm run lint` | PASS (pre-existing `<img>` warnings only) |
| `npm run build` | (recorded in PR / CI) |

---

## 11. Not completed / needs owner review

1. **Approve or reject** Class 4 distractor proposal (`4/11`) before any catalog change  
2. Whether to transcribe **school-wise** winners from the 2025 PDF  
3. **D8** undecided — no retention/refund/PAN policy changes  
4. **D9** on hold — see `docs/D9-INDEXNOW-HOLD-REPORT.md`  
5. Owner separate instruction on **1 December** for registration close  
6. Merge / Production — **blocked** until owner says so  

---

## Safety confirmation

- Registration remains open (display status updated; **no** registration/login/payment/UTR/API/schema/session changes)  
- No Production SQL / data mutation  
- No merge / Production deploy  
- No backup/DR / P9  
- No D8/D9 activation  
