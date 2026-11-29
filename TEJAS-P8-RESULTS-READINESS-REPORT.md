# TEJAS-P8-RESULTS-READINESS-REPORT

- Branch: `feat/p8-results-readiness` (isolated worktree `tejas-p8`)
- Base: `fix/p0-p1-p2a-master-prompt-v2` @ `095fd78`
- Scope: Master Prompt v2 P8 **safe scope** — UI / design only
- Freeze compliance: no registration API or registration-code changes; no Production SQL; no SQL applied anywhere; no D7 decision invented

## Delivered

| # | Requirement | Result |
|---|-------------|--------|
| 1 | `/results` copy + disabled mock lookup | Done. Clear "declared on 12 January 2027" copy, "no results yet / don't trust early posts" notice, disabled lookup mock labelled "Opens 12 Jan 2027". Mock has no action, handler, fetch; all controls disabled |
| 2 | Certificate templates (participation / merit / medal) | Done as React components. SPECIMEN banner on every template, synthetic-only input type, signatory placeholder, no bulk generation, no PDF, no PII |
| 3 | `/verify/[code]` design | Done. Shows name / class / stream / school / award only; never marks/rank/DOB. Static demo mode behind `NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW=1`; flag off (default) shows a neutral "opens 12 January 2027" placeholder layout and does not echo the code. `noindex`, excluded from sitemap, disallowed in robots |
| 4 | Design doc + optional migration (not applied) | Done. `docs/TEJAS-P8-RESULTS-READINESS-DESIGN.md`; `supabase/held-migrations/20261201000100_tejas_p8_results_roll_number_DRAFT.sql` — **STOP for owner approval**, additive only, ends with `ROLLBACK`, RLS with no policies |
| 5 | D7 BLOCKED decisions documented | Done (design doc §4): tie rule, lookup, marks vs awards, signatories, OMR format (+ code format, award tiers) |

## Files

New: `components/results/{ResultsLookupMock,CertificateTemplates,VerifyPanel}.tsx`, `lib/results/demo.ts`, `lib/results/results-ui.test.tsx`, `app/verify/[code]/page.tsx`, `app/results/certificate-specimens/page.tsx`, `docs/TEJAS-P8-RESULTS-READINESS-DESIGN.md`, held migration draft, `tsconfig.test.json`, this report.
Modified: `app/results/page.tsx`, `app/robots.ts` (disallow `/verify/` and specimens), `package.json` (test runner uses `tsconfig.test.json` and includes the new test).

## Verification (in the isolated worktree)

| Check | Result |
|-------|--------|
| `npm test` | 191 / 191 pass (12 new P8 tests) |
| `npx tsc --noEmit` | exit 0 |
| `npm run lint` | exit 0; no warnings in new files (existing `<img>` warnings are unrelated) |
| `npm run build` | exit 0; `/results` static, `/verify/[code]` and `/results/certificate-specimens` dynamic |
| Smoke (`next start`, flag unset) | `/results` 200; `/verify/DEMO-PART` 200, noindex, "not open" state, no sample data; `/results/certificate-specimens` 404 |

New tests cover: disabled lookup mock; all three certificate templates (specimen banner, fields, no marks/DOB); template selection; verify flag-off / flag-on behaviour; demo-code resolution and unknown-code handling; no forbidden keys or PII-like values in demo data; code normalisation; source scan for network/database/secret/registration-import/PII-column access; noindex + sitemap exclusion; migration held, STOP-marked, not in `supabase/migrations/`, non-destructive.

## Notes / caveats

- `tsconfig.test.json` (`jsx: react-jsx`) was needed because the project tsconfig uses `jsx: preserve`, which the `tsx --test` runner can't execute for `.tsx`. It affects only the test runner; Next build config is unchanged.
- `NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW` is a build-time public flag. It must remain **unset in Production** and Preview deployments that are publicly reachable.
- The `/verify/*` robots disallow means crawlers won't fetch the page to see `noindex`; acceptable because no content is exposed and the URL isn't linked or in the sitemap.
- The `DEMO-XXXX` code pattern is illustrative and must not be read as the real code format.
- Build was run with `node_modules` junctioned from the sibling worktree (no `npm ci`); `package-lock.json` unchanged.

## Owner actions still required (BLOCKED)

D7-1 tie rule · D7-2 lookup method · D7-3 marks vs awards · D7-4 signatories · D7-5 OMR format · D7-6 verification code format · D7-7 award tiers. Then written approval + backup + Preview rehearsal before the draft migration may be applied. See the design doc.
