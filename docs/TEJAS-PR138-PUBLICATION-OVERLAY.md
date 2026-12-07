# PR #138 — Publication overlay

Date: 6 December 2026
Branch: `phase65-enforce-move-only`
Remote HEAD: `9ac1fc44b4ae9ac4e02fd51d5c88dd78d09d256a`
Preview project: `nbeslngnrsagarosuaab`
Production project: `zapccpipwxduzlnvjdmy` was not queried and was not modified.

## How a count is chosen

`publicationOf(base, override)` in `lib/portal/model.ts` returns the overlay when a row exists, and the catalog base otherwise.

The counter reads each book and test row in `content/portal/catalog.json`. It does not read the unused top-level `publicationStatus` on the catalog object. That top-level field is still `awaiting_approval`. All 18 book rows and all 90 test rows have catalog base `published`.

The live overlay is `tejas_learn_publication`, selected as `kind`, `item_id`, and `publication_status`. Any overlay value other than the exact string `published` is treated as not published and replaces the catalog base.

## Why Preview showed 0 of 18 and 0 of 90

The catalog files were present and the denominators were 8/8, 8/8, and 2/2 books and 40/40, 40/40, and 10/10 tests. A read-only aggregate before the open script found 18 book rows and 90 test rows, all `awaiting_approval`. Those overlay rows replaced the published catalog base, so the page showed 0 published.

That state matched the Preview-only close script `preview-sql/phase28-restricted-qa/02-close-preview-qa-publication.sql`. It was not a missing PDF and not a PR #138 counter defect.

## Why Preview now shows 18 of 18 and 90 of 90

The reviewed Preview-only open script `preview-sql/phase28-restricted-qa/01-open-preview-qa-publication.sql` was applied to `nbeslngnrsagarosuaab` only. A later read-only aggregate in this finalization showed:

| kind | publication_status | rows |
|---|---|---|
| book | published | 18 |
| test | published | 90 |

No `awaiting_approval` rows remained. `/learn` and `/prepare/ebook` on `https://tejas-12nupslx4-dhe-projects.vercel.app` showed English 8/8 and 40/40, Mathematics 8/8 and 40/40, Future Tech 2/2 and 10/10, total 18 of 18 books and 90 of 90 mock tests. Reading still requires a verified ₹49 payment. Publication may stay open during this QA phase. The close script was not run.

The CLI target line names `tejas-preview-pr65 (nbeslngnrsagarosuaab)`. Its word “production” is the label for that project’s primary database. It is not Production project `zapccpipwxduzlnvjdmy`.

## Wording

Before, `PublicationStatus` said: “Catalog defaults stay closed until an approved overlay marks an item published.”

That sentence is inaccurate. The catalog base for these items is published. An overlay row is what closed them, and the open script is what published them again.

Local replacement: “If a publication overlay row exists, it replaces that item’s catalog base status. With no overlay row, the catalog base status is used.”

The parent-guide sentence on `/learn` now says the totals combine the catalog base with the overlay. That sentence is in commit `8196e0d` and remains in `9ac1fc4`. Current Preview is `dpl_AKQGKr37xLEXJLTmEBJm9fWmagBw` at `https://tejas-3ybu5g9i4-dhe-projects.vercel.app`. `dpl_FeDBrnJgZdffbxP2Lf3jE3bH4UxP` is commit `8196e0d`. The earlier host `https://tejas-12nupslx4-dhe-projects.vercel.app` was commit `83f92c6`. Neither earlier host is the current Preview.

## Current live overlay — 6 December 2026, later read

The Owner dashboard numbers 0 / 18 and 0 / 90 came from `StaffConsole`, which fetches `/api/learn/staff/overview` once on mount and does not fetch again when Overview is selected. That view was not a fresh read.

A read-only query on `nbeslngnrsagarosuaab` then showed `tejas_learn_publication` with 18 book rows and 90 test rows `published`, `tejas_learn_books` 18 `published`, and `tejas_learn_tests` 90 `published`. The newest `set-publication` audit is the open script at `2026-12-06 08:24:10+00`, actor `owner-preview-qa`. No later publication audit exists. The close script was not run.

A fresh render of `/learn` and `/prepare/ebook` on `https://tejas-3ybu5g9i4-dhe-projects.vercel.app` showed English 8 of 8 and 40 of 40, Mathematics 8 of 8 and 40 of 40, Future Tech 2 of 2 and 10 of 10, total 18 of 18 books and 90 of 90 mock tests. The open script was not run again. Reloading the staff page returned HTTP 401 “Sign in again.” No new Owner session was created.

## Older documents

`TEJAS-PUBLICATION-STATUS-SCHOOLS-CLEANUP-QA.md` is the PR #76 record, when the git catalog rows were `awaiting_approval`. Its table is historical. The banner on that file points here.
