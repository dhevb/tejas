# TEJAS — Owner-Approved Content & Website Improvements (Preview)

**Branch:** `content/owner-approved-improvements`  
**PR:** [#88](https://github.com/dhevb/tejas/pull/88)  
**Base:** `main` (`f380141`)  
**Mode:** Preview-only — **no merge, no Production deploy, no Production SQL, no P9, no D8/D9 activation**  
**Date:** 30 November 2026 (final Preview corrections)

---

## 1. Final Preview corrections (this pass)

| # | Requirement | Status |
|---|-------------|--------|
| 1 | English-only website (keep only तेजस) | Done — i18n locked to `en`; Hindi stripped from nav, footer, home, syllabus, olympiads, HoF, learn, register, pay, about, resources |
| 2 | Exam marks/duration only (10+50=60); no unpublished-type notes | Done — syllabus + Olympiad Exam Pattern tables; FAQ/olympiad FAQ cleaned |
| 3 | Hall of Fame school-wise from 2025 PDF | Done — 15 overall + 81 school-wise; all six flagged rows reviewed by the owner and approved display corrections applied; 0 pending owner flags. |
| 4 | PDF original-vs-final compression evidence | Done — see §4; **0% useful savings**; originals retained |
| 5 | AI crawlers allow public + per-group private Disallow | Done — `app/robots.ts` |
| 6 | Class 4 side-by-side Preview; catalog unchanged | Done — `/preview/class4-maths-distractor`; live D remains `5/0` |
| 7 | Tests / tsc / lint / build + report | Done — see §10 |

---

## 2. Marks and duration verification

| Subject | Classes / Group | Total marks | OMR Filling | Answering | Total Duration |
|---------|-----------------|-------------|-------------|-----------|----------------|
| English | 3–5 | 40 | 10 | 50 | 60 |
| English | 6–8 | 45 | 10 | 50 | 60 |
| English | 9–10 | 50 | 10 | 50 | 60 |
| Mathematics | 3–5 | 40 | 10 | 50 | 60 |
| Mathematics | 6–10 | 50 | 10 | 50 | 60 |
| Future Tech — Junior | 6–8 | 40 | 10 | 50 | 60 |
| Future Tech — Senior | 9–10 | 50 | 10 | 50 | 60 |

Duration wording (aligned with `TEJAS-PR88-CTA-OMR-REGISTRATION-OPEN-REPORT.md`): **OMR Filling: 10 minutes** · **Answering: 50 minutes** · **Total Duration: 60 minutes**. The first 10 minutes are **not** reading time.

**Not displayed:** MCQ / HOTS / Assertion–Reason counts; no “question-type composition is not published” explanatory lines on Exam Pattern sections.

---

## 3. Hall of Fame (2025 edition)

Source: `public/documents/dhe-english-olympiad-2025-brief-report.pdf`

| Block | PDF page | Count |
|-------|----------|-------|
| Overall Level A–E | 5 | 15 |
| School-wise 1st / 2nd / 3rd | 7 | 81 |

Page copy distinguishes **1st DHE English Olympiad 2025** from TEJAS Olympiad 2026–27.

**Owner decisions completed:** all six entries were reviewed; public display corrections are applied. Full source transcription and decision record: `docs/HALL-OF-FAME-2025-OWNER-REVIEW.md`.

- Pihu Sharma — approved display name  
- Kanav — retain the printed single name; do not add a surname  
- Sehajpreet Singh — approved capitalization  
- Jagraj Singh — approved capitalization  
- Azmat Khaan — approved display spelling  
- Gauri — retain `Gauri`; omit the printed `8th` suffix

Listed entries: **15 overall + 81 school-wise = 96 listed rows** (not claimed as 96 unique people). Edition identity: **1st DHE English Olympiad 2025** only.

---

## 4. PDF compression evidence (original PDF → final PDF)

Baseline originals: Word `ExportAsFixedFormat` PDFs copied to `public/syllabus/raw-pdf/`.  
Attempted: pymupdf `garbage=4, deflate=True`. Deflate **increased** size; originals retained.

| File | Pages | Public PDF bytes | Notes |
|------|-------|------------------|-------|
| English | 2 | 72,492 | Regenerated after OMR Filling wording; see `TEJAS-PR88-CTA-OMR-REGISTRATION-OPEN-REPORT.md` |
| Mathematics | 1 | 70,035 | Same |
| Future Tech | 1 | 65,122 | Same |

DOCX files remain internal source; public downloads are PDF only. Full JSON: `docs/syllabus-pdf-compression-report.json`.

---

## 5. Class 4 Maths — proposal only (catalog unchanged)

| | Original (live) | Proposed (NOT live) |
|--|-----------------|---------------------|
| Q | 9/11 − 4/11 | same |
| Correct C | 5/11 | 5/11 |
| D | **5/0** | **4/11** |

Preview page: `/preview/class4-maths-distractor` (robots Disallow `/preview/`).  
Doc: `docs/CLASS4-MATHS-DISTRACTOR-PROPOSAL.md`.  
Verified in `catalog.json`: option D still `5/0`.

---

## 6. AI crawlers

- Public pages: **Allow** `/` for `*` and named AI groups (GPTBot, ChatGPT-User, OAI-SearchBot, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended, Bytespider, Bingbot).
- Each of those groups **and** `*` Disallow: `/api/`, `/beta`, `/preview/`, `/learn/pay|dashboard|staff|account|books|tests|attempts`, `/schools/register/review`.
- Auth/authorization unchanged — robots is not a security control.

---

## 7. English-only website

- `lib/i18n/context.tsx` always returns English; language toggle removed from navbar (desktop + mobile).
- Hardcoded Hindi removed from rendered marketing/portal pages.
- **Retained:** brand lockup **तेजस** in the navbar (`brand.nameHi`).

---

## 8. Preview screenshots

Capture after Vercel Preview is ready (attach in PR comment):

1. Home + navbar (desktop 1366 / mobile 375) — English-only, तेजस visible  
2. Syllabus subject Exam Pattern table  
3. Olympiad Exam Pattern table  
4. Hall of Fame overall + school-wise  
5. `/preview/class4-maths-distractor` side-by-side  
6. `/robots.txt` showing Allow + per-crawler Disallow  

---

## 9. Required checks

| Command | Result |
|---------|--------|
| `npm test` | PASS (**183/183**) |
| `npx tsc --noEmit` | PASS |
| `npm run lint` | PASS (pre-existing `<img>` warnings only) |
| `npm run build` | PASS |

---

## 10. Not completed / needs owner review

1. **Approve or reject** Class 4 distractor (`4/11`) before any catalog change  
2. Hall of Fame owner review — **completed**; six display decisions applied and recorded  
3. **D8** undecided — no retention/refund/PAN policy changes  
4. **D9** on hold — `docs/D9-INDEXNOW-HOLD-REPORT.md`  
5. Owner separate instruction on **1 December** for registration close  
6. Merge / Production — **blocked** until owner says so  

---

## Safety confirmation

- Registration remains open (display status; **no** registration/login/payment/UTR/API/schema/session behaviour changes beyond English copy)  
- No Production SQL / data mutation  
- No merge / Production deploy  
- No backup/DR / P9  
- No D8/D9 activation  
