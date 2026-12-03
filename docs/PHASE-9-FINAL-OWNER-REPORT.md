# Phase 9 — Final Owner Report: Exam Readiness, Payment & E-Book Access Audit

> Read-only audit. **No Production data was changed.** Portal access used the
> existing Owner (recovery) staff session and GET endpoints only. No PR was
> merged, nothing deployed, catalog untouched. Sensitive data is masked;
> the full masked evidence set is retained locally, uncommitted.
>
> Correction statuses used below: **VERIFIED — NO ISSUE** ·
> **FIX READY — PREVIEW VERIFIED** · **OWNER APPROVAL REQUIRED** ·
> PRODUCTION FIX COMPLETED (only with separate explicit permission — none
> were performed in this phase).

## A. Editorial work — closed / parked

- PRs **#126, #127, #128, #129 CLOSED** on 3 Dec 2026, each with the hold
  reason recorded ("editorial work ON HOLD until after the examinations").
- All four remote branches are **preserved, not deleted**
  (`editorial/placeholder-explanations-audit` @44ebfa1,
  `editorial/explanations-phase6` @6f3b393,
  `editorial/explanations-phase7` @357ef2a,
  `editorial/expert-review-phase8` @a5ef2ef). All 309 drafts, the editorial
  ledger, review packets and the 1,691 backlog are safe on those branches.
- `docs/EDITORIAL-WORK-ON-HOLD-UNTIL-AFTER-EXAM.md` created (PR #130,
  open/unmerged) with the post-exam resume path. No editorial content was
  merged or published; catalog on `main` is unchanged.
- PR **#125 (Bracket System)** untouched and parked. PR **#119** reports
  unchanged (this report is a new file). Results/Roll-Number work remains
  HOLD (PR #85 untouched).
- State at freeze: 0 expert-approved drafts, 0 human reviews — nothing
  editorial can leak into the exam cycle.

## B. Account / payment findings (Production, read-only)

### B1. Gautam Kumar — Class 8 — OWNER APPROVAL REQUIRED

- Account `939a4b68…`, Class 8, registered stream Future Tech.
- Two entitlements are **verified** (Owner/staff "recovery" session):
  `eng-class-08` UTR `6334…7370` (verified 30 Nov) and `mat-class-08`
  UTR `6334…4988` (verified 30 Nov). Those two books are entitled/unlocked.
- The locked book is **Future Tech Book 1 (`ft-book-1`)**: status `unpaid`,
  **no UTR ever reported** for it.
- Owner-supplied UTR `633451532357` (bank: 30 Nov, 2:15 PM, ₹49) was searched
  exactly: 0 matches in the staff payment queue and in the full account
  record. It is **not stored on any portal entitlement or audit record**.
- The other two ₹49 screenshot payments (2:25 PM, 4:26 PM) were **not**
  attributed to Gautam: the two stored UTRs differ from the supplied one,
  and only the supplied UTR was verified, per instructions.
- Proposed correction (existing authorized workflow only): the family
  reports UTR `633451532357` against Future Tech Book 1 in the portal, then
  staff verify it via the existing payment-review action
  (`POST /api/learn/staff/payment`) with a note citing the 30 Nov bank
  evidence. This is a Production write — **Owner approval required** before
  staff act. Circumstantial match is strong (it is the only unpaid book and
  the only unmatched ₹49 payment that day) but the UTR must still be entered
  and verified through the audited workflow — no direct database change.

### B2. Aryan Thakur — Class 6 — OWNER APPROVAL REQUIRED (identity unproven)

- Screenshot account = `Aryan thakur` `875b4a7c…`, Class 6, Mathematics,
  registered 2 Dec. Entitlements `ft-book-1`, `mat-class-06`, `eng-class-06`
  are **all `unpaid`** — "Purchased streams: None yet" and the LOCKED
  Mathematics Class 6 book are exactly what the data shows.
- Audit trail for this account contains **only the `register` event**.
  There is **no Owner-verification audit event** on this account.
- A different account, `Aryan singh` `f0b8cbfa…` (Class 6, Mathematics,
  created 27 Nov), holds: `eng-class-06` **verified** (by "recovery",
  2 Dec) and `mat-class-06` **reported** (3 Dec, awaiting staff
  verification). The two accounts share the same registered mobile (they
  appear as a `same_mobile` duplicate group) but have **different emails**.
- Conclusion: payments/verification exist on the Singh account, not on the
  Thakur account. Whether they are the same child is **not proven** by the
  records (siblings sharing a parent's mobile is equally consistent with
  the data). Per instructions, **nothing was unlocked on assumption**.
- Proposed correction, after Owner confirms identity (mobile/school
  evidence): treat the Singh account as canonical — verify its reported
  Mathematics payment through the existing payment-review workflow
  (routine staff action) and have the family use that account; deactivate
  the duplicate Thakur account through the existing staff workflow. If the
  Owner instead rules Thakur canonical, the verified UTR cannot simply be
  copied (duplicate-UTR guard) and the Singh records would first need
  Owner-directed rejection — an Owner decision, not an assumption.
  Status: **OWNER APPROVAL REQUIRED**.

### B3. Vinayak — Class 5 — books VERIFIED; login identity broken — OWNER APPROVAL REQUIRED

- Account `30789e16…` (lookup email supplied by Owner), Class 5.
- Both requested streams are already **paid and verified** on 1 Dec by the
  Owner/staff session: `eng-class-05` (UTR `6335…1434`) and `mat-class-05`
  (UTR `6335…3488`). E-book access is entitled — **VERIFIED — NO ISSUE**
  for the books themselves.
- The real problem is identity: the stored login email is
  `poplineena60@gmail.comil.com` — a malformed domain (`gmail.comil.com`)
  entered at registration. Login with the correct email is impossible, so
  the "forgotten password" symptom cannot be cured by any reset email.
  (A sibling account, Uma Shankar, Class 5, uses the correct email and the
  same registered mobile — ownership can be verified against that mobile
  and the two verified payment records.)
- Production `main` currently has **no student password-reset workflow and
  no email-correction workflow** (the staff correction endpoint covers
  stream/class only; the login page has no recovery link). The secure,
  already-built remedy is PR **#105** (staff-issued, token-based,
  single-use/expiry-protected reset, with tests; currently inside
  unmerged cluster PR #120).
- Proposed correction (all steps Owner-approved, audited workflows only,
  no direct database UPDATE): (1) verify ownership via the registered
  mobile + verified payments; (2) correct the stored email via an approved
  safe path (requires merging/deploying a reviewed change — a separate
  Owner decision); (3) issue a staff password reset via PR #105 once
  deployed, letting the student set the new password themselves.
  Status: **OWNER APPROVAL REQUIRED**. No old password was used, copied or
  logged anywhere in this audit.

### B4. System-wide payment audit (549 entitlement rows) — VERIFIED

- 227 **verified**, 4 **reported**, 318 **unpaid**, 0 active rejected.
  Every row is ₹49 — the fee rule held everywhere.
- **0** duplicate UTRs, **0** UTR cross-claims with the school-fee registry,
  **0** verified rows missing UTR/evidence, **0** legacy OCR auto-approvals,
  **0** verified rows without a UTR. No wrong-stream unlock, no
  rejected/pending record showing as confirmed, and no case of three
  payments producing fewer entitlements was found.
- Four payments sit in `reported` (books correctly LOCKED until staff
  verification — intended behaviour, routine staff queue): Myra Dhantri
  (Class 3, Maths), Aryan singh (Class 6, Maths), Tanish Singla (Class 7,
  Future Tech), Navish Garg (Class 7, Future Tech). Recommendation: staff
  clear these before 9–11 Dec so mock access is ready.
- The duplicates report shows many same-mobile/same-name sibling or repeat
  accounts (including the Aryan pair and the Uma/Vinayak family). No
  payment impact was found, but on exam days students may sign in to a
  duplicate account and see locked books — support should check the
  duplicates list first for "my book is locked" complaints.

## C. Exam-readiness audit

- **Critical:** Production has no student password recovery path (no
  forgot-password link, no reset endpoint on `main`). A locked-out student
  cannot recover before the exam without staff tooling. PR #105 is built
  and tested but unmerged; prioritising its review is an Owner decision.
  This is the single largest readiness gap found.
- **Payment/access errors:** none systemic (Section B4). Named cases are
  B1–B3; all corrections are prepared and await Owner approval.
- **UI/mobile:** Home, /learn, /learn/login, /learn/register, /olympiads,
  /syllabus, /contact, /faq all return 200. Mobile (390 px) home and login
  render cleanly — no overflow or visible errors. `/register` and
  `/results` return a styled 404: neither route exists on `main` and
  neither is linked from the homepage (school registration lives at
  /schools/register; results are intentionally HOLD until 12 Jan 2027).
  Low severity; note only.
- **Authentication:** Owner/reviewer staff gates were exercised read-only
  (owner payments/students/duplicates/overview endpoints all enforced
  session auth). Student interiors were NOT TESTED by design — no student
  credentials were used. Existing auth, RLS and audit logging were not
  weakened; a fresh login-throttle improvement exists only on unmerged
  PR #124.
- **Tests:** full suite on the `main` baseline: **263/263 PASS**. Payment
  rules, UTR-claim, entitlement-access, staff-payment and identity tests
  are part of that suite. Preview reproduction of the correction workflows
  is covered by the existing store-level tests; no code change was needed
  for B1–B3 (all are data/identity cases, not code defects).
- **Baseline:** `origin/main` `eb7e7bb` unchanged; Production site live
  (HTTP 200); no deployment made.

## What happens next (Owner decisions needed)

1. B1 Gautam: approve staff verification once the family reports the UTR
   (or direct staff to proceed on the bank evidence).
2. B2 Aryan: confirm whether Singh/Thakur are the same child and which
   account is canonical.
3. B3 Vinayak + readiness gap: decide on reviewing/merging PR #105 (and an
   email-correction path) so locked-out students can recover before exams.
4. Staff to clear the 4 `reported` payments before 9 Dec.

**STOP — awaiting Owner approval for every Production write listed above.**
