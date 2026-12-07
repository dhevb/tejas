# PR #141 Frontend Phase — Preview QA

**Overall status:** `FRONTEND REVIEW — PARTIALLY VERIFIED; OWNER ACTION REQUIRED`

This report records the Preview QA for the current PR head at the time of testing. It does not merge the PR, deploy Production, or change student, payment, or owner records.

| Area | Status |
|---|---|
| Preview deployment identity | Verified |
| Public routes | Pass |
| Contact number and links | Pass |
| Sample Papers and PDFs | Pass |
| Responsive desktop/mobile | Pass |
| Student library | `BLOCKED — no Preview Student account exists` |
| Mock-test interactions | `BLOCKED — no Preview Student account exists` |
| Owner Review dialogs | Pass — four confirmations opened and cancelled; no Confirm click |
| Payment page, signed-in UI | `NOT VERIFIED — no Preview Student account exists` |
| Popup exclusions | Pass |
| TypeScript, lint, tests, build | Recorded below |
| Deferred academic issues | Documented |
| Production changes | None |

## Preview deployment identity

| Item | Value |
|---|---|
| PR | [#141](https://github.com/dhevb/tejas/pull/141), OPEN, not draft, `mergedAt` null |
| Head tested | `033c3963dad6c2452a4587aa3709dd99ddb0d315` |
| GitHub deployment | `8356108608`, environment Preview, state success, created 2026-12-07T17:49:55Z |
| Deployment URL | https://tejas-8r24f1dqi-dhe-projects.vercel.app |
| Stable Preview alias used for the checks | https://tejas-git-feature-frontend-phase-dhe-projects.vercel.app |
| Vercel deployment ID | `dpl_Ge8omC2FqNck5cw277A2G7TwCb6Z` |
| Target / state | preview / READY |

The latest Production GitHub deployment seen during this QA is still `8350365872`: environment Production, state success, created 2026-12-07T14:15:49Z, commit `974c63074314986a113073d332837361ba78b397`, target URL https://tejas-2lz6aesum-dhe-projects.vercel.app. That is earlier than the Preview and is a different commit. No Production deployment was created or promoted in this QA.

Unauthenticated `fetch` against the Preview alias receives Vercel deployment protection (`302` to `vercel.com/sso-api`). The browser session already allowed the pages to render. Route and PDF results below are from that browser session. No bypass cookie or token was copied into this report.

## Public routes

These routes returned HTTP 200 in the authenticated browser and rendered a visible page. The retired number `99886` / `90588` was absent from the rendered text. Phone text `+91 79034 31900`, `tel:+917903431900`, and `https://wa.me/917903431900` were present on the pages that include the site footer.

| Route | Result |
|---|---|
| `/` | Pass. Title and Future Tech card say Book 1 is Classes 6–8 and Book 2 is Classes 9–10. Registration status is Closed. |
| `/contact` | Pass. Phone and WhatsApp both show `+91 79034 31900`. |
| `/sample-papers` | Pass. Page states 18 PDFs. |
| `/schools/register` | Pass. Closed state. No registration was submitted. |
| `/learn` | Pass. Public parent guide. This is not the signed-in library. |
| `/learn/login` | Pass. Label: “Email used when creating the student account”. |
| `/faq` | Pass. Expanded “How do schools participate?” ends: “Write to tejas@dhe.org.in or call +91 79034 31900. WhatsApp uses the same number.” |
| `/olympiads/english` | Pass. Marks 40 / 45 / 50. Skill line is multiple-choice, not short writing tasks. |
| `/olympiads/mathematics` | Pass. Marks 40 for Classes 3–5 and 50 for Classes 6–10. |
| `/olympiads/technology` | Pass. Book 1 Classes 6–8, Book 2 Classes 9–10. Junior 40, Senior 50. |

Footer Contact on `/olympiads/mathematics` navigated to `/contact`. The mobile menu opened and showed Olympiads, Learning, Syllabus, Sample Papers, School Registration, and Portal.

`/learn/dashboard` followed through to `/learn/login`. There is no signed-in student library on this browser.

`/learn/pay` opened in a fresh tab and the document landed on `/learn/login`. The payment form was not shown. One earlier same-origin `fetch` reported HTTP 500 for `/learn/pay`; later document navigation did not show an error page and was not reproduced as a rendered failure. No payment was started.

`/schools/register/review` shows the owner token gate only. No token was entered.

## Contact number and links

Pass.

- Display: `+91 79034 31900` on the contact page, footer, FAQ, and `/learn` support block.
- Phone link: `tel:+917903431900`.
- WhatsApp link: `https://wa.me/917903431900`.
- `+91 99886 90588` was not found in the rendered public pages checked above.

## Sample Papers and PDFs

Pass.

English cards: Classes 3–5 have 40 questions, Classes 6–8 have 45, Classes 9–10 have 50. Each card says 1 mark and no negative marking.

Mathematics cards: Classes 3–5 have 40 questions. Classes 6–10 have 50.

Future Tech: one common PDF for Classes 6–8 (40 questions) and one common PDF for Classes 9–10 (50 questions).

All 18 Preview PDF URLs returned HTTP 200, `content-type: application/pdf`, and the `%PDF-` signature:

- English Classes 3–10, eight files, about 1.60–1.61 MB each.
- Mathematics Classes 3–10, eight files, about 1.60–1.88 MB.
- `future-tech-classes-6-8-sample-paper.pdf` and `future-tech-classes-9-10-sample-paper.pdf`.

The browser also opened `/sample-papers/english/english-class-3-sample-paper.pdf`. The tab was reclaimed before a PDF-viewer screenshot was saved. The byte check above is the file evidence.

## Responsive desktop and mobile

Pass for the widths that were measured. No horizontal overflow (`scrollWidth` greater than the viewport) was found.

| Viewport | Routes measured with no overflow |
|---|---|
| 1280×800 | `/`, `/contact`, `/sample-papers`, `/schools/register`, `/faq`, `/olympiads/mathematics` |
| 390×844 | `/learn`, `/contact`, `/sample-papers`, `/learn/login`, `/olympiads/english`, `/olympiads/technology` |
| 1920 | `/` and `/learn` also had no overflow before the narrower checks |

`/olympiads/english` was rendered at 1280 and `/` was rendered at 390 with the mobile menu control. Those two snapshots were taken, then the browser tab was reclaimed before a second `scrollWidth` reading. `/schools/register`, `/faq`, and `/olympiads/mathematics` were not given a separate 390 `scrollWidth` reading. Their 1280 or 390 siblings in the same layouts did not overflow, and the rendered pages showed stacked text and a usable menu.

At 1280×800 the fixed “Student portal” button sits over the lower edge of the disabled contact form. The same link is already in the header. The field can be scrolled. This was not changed in this QA.

Screenshots in `docs/qa-screenshots/pr141-frontend/`:

- `pr141-1280-home.png`
- `pr141-1280-home-popup.png`
- `pr141-1280-contact.png`
- `pr141-1280-sample-papers-english.png`
- `pr141-390-learn.png`
- `pr141-390-contact.png`
- `pr141-390-sample-papers.png`
- `pr141-390-login.png`
- `pr141-390-menu.png`

## Student library

`BLOCKED — no Preview Student account exists`

The Owner confirmed that no Preview Student account exists. No password was requested, entered, or reset. Entitlements and paid status were not changed. Production student records were not used.

## Mock-test interactions

`BLOCKED — no Preview Student account exists`

The timer, question navigation, unanswered count, answer changes, submit confirmation, cancel, and final submission live in the signed-in student runner. The Owner confirmed that no Preview Student account exists. No test was opened or submitted.

## Owner Review dialogs

Pass, after the Owner signed in manually. The earlier signed-out gate is superseded by the “Owner Review UI” section below. Confirm was not clicked.

## Popup exclusions

Pass for the routes that were observed in a fresh tab before any dismiss.

The notice waits 4.5 seconds and uses `sessionStorage` key `tejas-sample-papers-shown` per tab. Dismissal uses `localStorage` key `tejas-sample-papers-dismissed-2026-27`. Exclusion checks were made in new tabs before that dismiss key was set. The homepage dialog was allowed to appear in its own tab during the same interval.

| Route | Observed result |
|---|---|
| `/` | Dialog appeared: “Prepare for TEJAS Olympiad with Free Sample Papers!” with Close, Download Free Sample Papers, and Explore Later. |
| `/contact` | Dialog appeared. This route is not an exclusion. |
| `/learn` | No dialog after the delay. |
| `/learn/login` | The payment-route tab landed here and showed no dialog after the same delay. |
| `/schools/register` | No dialog. Registration was not started. |
| `/sample-papers` | No dialog at 1280 before dismiss. |
| `/learn/pay` | Document redirected to `/learn/login` before a payment form rendered. The form itself is Not verified. No payment was started. |
| `/learn/register` | Not verified as its own timed wait. It is under the same `/learn/` exclusion observed on `/learn`. |

Explore Later was used only after those observations, so later pages would not be covered by the dialog. That click writes the dismiss key in this browser only.

## Automated checks

Run in `tejas-frontend-phase` at `033c396` during this QA. Build was local verification only. Nothing was deployed.

| Check | Result |
|---|---|
| `npx tsc --noEmit` | Exit 0 |
| `npm run lint` | Exit 0. Two existing `@next/next/no-img-element` warnings in `app/opengraph-image.tsx` and `components/brand/TejasEmblem.tsx`. Next also warned that it inferred the workspace root from another lockfile. |
| `npm test` | 316 tests, 316 pass, 0 fail, 0 skipped, 0 todo. Exit 0. |
| `npm run build` | Exit 0 |

No Frontend defect was reproduced that required a code change, so no new regression test was added.

## Deferred academic issues

These remain Owner-review items. The PDFs and entitlement rules were not edited.

1. The official Future Tech syllabus PDF still says the Senior Group is based on Book 1 and Book 2. The public pages say Book 1 is Classes 6–8 and Book 2 is Classes 9–10.
2. The Class 3 Maths source PDF temperature question (night 2°C dropped by 6°C) does not offer −4°C.
3. The Class 9 Maths source PDF table of contents spells “Mensuring Space”.

`lib/portal/model.ts` was not changed. Classes 9–10 entitlement behaviour is unchanged.

## Production changes

None. PR #141 remains open and unmerged. No Production deployment, database mutation, payment, registration, student correction, or owner decision was performed.

## Follow-up commit

The visual evidence above is for commit `033c396` and deployment `dpl_Ge8omC2FqNck5cw277A2G7TwCb6Z`. Documentation commit `98b73d15f5e635ad2558f9652882ba4b726ed4a8` added this report. Its Preview deployment `8356898807` is success, target https://tejas-33atsn5ot-dhe-projects.vercel.app. That commit does not change the application.

## Remaining access check

Rechecked on https://tejas-git-feature-frontend-phase-dhe-projects.vercel.app after the documentation Preview was READY. No password, token, cookie, or JWT was read or entered. No account was created.

| Required session | Existing legitimate Preview account available? | Safe next step |
|---|---|---|
| Student | No | The Owner confirmed that no Preview Student account exists. Library and mock-test checks stay blocked. No account was created. |
| Owner | Yes | The Owner signed in manually in the existing Preview browser. This QA did not read or enter the token. |

| Check | Result | Evidence |
|---|---|---|
| Student library | `BLOCKED — no Preview Student account exists` | Owner confirmation. No student session was created. |
| Mock-test interactions | `BLOCKED — no Preview Student account exists` | The runner needs that student session. No test was opened or submitted. |
| Payment form | `NOT VERIFIED — no Preview Student account exists` | Owner authentication was not treated as student payment access. No payment page was opened in this pass and no order was created. |

## Owner Review UI

The Owner confirmed that login was complete. The existing browser tab at https://tejas-git-feature-frontend-phase-dhe-projects.vercel.app/schools/register/review then showed the dashboard: heading “Registration review”, Owner logout, status cards, class and stream tables, and five Preview records labelled TEST DATA. No token was read.

The four actions were opened on one Preview test record whose actions were all enabled. Each click only opened the confirmation. **Confirm was not clicked.** After each Cancel the dialog closed and all four actions were still enabled. The five status labels remained on the page: Proof Submitted / Verification Awaiting, Payment Verified / Amount Received, Payment Pending, Rejected / Not Received, and Refund/Adjustment Pending.

| Dialog | Wording observed | Cancel | Result |
|---|---|---|---|
| Verify (`Mark verified`) | “Confirm: Mark verified. This records the payment as verified. Confirmed amounts are counted as received.” Reason: “No reason entered.” Confirm and Cancel both present. | Returned to the review actions with no dialog. | Pass |
| Reject | “Confirm: Reject. This records the payment as rejected.” Reason: “No reason entered.” | Same unchanged actions. | Pass |
| Refund | “Confirm: Refund or adjustment pending. This records a refund or adjustment. It is not counted as received.” | Same unchanged actions. | Pass |
| Back to pending | “Confirm: Back to pending. This moves the registration back to awaiting payment. It is not counted as received.” | Same unchanged actions. | Pass |

Screenshots, dialog only:

- `docs/qa-screenshots/pr141-frontend/pr141-owner-verify-dialog.png`
- `docs/qa-screenshots/pr141-frontend/pr141-owner-reject-dialog.png`
- `docs/qa-screenshots/pr141-frontend/pr141-owner-refund-dialog.png`
- `docs/qa-screenshots/pr141-frontend/pr141-owner-back-to-pending-dialog.png`

No Frontend defect was reproduced. No application code was changed, so TypeScript, lint, tests, and build were not run again.

Student Library and Mock Test remain blocked, so the Frontend phase is not fully complete.

### Owner action still required

A Preview Student account is still required before the library, mock-test runner, and signed-in payment form can be checked. Do not submit a real student's test or a payment.
