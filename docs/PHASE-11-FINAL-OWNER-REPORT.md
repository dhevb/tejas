# Phase 11 — Final Owner Report: Exam Readiness + Secure Account Recovery + Access QA

> Production was READ-ONLY throughout: no merge, deployment, migration,
> payment confirmation, email/password change, entitlement correction or
> student-record modification. Authenticated QA ran on a local Preview
> (file-store) server with synthetic accounts only. Sensitive values masked.

## A. Verified GitHub / Production baseline — PASS

- `origin/main` = `eb7e7bb` (unchanged); Production `tejas.dhe.org.in` HTTP 200.
- `vercel.json` safety gate intact: `git.deploymentEnabled.main = false`.
- PR #105 OPEN (base `main`, head `feature/student-credential-support` @0b49a4d);
  PR #131 OPEN (base `main`, head `phase10/student-email-correction` @d770898);
  PR #130 OPEN (editorial hold doc); PR #125 OPEN/parked (Bracket, untouched);
  PRs #126–#129 CLOSED with branches preserved. Editorial HOLD continues.

## B. PR #105 — Password recovery: security review + Preview QA — PASS

Code review (issue + redeem routes, store, token helper):
- Issue is behind the owner mutation gate (same-origin + Owner session +
  rate limit); a documented reason (≥10 chars) is mandatory.
- Token: 256-bit random; **only its SHA-256 hash is stored** (in the audit
  trail); plaintext returned once, in a URL **fragment** (never sent to
  servers/logs). 30-minute expiry; single-use (redemption supersedes);
  newer issues supersede older tokens; redemption bumps the student's
  session version, invalidating all existing sessions. Passwords are
  salted hashes; redeem errors are generic (no token oracle); redeem is
  IP rate-limited (10/15 min). No console logging of token/password.

Live Preview E2E (synthetic student, local file-store server): register →
login → owner issues reset → unauthenticated issue rejected (401) → weak
password rejected → redeem OK → **token reuse rejected** → invalid token
rejected → old password dead (401) → new password login OK → pre-reset
session invalidated (dashboard 307 → /learn/login) → new session OK →
**expired token rejected** (password unchanged) → rate limiter observed
(429 after repeated attempts). **All checks PASS.** Branch suite 265/265,
tsc clean, build PASS.

Residual observation (not a blocker): in remote mode, two *simultaneous*
redemptions of the same token have a narrow race (both read the audit
before either appends "completed"); last password write wins. A strict fix
needs a conditional-update RPC — recommended as an Owner-approved
follow-up, not required for the exam window.

## C. PR #131 — Vinayak email correction: review + Preview QA — PASS

- Owner-only endpoint behind the existing mutation gate; ownership reason
  mandatory; invalid/unchanged/duplicate emails refused; password,
  entitlements, attempts and payments are never touched by the code path;
  audit events store only masked emails. Held migration mirrors the
  existing `tejas_learn_correct_registration` pattern (security-definer,
  service_role-only) and is **not applied**; rollback = drop the function.
- Preview E2E (synthetic): registered with a malformed
  `@gmail.comil.com` email (the exact Production symptom — login with the
  correct email failed, 401) → correction without Owner session rejected
  → short reason / invalid / duplicate all refused → Owner correction OK →
  login with corrected email + original password OK → old email dead →
  `correct-email` audit event present with **no full email anywhere**.
  **All 13 checks PASS.** Branch suite 266/266, build PASS.
- Vinayak's Production email is **unchanged** (per this phase's rules).

## D. Gautam (Class 8) and Aryan Singh (Class 6) — live re-verified, unchanged

- Gautam: `eng-class-08` + `mat-class-08` verified; `ft-book-1` still
  **unpaid, no UTR reported**. The family has not yet submitted the
  payment proof in the portal, so the staff-review step cannot start.
  Status: **OWNER ACTION PENDING** (family reports UTR `633451532357` on
  FT Book 1 → staff verify → book unlocks). Student credentials were not
  used; the UTR was not confirmed without bank verification.
- Aryan Singh (canonical account): `eng-class-06` verified
  (UTR `6193…1417`) — preserved. `mat-class-06` still **reported**
  (UTR `6194…0990`), awaiting staff/bank verification; not confirmed.
  The second Aryan account was not merged, deleted or deactivated.

## E. Reported-payment queue — 9 pending (was 8), none confirmed

Myra Dhantri (C3 Maths), Aryan singh (C6 Maths), Tanish Singla (C7 FT),
Navish Garg (C7 FT), VARINDA (C6 Maths), Aadvik Verma (C3 Maths),
Disha chhibber (C8 Maths), Vivaan Mahajan (C3 Maths), Saanvi kumari
(C4 English, new). Each is a student-reported UTR awaiting staff review
against bank evidence; books stay correctly locked until then. System
totals (live, 570 rows): 227 verified / 9 reported / 334 unpaid; all ₹49;
0 duplicate UTRs; 0 verified-without-evidence. **No payment was confirmed
in this phase.**

## F. Catalog access audit (18 books / 90 mock tests) — PASS

- Structure re-counted: 18 books (English 8, Maths 8, Future Tech 2);
  every book has exactly 5 mock tests; every test exactly 25 questions
  (2,250). Class eligibility correct (English/Maths Classes 3–10;
  FT Book 1 = Classes 6–8, Book 2 = Classes 9–10). All books published in
  the catalog; stream→book mapping consistent.
- Authenticated access E2E (synthetic, local Preview): book page loads
  with locked state → mock attempt **refused (403)** while unpaid → UTR +
  screenshot report accepted (OCR unavailable → pending staff review, as
  designed) → attempt still refused while merely reported → staff verify
  → book opens → attempt starts (questions served without answers) →
  submit returns server-side score (7/25 for all-"A" answers) → dashboard
  loads. **All checks PASS.** Scoring/answer keys were exercised, never
  changed. Main-baseline suite: 263/263 PASS.

## G. Mobile / browser QA (Production, read-only) — PASS

Widths 360 / 390 / 768 / 1024 / 1440 px on Home and Login: **no horizontal
overflow anywhere**; layouts stack cleanly; forms usable. Confirmed:
Production login has **no forgot-password link** (the recovery gap PR #105
closes once deployed). `/register` and `/results` show a styled 404
(neither route exists nor is linked; results remain HOLD) — low severity.

## H. Defects and fixes

No code defects were found in PR #105 or PR #131 during this phase —
nothing needed fixing, so no new commits were made to those branches.
Observations carried forward: (1) the remote-redeem concurrency race in
§B; (2) Production has no live password-recovery path until #105 ships;
(3) duplicate-account confusion remains the top support risk.

## I. Tests, build and deployment evidence

- Suites: main 263/263 · PR #105 branch 265/265 · PR #131 branch 266/266 —
  all PASS; tsc clean; builds PASS on both PR branches (this phase).
- E2E evidence: three scripted suites (reset lifecycle, session
  invalidation, expiry, email correction, full access flow) — all PASS.
- Deployments made: **none**. Migrations applied: **none**.

## J. Remaining Owner actions

1. **Gautam:** have the family report UTR `633451532357` on FT Book 1, then
   staff-verify it (existing workflow).
2. **Reported queue (9):** staff bank-verify before 9 Dec.
3. **Aryan Maths:** staff bank-verify UTR `6194…0990`, or Owner rules on
   the subject-mapping question with bank proof.
4. **Vinayak + locked-out students:** approve merging/deploying PR #105
   (recovery) and PR #131 + its held migration (email correction) — each a
   separate explicit approval.
5. Optional follow-up: atomic redemption RPC for PR #105's remote race.

## K. PRs, branches, commits

- PR #105 — `feature/student-credential-support` @0b49a4d — OPEN.
  https://github.com/dhevb/tejas/pull/105
- PR #131 — `phase10/student-email-correction` @d770898 — OPEN.
  https://github.com/dhevb/tejas/pull/131
- PR #130 — `docs/editorial-on-hold` — OPEN (editorial freeze record).
  https://github.com/dhevb/tejas/pull/130
- PR #125 — Bracket, parked/untouched. PRs #126–#129 CLOSED, preserved.

## Readiness verdict

- **READY:** portal, catalog, payments data and access rules are
  consistent; verified students can open books and take mocks; the full
  purchase→verify→attempt→score path is proven with synthetic accounts.
- **BLOCKED (Production, by design):** password recovery and email
  correction do not exist live yet — locked-out students (Vinayak) cannot
  self-recover until PR #105 (and #131 for email typos) are approved for
  merge/deployment.
- **OWNER ACTION NEEDED:** the five items in §J — above all, staff
  clearing the 9 reported payments before 9 Dec and the Gautam UTR report.
- **NOT CHANGED in Production:** everything — data, records, entitlements,
  emails, passwords, catalog, keys, scoring, deployments, migrations.

**STOP — Phase 11 complete; awaiting Owner review. No PR will be merged
and nothing deployed without separate Owner approval.**
