# TEJAS Phase 58 — Future ₹98 Production Backfill Policy

Status: **SUPERSEDED BY PHASE 65.** This historical proposal no longer
authorizes planning or enabling retain mode. Phase 65 establishes a permanent
move-only correction policy: a verified source authorizes one move, regardless
of ₹98 metadata. No Production scan, classification, backfill, or retain-mode
enablement is authorized by this document.

## Safety default

The durable entitlement fee remains exactly ₹49. A historical row must not be changed to `amount_inr = 98`. Until a separately authorized backfill proves that one source payment has two ₹49 units, `payment_capacity_inr` stays `NULL` and the correction RPC treats the source as one ₹49 unit.

Production therefore remains **move-only** for legacy sources. Retain mode needs two proved units and must remain blocked until the Owner approves a reviewed backfill and migration window.

## Required review record

Each proposed source needs an Owner-review row with:

- source entitlement ID and student ID;
- source status, book ID, and immutable payment-record locator;
- exact received amount from authoritative evidence;
- masked payment reference in review exports (full reference only inside the authorized database transaction);
- evidence type, evidence locator, and evidence digest where available;
- payment recipient/account identity confirmation;
- `payment_capacity_inr` proposed value (only `98`);
- proposed `payment_capacity_verified_by`, UTC `payment_capacity_verified_at`, and a specific 10–500 character `payment_capacity_reason`;
- duplicate-reference and prior-allocation check results;
- reviewer, Owner decision, decision timestamp, batch ID, and rollback reference;
- explicit disposition: eligible, excluded, or unresolved.

Do not copy screenshots, full UTRs, secrets, or student personal data into Git, tickets, or general review documents.

## Eligible historical ₹98 source

A source is eligible only when all of these are proved:

1. The entitlement is an original verified payment source, not a `CORR-` grant and not derived from another correction.
2. Authoritative payment evidence records exactly ₹98 received for that source.
3. The evidence maps unambiguously to the same student and source entitlement.
4. The payment reference is unique across applicable payment and registration registries.
5. No prior correction allocation, refund, reversal, dispute, chargeback, or conflicting claim exists.
6. The proposed provenance fields satisfy the held migration constraints.
7. An Owner approves the individual record or a fully enumerated batch before execution.

Identification must use deterministic joins on authorized identifiers and authoritative payment evidence. Notes, name similarity, UTR length/shape, two nearby ₹49 rows, or arithmetic inference are not evidence of one ₹98 payment.

## Mandatory exclusions

Exclude and leave `payment_capacity_inr` unchanged when a record is reported, rejected, unpaid, refunded, reversed, disputed, superseded without a proved source, correction-generated, duplicated, partially matched, missing an authoritative amount, linked to multiple students, or inconsistent between systems.

Also exclude any record whose evidence requires guessing, manual similarity matching, or combining separate payments. Ambiguous records remain move-only and go to a separate Owner exception review; they are never auto-upgraded.

## Duplicate-allocation controls

The future backfill must:

- run in one reviewed transaction against an exact allow-list;
- lock each source entitlement before checking or updating it;
- re-check source status, reference uniqueness, correction provenance, and existing consumed units inside that transaction;
- update only rows whose current capacity/provenance values still match the reviewed precondition;
- reject a batch on any mismatch instead of partially inferring a result;
- record before/after values and batch identity without exposing full payment references;
- run the post-check proving no source exceeds two total ₹49 units and no correction grant is reused as a source.

The correction RPC's row locks and capacity accounting remain authoritative after backfill. The backfill must not weaken the exact-₹49 fee constraint, ACLs, source eligibility checks, or audit requirements.

## Separate authorization required

Before any Production action, the Owner must separately approve the final allow-list, SQL, backup evidence, operator, maintenance window, post-checks, and rollback procedure. This policy grants none of those actions.
