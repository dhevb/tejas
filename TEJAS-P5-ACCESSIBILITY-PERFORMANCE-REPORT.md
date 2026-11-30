# TEJAS Master Prompt v2 — P5 Accessibility & Performance Report

- Branch: `accessibility/p5-performance`
- Base: `fix/p0-p1-p2a-master-prompt-v2` (`bcc79db`)
- Worktree: `C:\Users\Admin\Desktop\tejas\tejas-p5`

## Freeze compliance

No file under `lib/registration/**`, `app/api/register/**`, `app/schools/register/**` (forms, handlers, page),
or session-secret code was edited. `git diff --name-only` against the base contains none of those paths.
The e-book file route, reader and `lib/portal/book-file.ts` were edited, as allowed.

## 1. Hindi marked with `lang="hi"` (central fix)

| Change | Where |
| --- | --- |
| New pure helper `splitHindi` / `containsDevanagari` | `lib/i18n/hindi.ts` |
| New server-safe `<Hi>` and `<Bilingual text="…">` (wraps each Devanagari run in `<span lang="hi">`, English unchanged) | `components/shared/Hindi.tsx` |
| `LocalizedText` now emits `lang="hi"` when the active locale is Hindi | `components/shared/LocalizedText.tsx` |
| `PageHero` and `SectionHeader` (eyebrow, title, subtitle) run through `Bilingual`, so every page hero and section heading, including syllabus and learn, is fixed once | `components/shared/*` |
| Explicit `lang="hi"` on Hindi-only elements | `OlympiadCard`, `FeatureGrid`, `ComingSoonCard`, `QuoteCard`, `TejasFooter`, `PublicationStatus`, `OlympiadPortal`, `WhatIsTejasSection`, about page, syllabus pages, learn page |
| Mixed "English · हिन्दी" headings, buttons, links | `/learn`, `/syllabus`, `/syllabus/[subject]`, `SyllabusQuickLinks`, home, olympiad portal |
| `SyllabusQuickLinks` `aria-label` was a mixed-language attribute (cannot carry `lang`); now `"Syllabus"` | |

Built HTML check (production build): `/syllabus/english` 12 `lang="hi"` nodes, `/` 5, `/hall-of-fame` 14.

## 2. Descriptive link and button names

- Home: stream cards "Explore more" -> "Explore TEJAS Mathematics / English / Future Tech"; "Hall of Fame" -> "View the 2025 Hall of Fame"; "Read all questions" -> "Read all frequently asked questions"; decorative "Open" in learning cards and "Explore" in Prepare cards are `aria-hidden` (the card's heading and text already name the link).
- Olympiads: "Preview →" has an `aria-label` naming the mock test; "View Hall of Fame →" has a descriptive `aria-label`.
- Documents: "View" -> visible "View PDF" with `aria-label="View PDF: <title> (opens in a new tab)"`; "Download" -> "Download PDF" with `aria-label="Download PDF: <title>"`. Visible text is contained in each accessible name (WCAG 2.5.3).

## 3. Heading order and landmarks

- `/syllabus` and `/syllabus/[subject]`: nested `<main>` -> `<div>` (production HTML now has exactly one `<main>` per page).
- `/hall-of-fame`: `CertificatePreview` heading was an H3 straight after the H1; new `headingAs` prop (default `h3`), hall of fame passes `h2`.
- `/faq`: accordion questions are now `<h3>` wrapping the toggle button; FAQ page gets a visually hidden `<h2>` ("Questions and answers") so H1 -> H2 -> H3 holds. Home and olympiad pages already had an H2 above the accordion.
- Site footer column titles H3 -> H2 so pages with only an H1 above no longer skip a level.
- `/contact`: already H1 -> H2; no change.
- `/learn/register`: page is H1, then a form with `<legend>`s and no headings; no heading skip, and the form itself is frozen, so unchanged.

## 4. E-book delivery (`lib/portal/book-file.ts`, file route, `reader.tsx`)

Server (`bookFileResponse`):
- `Cache-Control: private, max-age=86400` on 200, 206 and 304. Errors (401/403/404/416) stay `no-store`.
- Entitlement is unchanged: sign-in, publication, payment, class and reader-fetch checks run before any byte is read, including for Range requests.
- `Accept-Ranges: bytes`; single-range `Range` -> `206` with `Content-Range` and `Content-Length`; suffix and open-ended ranges; `416` + `Content-Range: bytes */size` when unsatisfiable; malformed, wrong-unit or multi-range headers fall back to a full `200`.
- `ETag`, `Last-Modified`, `If-None-Match` -> `304`, `If-Range` honoured (stale validator -> full 200). `Vary: Cookie`.
- File is streamed with `createReadStream` + `Readable.toWeb`; no `readFile` of the whole PDF. A missing file now returns a clean 404 JSON instead of a 500.

Reader:
- `disableRange: false`, `disableStream: false`, `disableAutoFetch: true`, `rangeChunkSize: 256 KiB`; pdf.js loads by URL (`withCredentials`) instead of an in-memory `data` buffer.
- A 1 KiB `Range` probe keeps the readable 401/403 messages and the `%PDF` sanity check without buffering the book. HTTP status errors raised later by pdf.js are mapped to the same messages.
- Progress UI: `Opening book… N%` with an accessible `role="progressbar"` (`data-testid="ebook-opening"`).

Trade-offs to know about:
- The browser may serve a book from its private cache for up to 24 h; a revocation therefore reaches that browser's cached copy only after expiry. Revocation is still immediate for any request that reaches the server.
- With ranges, entitlement is checked once per range request (the reader issues a few per book). If the entitlement lookup is slow in production, raise `rangeChunkSize`.
- Not exercised in a real browser against a signed-in session in this run; server behaviour is covered by tests below, reader behaviour by tsc/lint/build only.

## 5. `scripts/compress-ebooks.sh`

Ghostscript (`pdfwrite`, `/ebook` preset by default, `GS_PDFSETTINGS` / `GS_IMAGE_DPI` overrides) then `qpdf --linearize --object-streams=generate`. Linearised output is what lets range loading show page 1 quickly.

- Writes `<name>.compressed.pdf` **beside** each original in `content/portal/sources` (or any dir/files passed in). Originals are never modified; refuses to overwrite the source; skips existing outputs unless `FORCE=1`; `DRY_RUN=1` lists only.
- Validates each result (`qpdf --check`, page count equal to the original) before writing it.
- Writes `ebook-compression-manifest.tsv` with original/compressed bytes, SHA-256 of both, percent saved and page count.
- `.gitignore` excludes `*.compressed.pdf` and the manifest so they cannot be committed by accident. Nothing in the catalog points at them: production keeps serving the original PDFs.
- Verified: `bash -n` syntax check, and the dependency pre-check fails cleanly when `gs`/`qpdf` are missing. **Not run end to end**, because Ghostscript and qpdf are not installed on this Windows machine. Run it on Linux/macOS or after installing them, then review the output before any swap.

## 6. Home images

`features/home/HomeLanding.tsx` and `TejasEmblem` now use `next/image`: hero is `priority` with `sizes="(min-width: 1024px) 50vw, 100vw"`; the three stream images and the school courtyard image are lazy with matching `sizes`; the 806 px seal is requested at its rendered width (48–224 px) instead of full size. The only remaining `<img>` is the OG-image route (`app/opengraph-image.tsx`), which cannot use `next/image`; it is the one pre-existing lint warning.

## Tests and checks

| Check | Result |
| --- | --- |
| `npm test` | 183 pass, 0 fail |
| `npx tsc --noEmit` | clean |
| `npm run lint` | 0 errors; 1 pre-existing warning (`app/opengraph-image.tsx` `<img>`) |
| `npm run build` | success |
| `next start` smoke on `/`, `/syllabus/english`, `/documents`, `/hall-of-fame`, `/faq` | one `<main>`, `lang="hi"` present, `aria-label`s present, `next/image` markup present |

New tests:
- `lib/portal/book-file.test.ts` (added to `npm test`): `parseByteRange` (closed, open, suffix, clamping, unsatisfiable, malformed, multi-range), cache-policy constant, `splitHindi` round trip.
- `lib/portal/portal.test.ts`: real PDF through `bookFileResponse` — 200 headers (`Cache-Control: private, max-age=86400`, `Accept-Ranges`, `Content-Length`, `ETag`); 206 for `bytes=0-1023` and `bytes=-100` with exact bytes; 416; `If-Range` stale/fresh; 304; Range request for a wrong-class book returns 403 `no-store`; Range request without reader headers returns 403 with no PDF bytes.

## Not done / deferred

- Hindi inside `app/schools/register/**` and `app/learn/register/register-form.tsx` (long bilingual labels and error strings) was left alone because of the freeze on school forms and registration handling; a follow-up can run those strings through `Bilingual` once the freeze lifts.
- No automated axe/Lighthouse run; checks were by build output and markup inspection.
