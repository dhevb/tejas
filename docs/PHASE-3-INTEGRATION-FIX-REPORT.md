# Phase 3 — Integration fix report (IF-1 … IF-8)

Integration branch: `integration/phase3-release-candidate` (local QA artifact, **never pushed**),
built from verified `origin/main` eb7e7bb, HEAD `a26b79aa99e0d4d5e4a67a0c0c2578c63dd1c82d`,
36 commits ahead of main. Merge order executed exactly as proposed:
#104 → #105 → #106 → #107 → #108 → #109 → #110 → #111 → #112 → #113 → #114 → #115 → #116 → #117 → #118.
Every fix below was (1) reproduced as a failure or conflict first, (2) fixed with the smallest safe
correction preserving **both** sides, (3) covered by a regression test, (4) validated by full suite,
`tsc`, lint and production build.

New regression file: `lib/portal/integration-regressions.test.ts` (6 tests), registered once in
`package.json`.

## IF-1 — Union the `package.json` test-file list at every merge step — PASS

Reproduced: 9 of the merges stopped on `package.json` conflicts (the single-line test script).
Fix kind: mechanical union at every step (merge commits on the branch). Regression test: asserts the
integrated test list has **no duplicates** and contains every integrated staff/masterlist/regression
test file exactly once. Full `npm test` runs each listed file once.

## IF-2 — Exactly one `remoteAppendStaffAuditEvent` (PR #104 vs #105) — PASS

Reproduced: after merging #105 into the line with #104, `lib/portal/remote-store.ts` contained
**two** definitions (`rg -c "export async function remoteAppendStaffAuditEvent"` → 2).
Fix commit **`f83b6cc`**: removed the duplicate verbatim copy, kept one. Verified count = 1 in the
final tree. Regression test: exactly-one counts for all four remote staff helpers.

## IF-3 — Sitemap merge (#112 rewrite + #109 legal/results; retire /rankings, /scholarships) — PASS

Fix commit **`9eaae65`** on the integrated sitemap: all #109 routes restored (`/results`, `/privacy`,
`/terms`, `/refund-policy`), `/rankings` and `/scholarships` removed (necessarily retiring once
PR #116 noindexes them), #112's subject/syllabus/class routes retained. Live cross-check on the local
integrated build: `/rankings` 0×, `/syllabus/english` 1×, `/results` 1×, all 27 entries share the one
fixed `CONTENT_UPDATED` date (2026-12-03 IST). Regression test pins the include/exclude sets.

## IF-4 — PR #114 guard must expect PR #108's dashboard wording — PASS

Reproduced before the fix: `lib/masterlist/g6-portal.test.ts` failed on the integrated tree because
#108 replaced the dashboard's OCR text with "Reading opens after a staff member verifies your payment."
Fix commit **`5c3560a`**: guard now asserts the corrected wording (kept verbatim), and additionally
that the old phrase is absent. Real #108 wording preserved; no test was weakened — the assertion is
the same strength against the true integrated text.

## IF-5 — PR #106 correction fixtures after M2 (Maths blocked) — PASS

Reproduced before the fix: PR #106's "retain mode" test failed at publishing `mat-c07-mt01` on the
integrated tree — honestly blocked by the M2 `contentChecked` gate (placeholder Maths explanations).
Fix commit **`7086f4f`**: only the **test fixture** changed to a Future Tech target
(`ft-b1-mt01`, source entitlement `ft-book-1`) whose genuine explanations pass the gate. No product
publication change; no real content touched. Regression test pins: FT test passes `contentChecked`,
an English placeholder test does not, and Maths fixtures are not used. This matches the honest-system
reading of the combined rules; Maths publication stays blocked until D-23 is decided.

## IF-6 — PR #112 sitemap comment vs PR #111's assertion — PASS

Reproduced: #111's guard literally asserts the removal phrase is absent from `app/sitemap.ts`, which
#112's header comment contained. Fix in **`9eaae65`**: comment reworded to "Retired routes are
excluded — they redirect." Assertion untouched; both PRs' intent preserved. Regression test asserts
the file carries the safe wording.

## IF-7 — Staff-console complete-block preservation (#105 vs #106) — PASS

Reproduced: naive line-union produced near-duplicate interleaved blocks in
`components/portal/staff-console.tsx` (two audit helpers, two security panels, two tables welded
mid-function). Fix: discarded the union; concatenated the **complete** blocks — #105's credential
support card, then #106's stream-correction card — followed by closing #105's tab branch before
rendering the corrections/applications section. One manual repair was needed (two closing braces to
complete `issueResetLink()`), verified by `tsc` + build. Regression test: both complete functions
(`issueResetLink`, `applyCorrection`), both fetch endpoints, both busy-flag resets and both onClick
handlers present exactly once.

## IF-8 — Union imports, keep appended functions side-by-side — PASS

Fix kind: at every `store.ts`/`remote-store.ts` conflict the union of imports was kept and **complete**
functions preserved side-by-side (`remoteStaffPaidExportRows`, `remoteAppendStaffAuditEvent`,
`remoteStaffReconciliationRows` — one definition each in the final tree; `store.ts` imports all four
staff modules). Regression test counts each definition and checks the four store imports.

## Validation of the integrated branch (evidence)

| Check | Result |
|---|---|
| `npm test` | **338/338 PASS** (332 Phase-2-expected + 6 new regressions) |
| `npx tsc --noEmit` | PASS (clean) |
| `npm run lint` | PASS (no errors) |
| `npm run build` | PASS (production build succeeded) |
| Route smoke (local integrated build) | 21 routes 200; `/olympiads/science`, `/prepare/ebook`, `/beta` 308 |
| Auth boundary probes (unauthenticated) | export 401, reconciliation 401, reset POST 401, `/learn/dashboard` 307 |
| Auth/staff regression suites | **60/60 PASS** (RBAC, RBAC-hardening, PAN, UTR, OCR, export, reset, correction, reconciliation) |

No test was suppressed, skipped or weakened. No publication status or real user access was changed
to make anything pass. Branch retained locally, clearly named, never pushed.

**Result: IF-1 … IF-8 all PASS.**
