# Frontend phase implementation report

Branch: `feature/frontend-phase`, created from `origin/main` `8087d752aa6fdf127d64e2c8dd71622b2801271a`.

The sample-papers worktree at `974c630` has the same tree as that main commit. Its untracked audit was copied here before any edit. No branch was reset, deleted, or force-pushed. `lib/registration/staff.ts` and `vercel.json` were not edited. No Production deploy, SQL, payment mutation, or secret was used.

## Frontend changes

- Sample paper cards now state the printed question totals and “Each correct answer carries 1 mark. There is no negative marking.”
- English no longer says “short writing tasks.” The description is reading, grammar, and vocabulary multiple-choice questions.
- Mathematics and Future Tech descriptions match the inspected PDFs. The Classes 9–10 Future Tech paper is described as covering IoT, Arduino, ESP32, and Raspberry Pi, because that is what the PDF contains.
- PDF filenames, hrefs, byte sizes, and class mapping are unchanged. All 18 local responses were HTTP 200 `application/pdf`.
- The sample-paper popup stays off every `/learn` route, including the dashboard. `/learning` is still allowed.
- The unused Hindi `labelHi` on the Sample Papers nav item was removed. The desktop link remains in the main row. At 1280px and 390px the page did not scroll horizontally.
- The Olympiads footer column no longer repeats School registration.
- Future Tech public copy now says Book 1 is Classes 6–8 and Book 2 is Classes 9–10 on the homepage card, the subject page, and the syllabus HTML.
- Book 1 `coverClassStatement` in `content/portal/catalog.json` now says Classes 6–8 and “IoT using Arduino.”
- The student login label is “Email used when creating the student account.”
- The library shows plain payment words instead of raw status codes, and it states the owner book mapping without claiming the access rule was changed.
- The mock-test runner shows a countdown, an unanswered count, and a submit confirmation. It still posts the same attempt id and answer map.
- Owner review asks for confirmation before Verify, Reject, Refund or adjustment, and Back to pending. Reject, refund, and back to pending still require a reason of at least five characters. No live decision was submitted.
- The Mathematics subject page no longer says a sample paper is unpublished, and it points preparation at the TEJAS Mathematics book.
- The English subject page no longer lists creative writing as a developed skill of this multiple-choice paper.

## Files changed

- `app/learn/dashboard/page.tsx`
- `app/learn/login/login-form.tsx`
- `app/learn/tests/[testId]/test-runner.tsx`
- `app/schools/register/review/review-dashboard.tsx`
- `components/sample-papers/SamplePapersExplorer.tsx`
- `config/navigation.ts`
- `content/olympiads/english.ts`
- `content/olympiads/mathematics.ts`
- `content/olympiads/technology.ts`
- `content/portal/catalog.json`
- `content/sample-papers.ts`
- `content/sample-papers.test.ts`
- `content/syllabus/official-2026-27.ts`
- `features/home/HomeLanding.tsx`
- `docs/audits/FRONTEND-ACADEMIC-INSPECTION.md`
- `docs/audits/CLASS3-TEMPERATURE-SOURCE-CORRECTION.md`
- `docs/audits/FRONTEND-PHASE-IMPLEMENTATION-REPORT.md`

## Sample paper descriptions

| Subject | Classes | Questions | Marking | Form |
|---|---|---:|---|---|
| English | 3–5 | 40 | 1 mark, no negative marking | MCQ |
| English | 6–8 | 45 | 1 mark, no negative marking | MCQ |
| English | 9–10 | 50 | 1 mark, no negative marking | MCQ |
| Mathematics | 3–5 | 40 | 1 mark, no negative marking | MCQ |
| Mathematics | 6–10 | 50 | 1 mark, no negative marking | MCQ |
| Future Tech | 6–8 | 40 | 1 mark, no negative marking | MCQ, IoT and Arduino |
| Future Tech | 9–10 | 50 | 1 mark, no negative marking | MCQ, IoT, Arduino, ESP32, Raspberry Pi |

## Future Tech mapping evidence

Owner mapping: Book 1 = Classes 6–8. Book 2 = Classes 9–10.

The HTML syllabus, subject page, homepage card, and Book 1 cover statement now say that. `assignedClasses` were already `[6,7,8]` and `[9,10]`. `content/olympiads/technology.ts` already said the same book split and still does.

`lib/portal/model.ts` was not changed. `booksForStreamSyllabus` still returns Book 1 and Book 2 for classes 9 and 10. That function decides which book a paid student can open. Changing it would change entitlement, so it is held for the Backend Phase.

`mappingStatus` for Book 1 remains `conflict_awaiting_approval`. Staff review reads that field. It was left unchanged so this phase does not alter the review flag.

The catalog flag `class-mapping-conflict` still records the older cover reading. It is internal review text, not the public cover statement.

The official download `public/syllabus/TEJAS_Future_Tech_Olympiad_2026-27_Syllabus.pdf` still says the Senior Group is based on Book 1 and Book 2. That PDF was not overwritten.

The Classes 9–10 sample paper still contains an Arduino section. The website description says so. The book label for that group is Book 2.

## Maths source issues left unresolved

- Class 3, `math-class-03-ebook.pdf`, PDF page 77: “2°C dropped by 6°C” has no −4°C option. Suggested correction is in `docs/audits/CLASS3-TEMPERATURE-SOURCE-CORRECTION.md`. The PDF was not edited. The three Fahrenheit conversions on that page are arithmetically correct and were not called wrong.
- Class 9, `math-class-09-ebook.pdf`, contents page: “Mensuring Space.” The website syllabus already says “Measuring Space.” No website typo was found. The e-book PDF was not edited. The rest of the Class 9 book was not reviewed page by page.

## Held for the Backend Phase

- Stop giving Classes 9–10 Book 1 through `booksForStreamSyllabus` if the owner wants the library to match the exclusive book mapping.
- Decide whether Book 1 `mappingStatus` should leave `conflict_awaiting_approval`.
- Regenerate the official Future Tech syllabus PDF so it matches the HTML.
- Any change to payment verification, refund execution, session, submission, or file-serving rules.
- Parent password reset stays blocked. No reset route or API was added or enabled. The existing `/learn/reset` page was not modified.

## Owner decisions still open

- Refund policy and legal pages.
- Publishing 2025 question papers.
- Certificate QR verification.
- Final results publication.
- Exam start time, absent-student policy, and roll-number rules.
- Leadership names and other unconfirmed official details.
- Whether the Classes 9–10 sample paper should drop its Arduino section, or whether seniors should still be tested on Book 1 topics.
- Approval to correct the Class 3 temperature options and the Class 9 book spelling in the source PDFs.

Owner feedback on PR #141: public phone and WhatsApp both use +91 79034 31900. The public pages no longer show +91 99886 90588. WhatsApp links use `https://wa.me/917903431900`. Email, address, and the convener's name were not changed. The follow-up check was `tsc` exit 0, lint exit 0 with the same two existing image warnings, `npm test` 316 passed and 0 failed, and `npm run build` exit 0.

The Preview QA for commit `033c396` is in `docs/audits/FRONTEND-PHASE-PREVIEW-QA.md`. Its overall status is `FRONTEND REVIEW — PARTIALLY VERIFIED; OWNER ACTION REQUIRED` because the signed-in student library, mock-test runner, and owner-review dialogs had no legitimate Preview session.

## Checks

- `npx tsc --noEmit`: exit 0.
- `npm test`: 315 passed, 0 failed, 0 skipped.
- `npm run lint`: exit 0. Two existing warnings, `@next/next/no-img-element`, in `app/opengraph-image.tsx` and `components/brand/TejasEmblem.tsx`. They were not introduced here. Next also warned that it inferred a workspace root from another lockfile. `next.config.ts` was not changed.
- `npm run build`: exit 0. `/sample-papers` is static.
- Local server `http://127.0.0.1:3460`: 18/18 PDFs returned 200 and `%PDF-`.
- Desktop 1280px: Sample Papers is in the nav, `scrollWidth` 1270, no horizontal overflow. English cards showed 40/45/50 and the marking sentence. Download hrefs were unchanged.
- Phone 390px: no horizontal overflow. The menu contains Sample Papers. The marking text remains on the subject cards.
- `/syllabus/technology`: Junior Book 1, Senior Book 2.
- `/syllabus/mathematics`: “Measuring Space” is present. “Mensuring” is absent.
- `/learn/login`: the email label is the new sentence. No sample-paper dialog was present.
- `/schools/register/review`: signed-out owner gate only. No Verify, Reject, or Refund was sent.
- Homepage HTML has no Event JSON-LD and no “TEJAS TEJAS”.
- E-book reader still exposes Download, Print, and Share, and still says a shared link does not skip sign-in or payment. Those controls were not weakened. Signed-in reader behavior was not retested.

## Known gaps

- Signed-in student library, mock-test submit, and owner confirmation were inspected in code and not exercised against a live account. Preview QA marked those three checks Blocked.
- Footer Support still repeats Contact, School registration, and Official documents that also appear in other columns.
- `features/home/WhyTejasSection.tsx` still mentions online examinations and concept videos. That component is not rendered by the homepage, so it was left unchanged.
- The official Future Tech syllabus PDF disagrees with the updated HTML until the PDF is regenerated.
- Classes 9–10 can still open Book 1 under the current entitlement function.
