# TEJAS P3 Complete Content Cleanup Report

**Branch:** `content/p3-complete-cleanup`
**Base:** `fix/p0-p1-p2a-master-prompt-v2` (`bcc79db`)
**Freeze respected:** no registration, login, payment, UTR, OCR, schema, or API logic changed. Only copy was edited on register pages.

## BLOCKED — OWNER DECISION

| ID | Status | What is blocked | What this PR did instead |
| --- | --- | --- | --- |
| **D1** exam pattern | **BLOCKED — OWNER DECISION D1** | Choosing Option A or B for exam-pattern wording | Prepared both options in `docs/owner-decisions/D1-exam-pattern.md`. The live exam-format FAQ answer was not changed to pick A or B. |
| **D2** | **BLOCKED — OWNER DECISION D2** | The D2 text was not in the repo or the task. | Nothing invented or changed. |
| **D4** vision statement | **BLOCKED — OWNER DECISION D4** | `app/about/page.tsx` still carries `TODO(owner): D4 vision statement`. | Not touched. |
| **D5** | **BLOCKED — OWNER DECISION D5** | The D5 text was not in the repo or the task. | Nothing invented or changed. |

Also visible but out of scope: **D8** (refund rule and data-retention period) is still shown as a draft on `/refund-policy` and `/privacy`.

Note on D1: the original option wording was not available in the repository, so Options A and B are drafted from the official syllabus data and current FAQ text. The doc says so, and asks the owner to confirm they match the intended choices.

## 1. Future Tech rewrite (`content/olympiads/technology.ts`)

- Rebuilt around the two IoT books: Book 1 (Classes 6–8) Understanding IoT and IoT with Arduino; Book 2 (Classes 9–10) IoT with ESP32 and IoT with Raspberry Pi.
- Removed the invented section split, the "digital literacy" framing, the "no prior coding" claim, and the "Innovation Recognition" award.
- Sample questions: four questions copied word-for-word (prompt plus four options) from `ft-b1-mt01` Q1–Q2 and `ft-b2-mt01` Q1–Q2 in `content/portal/catalog.json`. No answer is shown or invented. Hint lines name the source mock test and question.
- Added an optional `options` field to `sampleQuestions` in `content/types.ts`, and the Olympiad portal now lists A–D under each sample.
- FAQ: "Do I need to know coding?" now points to the books and the official syllabus. Added "Which books does TEJAS Future Tech use?" here and in `data/faq.ts`.
- Home, Olympiads, and Prepare one-liners updated (Future Tech now reads as IoT with Arduino, ESP32, and Raspberry Pi).
- `examPattern` is `[]`, and `duration` and `questions` are neutral with a `TODO(owner)` D1 marker. These fields are not rendered.

## 2. D1 and exam-format hygiene

- `docs/owner-decisions/D1-exam-pattern.md` holds Option A (publish the official-syllabus pattern) and Option B (leave it unpublished), each with draft wording, plus the current disagreement between `/syllabus` and the FAQ.
- The 2025 "five levels (A–E)" text moved out of the exam-format answer and into the "What was the 1st DHE English Olympiad?" FAQ item only. The old "examination levels" item is now "Which classes can take part?" and states 2026–27 class ranges only.
- Hindi typo `नegative` → `नेगेटिव` fixed in `content/olympiads/english.ts`.

## 3. Outdated-phrase sweep (public copy only)

| Phrase or pattern | Result |
| --- | --- |
| "Not supplied" / workbook | Workbook entries replaced with e-book entries for English and Mathematics. Removed the "file not attached", "Previous Year Collection", and "TEJAS Publications" book entries from English. |
| "not published" in roadmap copy | English Hindi roadmap line and Mathematics roadmap lines now describe the five e-book mock tests. |
| Printed-book mentions | Removed from home, about, prepare, prepare/ebook, `/schools/register`, the individual page, and `currentCycle.fee` (English and Hindi). Fee code, DB columns, and the confirmation-page conditional were not touched. **Kept on purpose:** the two "Printed-book orders are not offered in this release." sentences inside `school-registration-form.tsx`, because `lib/portal/access-rules.test.ts` asserts that exact text and the form is in the registration freeze. Remove them with that test in a follow-up if wanted. |
| Level B–E → class wording | English and Mathematics eligibility, sample hints, and Hall of Fame highlights now use class wording. 2025 levels appear only in the 2025 FAQ item. |
| TBA | Calendar badge now "Date to be announced". English felicitation line no longer says "details TBA". |
| Layout preview | `CertificatePreview` deleted. Removed from `OlympiadPortal` and `/hall-of-fame`. |
| owner-supplied / Owner-approved | Syllabus pages now say "Source: DHE official syllabus 2026–27". English syllabus line and code comments reworded. `/prepare/ebook` no longer says "owner-supplied pack". |
| Resources | `/resources` now lists English, Mathematics, and Future Tech in each of: e-books, mock tests, syllabus. Empty categories (videos, blogs, question bank, and so on) were removed from the list. |
| Prepare page | Hero, meta, and category copy rewritten to say what opens where. The mock-tests page now lists only the three active streams. |

## 4. Coming-soon routes and JSON-LD

- `next.config.ts` already redirected science, hindi, sanskrit, gk, ai, coding, and innovation. Added the missing `/olympiads/general-knowledge`, which is the real slug.
- `app/olympiads/[slug]/page.tsx`: only the three active slugs are pre-rendered, and any non-active slug does a permanent redirect to `/olympiads`, so no Course JSON-LD can be emitted for a removed subject. Course JSON-LD stays for English, Mathematics, and Future Tech.

## 5. Hall of Fame

- Category "National Toppers" → "2025 Overall Toppers" (Hindi: "2025 समग्र शीर्ष विजेता"). The mixed-script Hindi labels are fixed. The id is still `national`, so no routing changed.
- Empty "coming soon" categories were removed from the registry and the page. `/hall-of-fame` has only two populated categories.
- School entries now say "School recognition — 1st DHE English Olympiad (2025)". Removed the unverified "6 medals", "All 5 levels represented", "Multiple level toppers", and "Level B champions" claims, and the broken Hindi "विजeta". The school `#rank` badge is hidden. `TODO(owner)` in `content/hall-of-fame/index.ts` asks for confirmed wording.
- The "Classes 3–10 consistency" request was applied where safe. The 15 real 2025 overall winners are kept, including the three Classes I–II winners, because they are published facts from the 2025 report. The page says 2025 covered Classes I–X and is not a 2026–27 result. No school names were added or changed.

## Tests and build

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npm test` | 185 tests, 185 pass, 0 fail |
| `npm run build` | Pass. `/olympiads/[slug]` pre-renders only mathematics, english, and technology. |

A new test file, `content/p3-content-cleanup.test.ts`, is added to `npm test`. It checks the following.

- Future Tech content and sample questions.
- Retired phrases are gone from public source.
- Hall of Fame categories are non-empty.
- Resources cover all three streams.
- Redirect and JSON-LD guard for every coming-soon route.

## Left alone on purpose, for the owner

- Mathematics `examPattern` and `questions` hold section splits that are not shown anywhere. Their source is unverified, so they are flagged under D1.
- `/syllabus` pages show the pattern and "no negative marking" from the official DOCX. The syllabus DOCX also says "TEJAS Olympiad Preparation Book" and "sample papers". Both are official source text and were not edited.
- `content/portal/catalog.json` `sourceCheck` strings say "owner-supplied mock booklet". They are staff-side metadata, not public copy, so they were not changed.
- Book 1 `mappingStatus` in the catalog is `conflict_awaiting_approval`: the cover says "Classes 6-8 & 9-10" while the launch mapping is Classes 6–8. This PR follows the instruction (Book 1 for Classes 6–8) and the official syllabus (Senior group uses Book 1 and Book 2).
- `/learn` dashboard "Not open" and "Not published" labels are live portal state, not outdated copy.
