# TEJAS P8 — Results readiness design (safe scope)

Branch: `feat/p8-results-readiness` (base `fix/p0-p1-p2a-master-prompt-v2`).
Status: **design / UI only.** No real results, no student data, no Production SQL, no registration API change.

## 1. What shipped

| Item | Location | Notes |
|------|----------|-------|
| `/results` page | `app/results/page.tsx` | Clear "declared on 12 January 2027" copy, "no results yet" warning, disabled lookup mock |
| Disabled lookup mock | `components/results/ResultsLookupMock.tsx` | `fieldset disabled`, `aria-disabled`, no form action, no handler, no fetch. Badge "Opens 12 Jan 2027" |
| Certificate templates | `components/results/CertificateTemplates.tsx` | `ParticipationCertificate`, `MeritCertificate`, `MedalCertificate` (+ `CertificateForRecord`). Visible SPECIMEN banner, signatory placeholder |
| `/verify/[code]` | `app/verify/[code]/page.tsx`, `components/results/VerifyPanel.tsx` | `noindex`, not in sitemap, disallowed in robots. Shows name / class / stream / school / award only |
| Synthetic data + helpers | `lib/results/demo.ts` | Static, invented records (`Sample Student A/B/C`). No I/O |
| Specimen review page | `app/results/certificate-specimens/page.tsx` | 404 unless design-preview flag is on |
| Draft migration | `supabase/held-migrations/20261201000100_tejas_p8_results_roll_number_DRAFT.sql` | **NOT APPLIED. STOP for owner approval.** Ends in `ROLLBACK` |
| Tests | `lib/results/results-ui.test.tsx` (added to `npm test`) | Render tests via `react-dom/server` + source-scan safety tests |
| Test tsconfig | `tsconfig.test.json` | `jsx: react-jsx` only for the `tsx --test` runner so `.tsx` tests run; Next build config unchanged |

## 2. Safety model

1. **No real lookup anywhere.** `/verify/[code]` calls `resolveVerification()`, a pure function over a hard-coded map. A test scans `components/results`, `app/verify`, `app/results` and `lib/results/demo.ts` for `fetch`, database clients, secrets, `"use server"`, registration imports and PII column names.
2. **Design-preview flag.** Synthetic demo records render only when `NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW=1`. With the flag unset (production default) every `/verify/<anything>` shows the neutral "opens 12 January 2027" state with grey placeholder bars, and never echoes the URL segment. The flag must stay **unset in Production**.
3. **Public shape cannot carry marks/DOB.** `PublicVerificationRecord` has only name, class, stream, school, award (+ medal tier, edition, `synthetic: true`). Certificate templates accept only this type, so marks, rank and DOB cannot be printed. A test asserts demo records contain no forbidden keys, digits-as-phone, emails or dates.
4. **Synthetic only.** Names are `Sample Student A/B/C`; schools are fictional; codes are `DEMO-PART`, `DEMO-MRIT`, `DEMO-GOLD`. The demo code pattern (`DEMO-` + 4 characters) is deliberately **not** a proposal for the real code format.
5. **Not indexed.** `/verify/*` is `noindex,nofollow`, excluded from `sitemap.ts`, and disallowed in `robots.ts`. Specimens page likewise.
6. **No registration changes.** No file under `app/api/**`, `lib/registration/**` or registration pages was touched.

## 3. Draft schema (held, not applied)

File: `supabase/held-migrations/20261201000100_tejas_p8_results_roll_number_DRAFT.sql`.

- `tejas_roll_numbers (student_id pk → tejas_students, tejas_roll_number unique, issued_at)` — TEJAS-issued, separate from the existing school-supplied `tejas_students.roll_number`.
- `tejas_results (student_id, stream_name, marks_internal, award_kind, medal_tier, award_rank_basis, published, published_at)` — unique per student+stream. `marks_internal` is internal-only and can be dropped from the draft if the owner chooses awards-only.
- `tejas_result_verifications (public_code pk, result_id unique → tejas_results, revoked)`.
- RLS enabled, **no policies**, `revoke all` from `anon`/`authenticated`. A public read path (narrow security-definer function returning only name/class/stream/school/award for a published, non-revoked code) is intentionally **not drafted** until D7 is decided.
- Additive only; does not `ALTER` `tejas_students` or any registration/payment table; file ends with `ROLLBACK`.

**STOP — owner approval required before any apply.** Required order if approved: resolve D7 → written owner approval → verified backup → rehearse on Preview → review a copy with `COMMIT` → apply. Never apply to Production from this branch.

## 4. D7 decisions — BLOCKED (owner to decide; not invented here)

| # | Decision | Why it matters | Current placeholder in this branch |
|---|----------|----------------|------------------------------------|
| D7-1 | **Tie rule** (equal marks: shared medal? tie-break by time/section? cut-offs?) | Defines medal assignment and `award_rank_basis` | Medal copy says "how ties are handled … still pending". No rank shown anywhere. Column reserved, unused |
| D7-2 | **Lookup method** (TEJAS roll number alone, roll number + another detail, school-wise list, verification code only) | Determines privacy risk and form fields. Asking for DOB would make DOB a lookup key | Lookup form fields are disabled generic placeholders ("TEJAS roll number", "Second lookup detail") |
| D7-3 | **Marks vs awards on public side** | Whether any score is ever visible; whether `marks_internal` is stored | Public record has **no marks**. UI states marks/rank/DOB are never shown. Owner may later opt in explicitly |
| D7-4 | **Signatories** (names, designations, signature assets, number of signatories) | Content of every certificate | Placeholder text "to be confirmed by owner"; no names or signature images |
| D7-5 | **OMR format** (sheet layout, export file format, who uploads, validation, re-evaluation) | Result ingestion, marks storage, audit trail | Nothing built. No upload UI, no parser, no OMR data |
| D7-6 *(related)* | Real verification code format and expiry/revocation policy | Anti-guessing strength, QR content | Demo-only `DEMO-XXXX` codes; migration pattern is a placeholder |
| D7-7 *(related)* | Award tiers (are "merit" and "medal" the right categories? how many medals per stream/class?) | Certificate set | Three templates (participation / merit / medal gold-silver-bronze) are illustrative |

Also blocked by owner decision (unchanged from the tracker): production data load, OMR upload, publishing results, issuing certificates, bulk generation.

## 5. How to review locally

```
NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW=1 npm run dev
# /results                         — placeholder + disabled lookup mock
# /verify/DEMO-PART | DEMO-MRIT | DEMO-GOLD
# /verify/anything-else            — "no demo record"
# /results/certificate-specimens   — all three templates
# unset the flag                   — /verify/* shows only the "opens 12 January 2027" layout
```

## 6. Out of scope / not done

Real lookup, result import, OMR handling, bulk certificate generation, PDF export, QR generation, public verification function, applying any SQL, Hindi copy, analytics events for results.
