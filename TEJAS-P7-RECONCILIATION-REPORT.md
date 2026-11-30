# TEJAS P7 — Bank reconciliation (Master Prompt v2, remaining P7)

Branch: `security/p7-privacy-reconciliation`  
Base: `fix/p0-p1-p2a-master-prompt-v2` (tip `095fd78`)

## Scope decisions

| Item | Status |
| --- | --- |
| CSP (report-only), Dependabot, policy pages (`/privacy`, `/terms`, `/refund-policy`) | **Not duplicated.** Already present on the base branch (PR #80). Verified: `next.config.ts` CSP header, `.github/dependabot.yml`, policy routes and sitemap entries exist. |
| 1. Owner-only "Payments for bank reconciliation" export (CSV + XLSX) | **Done** |
| 2. Owner-only bank statement upload + UTR/amount matching, three lists | **Done** |
| 3. Synthetic sample statements + unit tests | **Done** (22 tests) |
| 4. Staff session fail-closed | **BLOCKED FREEZE** — documented below, no code change |

## Freeze compliance

- No change to payment status / approve / reject / refund code paths. Nothing in the new code imports or calls `updatePayment`, `reviewPayment`, `remoteReviewPayment`, `reportPayment*`, `attachReceipt`, `claimUtr`, `releaseUtr` or `noteUtr`. A unit test statically scans every new source file for those identifiers and for any write-style HTTP verb (the only `POST` is the owner statement upload from the browser panel, which is a read-only comparison).
- `lib/registration/**` is untouched. It is imported read-only: `registrationOwnerAuthorised` (`staff.ts`), `listStoredRegistrations` and the `RegistrationRecord` type (`store.ts`), `presentFee` (`fee.ts`), `utrKey` (`utr-claim.ts`).
- New files are only under `lib/reconciliation/**` and `app/api/owner/reconciliation/**`, plus owner review UI wiring:
  - new `app/schools/register/review/reconciliation-panel.tsx`
  - 3 lines in `app/schools/register/review/review-dashboard.tsx` (import + `<ReconciliationPanel />`)
  - 1 line in `package.json` (`npm test` lists test files explicitly, so the new test file had to be added).

## What was built

### API (both owner-only: `registrationOwnerAuthorised()` first, `401` otherwise, `Cache-Control: no-store`)

- `GET /api/owner/reconciliation/export?format=csv|xlsx&from=YYYY-MM-DD&to=YYYY-MM-DD&channel=all|school|individual|ebook`
- `POST /api/owner/reconciliation/statement` (multipart: `file` `.csv`/`.xlsx` ≤ 5 MB, optional `from`/`to`/`channel`, `format=json|csv|xlsx`). The file is parsed in memory only; it is not written to disk, logged or stored. Same-origin check on top of the `SameSite=Lax` owner cookie.

### Export columns

Date/time (IST), Channel (school / individual / ebook), Reference or student id, Payer, Entered UTR, OCR UTR, Expected amount, OCR amount, Beneficiary match, Approval method, Status, **Bank statement matched Y/N (always empty)**.

- Date range is inclusive, interpreted in India Standard Time.
- No PAN, proof files, bank account numbers or secrets are in any row type. A test confirms a school PAN on the source record never reaches the export.
- Text cells use the same formula-injection guard as `lib/registration/reports.ts` (leading `= + - @` gets an apostrophe; also tab/CR). The registration guard function is not exported, so `lib/reconciliation/csv.ts` re-implements the same rule and a test asserts parity against `registrationsToCsv` output. XLSX text cells are guarded the same way and never written as formulas.

### Matching

- Match key = UTR (case/whitespace-insensitive, via `utrKey`) **and** amount (compared in paise). Entered UTR is tried first, then OCR UTR.
- Bank UTRs are found in the UTR/reference column or as tokens inside the narration (UPI/NEFT/IMPS style, hyphen/slash separated).
- Each bank credit is consumed once. Duplicate credits and duplicate UTRs are reported with a note.
- Three lists: **Matched**, **In app, not in bank**, **In bank, not in app**. A UTR found with a different amount appears in both unmatched lists with an explanatory note.
- Bank debits are skipped (counted). App payments with no UTR are counted, not compared. Bank rows outside the chosen date range are ignored.
- Statement narration is returned with PAN-shaped tokens redacted and capped at 140 characters.
- Result can be viewed in the owner dashboard or downloaded as CSV / XLSX (three sheets + summary).
- Statuses are never mutated; there is no write path.

### Data sources (read-only)

- School and individual registrations: `listStoredRegistrations()`.
- E-book: `tejas_learn_entitlements` + `tejas_learn_students` (Supabase GET) or `portal.json` in file mode; OCR UTR / approval method from `tejas_payment_utrs` (registry) when it exists.

### Owner UI

A "Bank reconciliation" panel in the owner registration review page: date range + channel filters, CSV/XLSX download links, statement upload, and the three result tables.

## Known data limitations (not invented)

- **OCR amount figure is not persisted anywhere** by the app (only the boolean "amount matched expected"). The column shows `matched expected` / `did not match expected` / empty, and the XLSX Notes sheet says so.
- **E-book beneficiary match is not persisted**; the column is empty for e-book rows. E-book OCR UTR is available only when the `tejas_payment_utrs` registry exists (migration `20261123_payment_utr_registry_and_ocr.sql`); otherwise empty.
- E-book entitlements have no creation timestamp column, so e-book "Date/time" is `reported_at`.
- Legacy school registrations without `enteredUtr` fall back to `transactionReference`.

## No bank secrets in git

- Fixtures are synthetic (`lib/reconciliation/fixtures/`), prefixed `SYN`, with no account numbers. One deliberate fake PAN-shaped token (`ABCDE1234F`) exists solely to test redaction. A test rejects fixtures with account-like digit runs or without a `SYN` marker.
- `lib/reconciliation/.gitignore` ignores `private/`, `*.statement.*`, `*.real.*`.
- No credentials, endpoints or account details were added.

## 4. Staff session fail-closed — BLOCKED FREEZE

Finding (read-only review of `lib/registration/staff.ts`, `sessionAllowed`):

- Named staff sessions: when the staff directory returns `missing` or `down`, `sessionAllowed` returns `session.subject === STAFF_RECOVERY_SUBJECT`, so named sessions are denied (fail closed).
- Owner recovery session (`subject === recovery`, version 0 or any version when the directory is `missing`/`down`) remains **allowed** when the staff directory is unavailable. This is a deliberate break-glass path today, but it means the owner gate is fail-open on directory outage for that one subject.

Changing this requires editing `lib/registration/staff.ts` (and its tests), which is inside the registration FREEZE. **No change was made.** Recommended follow-up once the freeze is lifted and the Owner approves the break-glass policy: either keep recovery as the documented exception with an explicit alert/log, or require a valid recovery-token signature check plus short TTL when the directory is down. The new reconciliation routes inherit whatever `registrationOwnerAuthorised` does, so they will pick up the fix automatically.

## Verification

| Command | Result |
| --- | --- |
| `npm test` | 201 tests, 201 pass, 0 fail (22 new in `lib/reconciliation/reconciliation.test.ts`) |
| `npx tsc --noEmit` | clean |
| `npm run lint` | no errors (only the 2 existing `<img>` warnings) |
| `npm run build` | success; `/api/owner/reconciliation/export` and `/statement` built as dynamic routes |

## Owner usage note

1. Open the owner registration review page → "Bank reconciliation".
2. Choose a date range / channel, download the payments file, and optionally fill the last column by hand.
3. Upload the bank statement (CSV/XLSX). Review the three lists. Nothing is saved or changed.
