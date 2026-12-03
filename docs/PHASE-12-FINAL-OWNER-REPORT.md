# Phase 12 — Final Owner Release-Readiness Report

> Production READ-ONLY throughout: no merge, deployment, migration apply,
> payment confirmation, or student-record change. Fixes are FIXED IN
> PREVIEW only. Status key: **PASS / FIXED IN PREVIEW / OWNER ACTION
> REQUIRED / STAFF ACTION REQUIRED / BLOCKED**.

## 1. Verified GitHub & Production baseline — PASS

- `origin/main` `eb7e7bb` (unchanged); Production HTTP 200;
  `vercel.json` gate `git.deploymentEnabled.main = false` intact.
- PR #105 OPEN (`feature/student-credential-support`, updated this phase);
  PR #131 OPEN (`phase10/student-email-correction`, updated this phase);
  PR #130 OPEN; PR #125 OPEN/parked; PRs #126–#129 CLOSED, branches preserved.

## 2. PR #105 race fix + concurrent evidence — FIXED IN PREVIEW

- Root cause: remote redemption read the audit trail, decided, then wrote;
  two simultaneous requests could both pass before either wrote.
- Fix (commits `aa6a2fc` + `2754199` on PR #105): the remote store now calls
  a new `tejas_learn_redeem_password_reset` RPC — one serialised
  transaction (advisory lock) performing supersede/expiry/single-use
  checks, password rotation, session-version bump and the completion
  event. The RPC ships as a **held migration draft** (rollback = drop
  function) and is **not applied anywhere**; until the Owner applies it,
  the code falls back to the legacy path, so behaviour pre-migration is
  unchanged. Token rules untouched: hash-only storage, 30-min expiry,
  single-use, no token/password logging (re-verified by grep).
- Evidence: new store-level concurrent test (two simultaneous redemptions
  → exactly one success, winner's password works, sessionVersion +1,
  token stays dead); HTTP-level concurrent E2E (one 200 + one 400,
  exactly one winning password logs in); full reset lifecycle re-run
  (issue/401-unauthenticated/weak-password/redeem/reuse/invalid/old-dead/
  new-login/expired-rejected/rate-limit 429). Branch suite **266/266**,
  tsc clean, lint clean (pre-existing warnings only), build PASS.
- Limitation: the RPC itself could not be executed against a live Postgres
  in this phase (no SQL channel to the Preview database exists in the
  available tooling); it is validated by construction against the existing
  RPC patterns, app-level tests, and the fallback E2E. A live RPC test
  requires one Preview migration apply — listed in §12.

## 3. PR #131 email-correction review — PASS (review), FIXED IN PREVIEW (Phase 10/11)

- Owner-only gate, documented ownership reason, duplicate/invalid/
  unchanged refusals, masked audit events, password/entitlement isolation:
  all re-verified this phase (unit tests 3/3, tsc clean). Held migration
  matches the existing security-definer pattern (revoke public/anon/
  authenticated; grant service_role only) and now documents rollback
  (commit `783e3ac`). RLS/grants of existing tables are untouched by the
  draft. Malformed-email scenario E2E was PASS in Phase 11 (13/13) and the
  code is unchanged since, apart from the rollback comment.

## 4. Pending payments — STAFF ACTION REQUIRED (15 reported, none confirmed)

Live queue is growing in exam week: **15 `reported`** rows (227 verified;
all ₹49; 0 duplicate-UTR flags). The nine named in Phase 11 are all still
`reported`, books locked, awaiting staff bank verification:

| Student | Class/Stream | Book | UTR (masked) | Reported (UTC) |
| --- | --- | --- | --- | --- |
| Myra Dhantri | 3 / Mathematics | mat-class-03 | 6194…2340 | 3 Dec 12:57 |
| Aryan singh | 6 / Mathematics | mat-class-06 | 6194…0990 | 3 Dec 12:35 |
| Tanish Singla | 7 / Future Tech | ft-book-1 | 1336…3780 | 3 Dec 12:08 |
| Navish Garg | 7 / Future Tech | ft-book-1 | 1648…1348 | 3 Dec 11:26 |
| VARINDA | 6 / Mathematics | mat-class-06 | 9825…9507 | 3 Dec 13:44 |
| Aadvik Verma | 3 / Mathematics | mat-class-03 | 1907…1127 | 3 Dec 15:32 |
| Disha chhibber | 8 / Mathematics | mat-class-08 | 6337…3213 | 3 Dec 13:34 |
| Vivaan Mahajan | 3 / Mathematics | mat-class-03 | P7KB…2353 | 3 Dec 13:18 |
| Saanvi kumari | 4 / Mathematics* | eng-class-04 | 6694…2283 | 3 Dec 14:41 |

(*registered stream differs from purchased book stream — allowed for
₹49/stream purchases; staff must still confirm the family intended the
English book, per checklist step 4.) Six newer rows (Charvi Baweja,
Komalveer Kaur, Arun Kumar, Rudransh Upadhyay, Smriti, Pari) are in the
same state. Proof availability: each row carries a student-reported UTR;
bank-side proof is checked by staff at verification (screenshot OCR is
unavailable by design and never auto-approves). **Nothing was confirmed
in this phase.** Staff checklist: `docs/STAFF-PAYMENT-VERIFICATION-CHECKLIST.md`.

## 5. Gautam & Aryan — OWNER ACTION PENDING / STAFF ACTION REQUIRED

- Gautam (Class 8): English + Mathematics verified (unchanged). FT Book 1
  still **unpaid**; UTR `633451532357` searched again — **0 portal records**.
  The family has not reported it. **OWNER ACTION PENDING**: family reports
  the UTR on FT Book 1 → staff verify → unlock. No credentials used, no
  assumption made.
- Aryan Singh (Class 6): English verified and preserved. Mathematics
  UTR `6194…0990` **still reported, not bank-verified** → Maths stays
  locked, correctly. **STAFF ACTION REQUIRED** (bank verification via the
  checklist). Second Aryan account untouched.

## 6. Books & mock-tests regression — PASS

Catalog re-counted: 18 books / 90 tests / 2,250 questions; every book
exactly 5 tests, every test exactly 25 questions; class eligibility and
subject mapping correct. Authenticated synthetic E2E re-run this phase:
locked book refuses attempts (403), reported-but-unverified still refuses,
staff verification unlocks, attempt starts without answers, submit
returns server-side score (7/25), dashboard loads. Answer keys, scoring,
catalog and explanations unchanged.

## 7. Security findings & fixes — PASS / FIXED IN PREVIEW

- Fixed in Preview: password-reset concurrent-redemption race (§2).
- Verified, no defect: login/register/reset rate limits; owner-only staff
  mutation gates (401 unauthenticated, proven live in E2E); reviewer vs
  owner role separation; duplicate-UTR protection (app checks + DB
  constraint `tejas_learn_entitlements_one_reference`); generic auth/reset
  errors (no account/token oracle); hash-only token and password storage;
  session-version invalidation on login rotation and reset redemption.
- No critical server errors observed in any E2E run; mobile overflow
  checks from Phase 11 stand (code unchanged on `main`).

## 8. Tests, TypeScript, lint, build — PASS

- PR #105 branch: **266/266** tests, tsc clean, build PASS.
- PR #131 branch: email-correction tests 3/3, tsc clean (branch suite
  266/266 in Phase 10; unchanged code since, plus docs-only commit).
- `main` baseline: 263/263 (Phase 9). No test weakened or deleted anywhere.

## 9. Preview evidence & limitations

Local Preview (file-store) server with synthetic accounts only; no
Production or Preview-database writes were made by QA tooling (one early
Phase 11 expiry probe touched a Preview audit row for a synthetic student
and was superseded by the file-store retest). Limitations: RPC not yet
executed against live Postgres (§2); authenticated Production interiors
not tested (no student credentials, by design); bank-side proof for
reported UTRs is only visible to staff/Owner.

## 10. Branches, commits, PRs

- PR #105 — https://github.com/dhevb/tejas/pull/105 —
  `feature/student-credential-support` @ `2754199` (race fix `aa6a2fc`,
  test `2754199`). OPEN/UNMERGED.
- PR #131 — https://github.com/dhevb/tejas/pull/131 —
  `phase10/student-email-correction` @ `783e3ac`. OPEN/UNMERGED.
- PR #130 — editorial hold doc. OPEN. PR #125 parked. This report: PR #119
  (`docs/phase-3-owner-review`).

## 11. Production unchanged — PASS (confirmation)

Verified at close: `origin/main` still `eb7e7bb`; no deployment made;
no migration applied (two held drafts only); no payment confirmed; no
email/password/entitlement/student/attempt/score record modified;
catalog, answer keys and explanations untouched; editorial HOLD and
Bracket parking intact; Production site HTTP 200.

## 12. Separate Production approval items (Owner decisions)

1. Merge + deploy PR #105, and apply held migration
   `20261203000300_tejas_learn_redeem_password_reset_DRAFT.sql` (before or
   with the deploy) — enables live password recovery and closes the race
   in remote mode.
2. Merge + deploy PR #131 and apply held migration
   `20261203000200_tejas_learn_correct_email_DRAFT.sql` — then correct
   Vinayak's email and issue him a reset via #105.
3. Gautam: direct the family to report UTR `633451532357` on FT Book 1;
   staff then verify (no code approval needed).
4. Staff: clear the 15 reported payments using the checklist before 9 Dec.
5. Aryan: staff bank-verify UTR `6194…0990`, or Owner rules on subject
   intent with bank proof.

**STOP — release-readiness presented for Owner review. No PR merge,
migration apply or Production deployment without the Owner's separate,
explicit decision.**
