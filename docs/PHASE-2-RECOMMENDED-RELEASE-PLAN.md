# Phase 2 — Recommended Release Plan (NOT executed)

Date: 3 December 2026. This plan is a proposal for the Owner. Nothing in it
has been run: no merges, no rebases, no deployments.

## Recommended PR order (one release train)

1. **Docs first (any time, zero code risk):** #117, then this Phase-2 docs PR.
2. **Staff cluster:** #104 → #105 → #106 → #107 → #108, applying IF-1, IF-2,
   IF-7, IF-8 as each lands (see conflict audit). #106 additionally needs
   IF-5 once #114 is in the same train — apply IF-5 with #114's step.
3. **Frontend/content:** #109 → #110 → #111 → #112 → #113 → #114 → #115 →
   #116, applying IF-1 at each step, IF-3 + IF-6 at #111/#112, IF-4 at #114.
4. **After this train is live and stable:** commission the #83 recreation
   (passages, D-24) as a fresh PR from the new main; decide #84/#86
   cherry-picks separately. Close #80, #81, #82, #85, #87 per D-29a/D-26
   once the train is verified (closing is bookkeeping, do it last).

## Integration branch protocol (per release)

- Build the release on a fresh branch from the then-current `origin/main`;
  merge PRs in the order above; apply the numbered IF fixes as ordinary
  commits on that branch (never rewrite the source PRs' history without the
  Owner's instruction).
- Hard gates on the integrated branch before any PR to main:
  `npm test` fully green (expect ≈332 tests), `npx tsc --noEmit` clean,
  `npm run lint` clean, `npm run build` succeeds.
- Preserve CRLF line endings (merge through git; do not hand-normalise).

## Required Owner decisions before release

- D-28 (visual QA method) — blocks the QA gate for every PR.
- D-23 (M2 publication consequence) — accept before #114 lands.
- D-30 (₹98 Production scan) — only if #107 is to be used on real data in
  the same release window; not needed to merge the code.
- Q7 (legal wording) — only if the "Draft — under review" note must come
  off in this release; the pages are safe to ship as drafts.

## Required Preview visual checks (once D-28 is answered)

At 375px, 768px, 1366px and 1920px, per PR preview (or the integrated
preview): navigation + mobile menu (open/close, Esc, accordion), homepage
(exam-day box, CTAs), About, Contact (channels table, no form), Resources,
Prepare hub, Olympiads listing + three subject pages, syllabus index +
subject pages (PDF links), FAQ (categories, anchors, collapsed answers in
HTML), Hall of Fame (school filter), student portal (login, dashboard
states, mock-test runner countdown/save/confirm, result page), Owner review
dashboard (confirmed-only cards, confirmation dialog), plus `/results`,
`/privacy`, `/terms`, `/refund-policy`, `/llms.txt`. Record per-page
pass/fail with screenshots; do not substitute HTTP checks for this gate.

## Rollback considerations

- The Vercel main-branch gate (`git.deploymentEnabled.main=false`) means a
  bad merge does not auto-deploy; Production changes only through the
  Owner's explicit deployment action, which can be reverted by
  redeploying/aliasing the previous verified deployment
  (`dpl_CGXqgC9KJobHeK4ea32sWRnNFch6` at plan time).
- No PR in the train changes the database schema, so rollback is code-only.
  The riskiest data change is #114's catalog flags: reverting it restores
  `explanationAvailable: true` for placeholder tests (the pre-M2 state) with
  no student-data impact.
- #106 corrections write audited entitlement changes when *used* by staff;
  merging the code alone changes no records. Pause staff use if a defect is
  found; history remains auditable.

## Production smoke-test plan (after any future approved deployment)

1. Confirm deployment ID + alias point at the new build; gate unchanged.
2. Public 200s: `/`, `/about`, `/contact`, `/resources`, `/prepare`,
   `/olympiads`, three subject pages, `/syllabus` + subject pages, `/faq`,
   `/hall-of-fame`, `/results`, legal pages, `/llms.txt`, `/sitemap.xml`
   (spot-check exclusions), syllabus PDF Range request → 206.
3. Redirects: `/olympiads/science` → 308 `/olympiads`; `/prepare/ebook` →
   308 `/learn`; `/beta` → 308 `/contact`.
4. Registration closed state everywhere (no "Register Now"); FAQ answers in
   raw HTML; sitemap dates fixed.
5. Auth boundaries: student login with the content-QA account (read-only
   browsing of all 18 books/90 tests), staff console login, Owner review
   dashboard confirmed-only figures vs the pre-release reconciliation
   numbers, one synthetic end-to-end (test account only): payment report →
   verify → book opens → mock attempt → result. **Never** rehearse on real
   student/payment records.
6. Exports (#104/#107) generated once by the Owner and checked for masked
   fields; audit log entries present.

## Exact release gates (all must be true before any merge/deploy)

1. Owner has answered D-28 and D-23 (and D-30/Q7 if in scope).
2. Release branch integrated with IF-1…IF-8; `npm test` + `tsc` + `lint` +
   `build` green on the integrated tree (not just per-PR).
3. Visual QA checklist complete at all four widths with screenshots on the
   integrated Preview.
4. Security sign-off: auth gates re-verified on the integrated Preview;
   exports masked; no secrets in the diff (scan re-run).
5. `origin/main`, Production alias and `vercel.json` verified unchanged
   until the Owner's explicit merge/deploy instruction.
6. Rollback target (previous Production deployment ID) recorded in the
   release notes before deploying.
