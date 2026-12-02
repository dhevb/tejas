# Learn Payment Proof Storage — Proposal (NOT APPLIED)

**Status:** Proposal only. No migration has been run. Owner approval + backup required before any application.
**Context:** Learning Staff remediation, Phase B (payment operations).

## Current state (verified 2026-12-03)

- E-book payment screenshots are processed in memory for OCR and are **not retained**.
  Only OCR metadata is kept on `tejas_payment_utrs` (`extracted_utr`, `review_reason`,
  `proof_ext`, `amount_due`, `payment_status`, `approval_method`, `reported_at`) and the
  entitlement carries `transaction_reference`, `reported_at`, `note`.
- School/individual registration receipts **are** retained through the registration
  durable store (`attachReceipt`), and staff review them via owner-gated admin routes.
- Screenshot OCR never auto-verifies an e-book payment anymore (Phase B policy);
  every submission queues as `reported` for staff, so staff need the proof itself.

## Gap

Staff verify e-book payments from UTR + OCR advisory note only. The legacy-evidence
view (Phase B queue, `evidence=missing`) can flag verified rows that lack a UTR or
note, but cannot show an image that was never stored.

## Proposed change (requires Owner approval)

1. **Storage:** private Supabase Storage bucket `learn-payment-proofs` (no public
   access; RLS on; service-role only). Object path: `<student_id>/<book_id>/<utr_key>.<ext>`.
2. **Write path:** `reportPaymentWithScreenshot` uploads the validated receipt
   (existing JPG/PNG detection + 5 MB cap) after the UTR claim succeeds; upload
   failure keeps today's behaviour (submission still queues `reported`; the row is
   marked proof-missing via the entitlement `note` suffix, never silently verified).
3. **Read path:** new Owner-only route
   `GET /api/learn/staff/payments/proof?studentId=&bookId=` returning a short-lived
   signed URL (≤5 min) or streaming the object with `Cache-Control: private, no-store`.
   Reviewers receive nothing.
4. **No schema change** to `tejas_learn_entitlements` is required; the proof is
   addressable from `(student_id, book_id, transaction_reference)`.

## Backup / rollback plan (mandatory before applying)

- Backup: export `tejas_payment_utrs` + `tejas_learn_entitlements` (CSV) and note the
  current deployment id; the bucket starts empty, so no data migration exists.
- Rollback: disable the upload behind `TEJAS_LEARN_PROOF_STORAGE=1` (default off),
  remove the bucket (objects are copies of student-submitted screenshots; the
  entitlement/UTR records remain authoritative), redeploy the previous build.
- The flag defaults **off**, so deploying the code changes nothing until the Owner
  creates the bucket and enables the flag.

## What this proposal does NOT do

- No production bucket, SQL, or env change is made by the Phase B PR.
- Historical screenshots cannot be recovered retroactively; the legacy-evidence
  report remains the reconciliation tool for those rows.
