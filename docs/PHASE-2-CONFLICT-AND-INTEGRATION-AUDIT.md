# Phase 2 — Conflict and Integration Audit

Date: 3 December 2026 · Method: disposable local branch `tmp/phase2-integration`
(created from `origin/main`, merged PRs one by one with `--no-commit`,
resolutions applied and tested, **branch deleted afterwards, never pushed**).
No PR, branch or Production state was changed by this audit.

## Scenario A — proposed release order (#104 → #117, numeric)

| Step | Result | Conflicts |
|---|---|---|
| #104 | Clean | — |
| #105 | Conflict | `lib/portal/store.ts` (import block), `package.json` (test list) |
| #106 | Conflict | `lib/portal/store.ts`, `app/learn/staff/staff-console.tsx`, `package.json` |
| #107 | Conflict | `lib/portal/store.ts`, `lib/portal/remote-store.ts` (two appended functions), `package.json` |
| #108 | Clean | — |
| #109 | Conflict | `package.json` only |
| #110 | Conflict | `package.json` only |
| #111 | Conflict | `app/sitemap.ts`, `lib/registration/registration.test.ts` (copy guards), `package.json` |
| #112 | Conflict | `app/sitemap.ts` (rewrite), `next.config.ts` (redirects), guard comment, `package.json` |
| #113 | Conflict | `package.json` only |
| #114 | Conflict | `package.json`; dashboard auto-merged but **semantic** test failure (below) |
| #115 | Conflict | `package.json` only |
| #116 | Conflict | `package.json` only (`json-ld.ts`, `HomeLanding.tsx`, `learn/page.tsx` auto-merged clean) |
| #117 | Clean | — |

## Semantic (non-textual) failures found only on the combined tree

1. **#108 × #114 guard**: #114's test asserted the old dashboard OCR sentence
   to prove non-duplication; after #108 (correctly) replaces that sentence,
   the assertion fails. Resolution: assert #108's corrected wording instead.
2. **#114 (M2) × #106 fixture**: #106's stream-correction tests publish a
   Mathematics test in setup. After M2 (`explanationAvailable: false` for
   placeholder tests), the publication gate honestly refuses. Resolution used
   in the dry-run (same pattern as Phase 1): move the fixture's source stream
   to Future Tech (`ft-book-1`/`ft-b1-mt01`, genuine explanations). Product
   behaviour is unaffected — Production tests are already published via stored
   state; only *new* publish actions for placeholder tests are blocked.
3. **#111 × #112 sitemap comment**: #111's test asserts the sitemap source
   contains no `/beta` string; #112's sitemap header comment mentions the
   retired routes by name. Resolution: reword the comment (zero behaviour
   change). Alternative: relax the assertion to route entries.
4. **staff-console union breakage**: naïve line-union of the #105/#106 console
   blocks drops shared structural lines (`try {`, `return;`, braces) and
   produces invalid syntax (caught by `tsc`, not by unit tests — the console
   is not imported by tests). Resolution: keep both feature blocks **complete**
   (reset block from #105, correction block from #106) concatenated.
5. **Duplicate helper**: #104 and #105 independently add
   `remoteAppendStaffAuditEvent` (identical bodies) at different places in
   `remote-store.ts`; git merges both → duplicate export (caught by `tsc`).
   Resolution: keep one definition.

## Required integration fixes (apply on the release/integration branch, in order)

| ID | Fix | Where |
|---|---|---|
| IF-1 | Union the `test` script file list at every step (mechanical) | `package.json` |
| IF-2 | Keep exactly one `remoteAppendStaffAuditEvent` | `lib/portal/remote-store.ts` |
| IF-3 | Sitemap: take #112's rewrite, re-add #109's `/results`, `/privacy`, `/terms`, `/refund-policy`; remove `/beta` (already absent); once #116's `noindex` lands, also remove `/rankings` + `/scholarships` so the sitemap never advertises noindexed routes | `app/sitemap.ts` |
| IF-4 | Update #114's dashboard guard to expect #108's wording ("Reading opens after a staff member verifies your payment.") | `lib/masterlist/g6-portal.test.ts` |
| IF-5 | Move #106's correction-test fixtures to a Future Tech source stream (or the Owner accepts the M2 publication consequence and fixtures are adjusted accordingly) | `lib/portal/staff-stream-correction.test.ts` |
| IF-6 | Reword #112's sitemap header comment (or relax #111's string assertion) | `app/sitemap.ts` |
| IF-7 | In `staff-console.tsx`, keep merged feature blocks complete — never line-union near-duplicate JSX/state blocks | `app/learn/staff/staff-console.tsx` |
| IF-8 | `lib/portal/store.ts` / `remote-store.ts`: import unions + appended functions side by side (proven pattern) | both files |

## Integrated-tree evidence (after IF-1…IF-8 on the disposable branch)

- `npm test`: **332/332 pass** (263 base + 69 added across the programme)
- `npx tsc --noEmit`: clean · `npm run lint`: clean (one pre-existing warning)
- `npm run build`: succeeds
- Local built-server smoke: `/`, `/olympiads`, `/faq`, `/learn`, `/llms.txt`,
  `/sitemap.xml`, `/results`, `/privacy` → 200; `/olympiads/science`,
  `/prepare/ebook`, `/beta` → 308; sitemap contains `/syllabus/english` +
  `/results`, excludes `/rankings` + `/beta`; homepage HTML has the exam-day
  block and no "Register Now".
- Line-ending note: dry-run resolutions were applied with scripts that
  normalised some files to LF. At real release, merges happen through git, so
  this is a dry-run artefact only — re-check `git diff --stat` noise if a
  release branch is ever built by hand.

## Scenario B — legacy PRs against the integrated tree (`git merge-tree`)

All eight legacy branches conflict with the integrated tree
(#80: 26 files, #81: 34, #82: 33, #83: 30, #84: 39, #85: 27, #86: 27,
#87: 42). Counts are inflated by their stale merge-base (they diverge from
`f380141`-era main and from each other), so treat them as "cannot merge —
recreate or cherry-pick", not as precise edit sizes.

File-overlap highlights (files touched by 2+ PRs across the whole set):
`package.json` (18 PRs), `features/home/HomeLanding.tsx` (8),
`components/olympiads/OlympiadPortal.tsx` (7), `app/sitemap.ts` (5),
`lib/portal/store.ts` (6 of #104–#108 + #83), `app/learn/staff/staff-console.tsx`
(#104–#107), `content/portal/catalog.json` (#83 × #114),
`app/learn/tests/[testId]/test-runner.tsx` (#83 × #114),
`app/llms.txt/route.ts` + `app/llms-full.txt/route.ts` (#81 × #116),
`app/favicon.ico` + `app/apple-icon.png` (#82 × #116),
`app/schools/register/review/review-dashboard.tsx` (#86 × #115).

## Ordering guidance proven by the dry-run

Merging #104–#108 **before** #109–#117 works with the eight fixes above.
Reversing the halves also works textually for most files, but #114 would then
land its guard/fixture assumptions first and #106/#108 would need the same
fixes in the opposite direction — no advantage. Keep numeric order.
#117 (tracker) and this Phase-2 docs PR can merge at any point (docs only).
