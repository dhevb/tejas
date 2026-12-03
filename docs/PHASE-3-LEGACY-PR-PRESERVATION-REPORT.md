# Phase 3 — Legacy PR preservation review (#80–#87)

**Nothing below was executed.** All eight PRs remain open and untouched (heads unchanged since
30 Nov 2026). Evidence: live `gh pr view`, `gh pr diff --name-only` (3 Dec 2026) compared against
verified `origin/main` (eb7e7bb) and the Phase-3 integrated tree
(`integration/phase3-release-candidate` @ a26b79a). #80 already conflicts with main; #81–#87 are
stacked on #80's line and are not descendants of its current head, so none can merge into main
directly — "merge as-is" is not an option for any of them.

## PR #80 — "Master Prompt v2: P0–P2a, P3/P4a/P7" (head 13d182d, 151 files changed)

- **Vs main:** CONFLICTING already. Contains the whole stale stack base (legal drafts, countdown
  banner, reports, `lib/exam-day/*`, `lib/portal/officialBank.ts`).
- **Useful unique commits:** none that survive comparison — legal page texts were implemented
  correctly in PR #109; exam-day/official-bank helpers are superseded by integrated code.
- **Already implemented elsewhere:** essentially all usable substance (via #109–#116 + staff stack).
- **Stale/security concerns:** ship-shape conflicts; large surface of unverified draft copy (the
  reason Phases 1–2 redid the work from verified sources).
- **Recommendation: CLOSE** (after D-29a). Nothing to cherry-pick.

## PR #81 — llms/JSON-LD SEO (34 files; 11 unique-to-PR files, 23 also on integrated tree)

- Unique-not-on-integration: OG-image routes (`opengraph-image.tsx` ×4) + `lib/seo/og-card.tsx`,
  `components/seo/LastUpdated.tsx`, `lib/seo/llms.ts`, `lib/seo/seo.test.ts`,
  `docs/INDEXNOW-BLOCKED-D9.md`, `app/about/tejas-olympiad/page.tsx`, report file.
- **Already implemented elsewhere:** llms.txt/llms-full/JSON-LD via PR #116 (integrated).
- **Worth preserving:** the **OG-image helpers + routes** are the only genuinely unique value.
- **Recommendation: RETAIN until the Owner either (a) authorises a small recreate-PR for the OG
  images, or (b) closes it.** Do not cherry-pick the rest — it duplicates #116.

## PR #82 — P2b site improvements (30 files; 6 unique)

- Unique: `components/shared/MobileActionBar.tsx`, `components/shared/PrintButton.tsx`,
  `content/syllabus/class-links.ts`, `hooks/useFooterVisible.ts`, report; (`app/prepare/ebook`
  exists only on main — retired by #111, so that part is moot).
- **Already implemented elsewhere:** icons (PR #116), home/nav (PRs #109/#110).
- **Recommendation: RETAIN** — the two shared components + syllabus class-links are candidates for
  one small recreate-PR if the Owner wants them; otherwise close with #80.

## PR #83 — English RC passages + mock-test quality (12 files; 4 unique)

- Unique: `scripts/extract-english-rc-passages.mjs`, `scripts/apply-p6-mock-quality-fixes.mjs`,
  `lib/portal/mock-test-quality.test.ts`, report. The 8 shared files overlap #114's content data.
- **Genuinely unique value in the whole legacy set** (30 passages only exist here). But its data
  model conflicts with #114's and it cannot apply cleanly after M2.
- **Recommendation: RECREATE** — a fresh PR that reapplies passages on the integrated stack, **only
  after D-24** chooses the passage option. Until then RETAIN untouched. Nothing was recreated or
  published in Phase 3.

## PR #84 — Accessibility/performance (34 files; 5 unique)

- Unique: `components/shared/Hindi.tsx`, `lib/i18n/hindi.ts` (Hindi/dormant i18n — conflicts with
  the verified English-only public rule; D-35), `lib/portal/book-file.test.ts`,
  `scripts/compress-ebooks.sh`, report. 29 files overlap the integrated tree.
- **Value if curated:** book-file handling, reader/perf improvements in the shared set; **risk if
  taken wholesale:** Hindi components/search surfaces contradicting the confirmed language policy.
- **Recommendation: CHERRY-PICK selectively** — only after **D-25** fixes the scope (a11y/perf yes,
  Hindi no, unless D-35 changes). Until then RETAIN.

## PR #85 — Results readiness (14 files; 11 unique)

- Unique: `app/verify/[code]/page.tsx`, `app/results/certificate-specimens/page.tsx`,
  `components/results/{CertificateTemplates, ResultsLookupMock, VerifyPanel}.tsx`,
  `lib/results/{demo.ts, results-ui.test.tsx}`, design + report docs, and the
  **held draft migration** `supabase/held-migrations/20261201000100_tejas_p8_results_roll_number_DRAFT.sql`
  (+ `tsconfig.test.json`).
- **Concerns:** publishes specimen/verify surfaces against unconfirmed rules (Q1/Q5/Q14); the draft
  migration must never auto-apply — it is parked in `held-migrations/` and was never run.
- **Recommendation: RETAIN untouched** (design value for January results work); build for real only
  after Q1/Q5/Q14 are answered. Never merge as-is.

## PR #86 — Bank-statement reconciliation (20 files; 18 unique) (head 871c170)

- Unique: a complete second subsystem — `lib/reconciliation/*` (csv, match, statement, export,
  report, body-limit, load-payment-rows, payment-rows, types, fixtures, tests), API routes
  `app/api/owner/reconciliation/{export,statement}` and `reconciliation-panel.tsx`.
- **Relationship:** competes with approved PR #107 (same job, different machinery; #107 is in the
  integrated stack). Two reconciliation engines must not both ship.
- **Recommendation: OWNER CHOICE (D-27)** — pick #107 (integrated) or evaluate #86 in a dedicated
  security review; until then RETAIN. Not cherry-picked anywhere.

## PR #87 — P3 content cleanup (30 files; 4 unique) (head 36693e4)

- Unique: report, `content/p3-content-cleanup.test.ts`, `docs/owner-decisions/D1-exam-pattern.md`
  (`app/prepare/ebook` moot — retired by #111). 26 files overlap the integrated tree.
- **Already implemented elsewhere:** D1 options sweep, Future-Tech IoT fixes, copy sweep, Hall of
  Fame — via PRs #112/#113 with verified sources.
- **Recommendation: OBSOLETE → CLOSE** (after D-29a). No preservation needed beyond this record.

## Summary table

| PR | Unique value left | Recommendation | Gate |
|---|---|---|---|
| #80 | none | Close | D-29a |
| #81 | OG-image helpers/routes | Retain → optional recreate | D-29a |
| #82 | MobileActionBar, PrintButton, class-links | Retain → optional recreate | D-29a |
| #83 | **30 RC passages + scripts (unique)** | Recreate on integrated stack | **D-24**, D-29a |
| #84 | book-file/reader/perf parts | Selective cherry-pick | **D-25** (D-35 for Hindi) |
| #85 | results design + held migration | Retain (January) | Q1/Q5/Q14 |
| #86 | competing reconciliation engine | Owner picks one engine | **D-27** |
| #87 | none | Close | D-29a |

All recommendations are **proposals only**; every PR remains open until the Owner decides.
