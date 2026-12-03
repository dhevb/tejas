# Phase 10 — Final Owner Report: Authorized Account & Payment Reconciliation

> Baseline: `origin/main` `eb7e7bb` (unchanged), Production live (HTTP 200).
> No PR merged, no deployment, no direct database change. Production record
> changes were made **only** where the evidence and the existing workflow
> both allowed — see each case. Sensitive values are masked throughout.

## 1. Aryan Singh (Class 6) — mapping investigated; NO correction warranted on present evidence

- **Canonical account verified:** `f0b8cbfa…`, email matches the
  Owner-provided address exactly; Class 6, registered stream Mathematics.
- **Original state:** `eng-class-06` **verified** (UTR `6193…1417`, ₹49);
  `mat-class-06` unpaid, later `reported`; `ft-book-1` unpaid.
- **Verified evidence (immutable timestamps):** the UTR `619336811417`
  payment was reported on **2 Dec 09:17 UTC (2:47 PM IST)** — against the
  English book's entitlement row — and reviewed **2 Dec 09:34 UTC
  (3:04 PM IST)** by the Owner session with review note `eng-class-06`.
  Report and review agree with each other at every step. The
  "Mathematics · Class 6" label in the Owner evidence is the student's
  **registered stream** as displayed on the staff queue row, not the book
  subject; no record ever attached this UTR to the Mathematics book.
- **Conclusion:** subject-mapping error **not proven** — the system shows an
  English payment mapped to the English book, end to end. Per the Owner's
  own rule ("if the payment was really for English, do not unlock
  Mathematics"), **no correction was executed**: the English entitlement is
  preserved untouched, no UTR was duplicated, no audit event overwritten.
- **Mathematics book:** the student has since reported a Mathematics
  payment, UTR `6194…0990` (3 Dec). It sits in `reported` awaiting staff
  verification against bank evidence. It was **not** confirmed in this
  phase — no bank evidence for this UTR was available to the audit, and
  confirming without evidence is prohibited.
- **Blocker / Owner decision:** if the Owner holds bank-side proof that
  `619336811417` was intended for Mathematics, the audited correction path
  is: reject the English verification, have the UTR re-reported on the
  Mathematics book, and verify it there — an explicit Owner call, because
  it would remove a currently-consistent English entitlement. The second
  Aryan account (`875b4a7c…`, same registered mobile, different email) was
  **not** merged or deleted.

## 2. Gautam Kumar (Class 8) — Future Tech Book 1: correction path ready; student report step is the blocker

- **Original state (re-verified live):** `eng-class-08` verified
  (UTR `6334…7370`), `mat-class-08` verified (UTR `6334…4988`),
  `ft-book-1` **unpaid with no UTR reported**.
- **Evidence:** Owner bank evidence shows a ₹49 TEJAS payment on 30 Nov,
  2:15 PM with UTR `633451532357`. That UTR exists on **no** portal record.
  The two stored UTRs align with the other two screenshot payments
  (reported 2:34 PM and 4:31 PM IST); the 2:15 PM payment is the only
  unmatched one and FT Book 1 is the only unpaid book. Only the supplied
  UTR was treated as Gautam's — no other transaction was attributed to him.
- **Exact correction (existing workflow):** (1) from Gautam's account, the
  family reports UTR `633451532357` on Future Tech Book 1; (2) staff verify
  it with the existing payment-review action and a note citing the 30 Nov
  bank evidence; (3) the entitlement flips to `verified` and the book
  unlocks.
- **Why not executed here:** the payment-review workflow only acts on a
  *reported* payment (it refuses unpaid rows: "No reported payment exists
  for this e-book"), and the report step exists only in the student's own
  session. Staff cannot report on a student's behalf in Production, and
  student credentials were not (and must not be) used by this audit.
- **Status:** OWNER ACTION PATH READY — one student-side report away from a
  routine staff verification. No screenshot-only confirmation was made.

## 3. Vinayak (Class 5) — books verified; email/recovery fix prepared (PR #131), Production fix awaits deployment approval

- **Entitlements verified (unchanged):** `eng-class-05` (UTR `6335…1434`)
  and `mat-class-05` (UTR `6335…3488`), both verified 1 Dec — access is
  entitled; **no payment issue exists**.
- **Root cause:** stored login email `po…@gmail.comil.com` (malformed
  domain). Ownership verification basis: the registered mobile matches the
  family's other account (Uma Shankar, Class 5, correct email) and both of
  Vinayak's payments were reported and verified from this account's own
  history.
- **Correction prepared:** PR **#131** adds an owner-only student-email
  correction (`POST /api/learn/staff/student-email` behind the existing
  owner mutation gate): documented ownership reason mandatory, duplicate/
  invalid/unchanged refused, passwords and entitlements untouched, audit
  event with both emails masked. Remote execution uses a new
  `tejas_learn_correct_email` RPC provided as a **held migration draft**
  (not applied). Tests: 3 new; suite 266/266, tsc clean.
- **Password recovery:** no password was reset or revealed. The secure
  token flow is PR **#105** (see §4); after the email is corrected and
  #105 is deployed under separate approval, staff can issue Vinayak a
  single-use reset link.
- **Blocker:** applying the held migration, merging PR #131 and deploying
  are separate Owner approvals. The Production record itself is therefore
  **not yet corrected** — deliberately, rather than by any direct database
  edit.

## 4. PR #105 (password recovery) — verified, recommended

- State: OPEN, exactly one commit (`0b49a4d`) on current `main`. Full suite
  on the branch: **265/265 PASS**, tsc clean; verification comment posted.
- Security re-checked: issue route behind the owner mutation gate; token
  is 256-bit random with only its SHA-256 hash stored (in the audit
  trail); 30-minute expiry; single-use; newer issues supersede older
  tokens; redemption bumps the student's session version, invalidating
  other sessions; plaintext passwords never stored or logged.
- Production deployment still needs the Owner's separate permission; the
  `main` deployment gate is untouched.

## 5. System-wide exam-readiness re-check (live, 557 rows)

- 227 **verified**, 8 **reported**, 322 **unpaid**; all rows ₹49;
  **0** duplicate UTRs, **0** cross-claims, **0** verified-without-evidence,
  **0** confirmed-but-locked cases, **0** wrong-stream unlocks found.
- The reported queue (books correctly locked until staff verify against
  bank evidence): Myra Dhantri (C3 Maths), Aryan singh (C6 Maths),
  Tanish Singla (C7 FT), Navish Garg (C7 FT), VARINDA (C6 Maths),
  Aadvik Verma (C3 Maths), Disha chhibber (C8 Maths), Vivaan Mahajan
  (C3 Maths). **None was confirmed without payment evidence.** Staff
  should clear this queue before the 9 Dec exam.
- Duplicate-account groups (same mobile/name) remain a support risk for
  "my book is locked" complaints; no payment impact was found.

## 6. Corrections summary

| Case | Executed in Production | Status |
| --- | --- | --- |
| Aryan Singh mapping | None — evidence shows correct English mapping; English entitlement preserved | VERIFIED — NO CORRECTION WARRANTED; Maths UTR `…0990` awaits staff bank verification |
| Gautam FT Book 1 | None — student-side report is a hard workflow prerequisite | OWNER ACTION PATH READY (family reports UTR → staff verify) |
| Vinayak email/login | None — no Production workflow exists yet | FIX READY (PR #131 + held RPC draft); merge/apply/deploy = separate Owner approvals; then PR #105 reset |
| Reported queue (8) | None | Routine staff bank verification before 9 Dec |

## 7. Exam-readiness status

Portal, payments and entitlements are consistent system-wide; no student's
access was changed on assumption, and no other student's record was
touched. Remaining pre-exam actions sit with the Owner/staff: clear the
8 reported payments, have Gautam's family report the FT UTR, decide on
PR #105 (locked-out student recovery) and PR #131 (email correction).
Editorial work remains HOLD, Bracket parked, Results untouched, catalog
and answer keys unchanged, `main` and Production untouched by this phase.

**STOP — awaiting Owner decisions on the items above.**
