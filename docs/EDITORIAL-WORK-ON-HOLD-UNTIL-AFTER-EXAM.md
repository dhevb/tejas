# Editorial Work — ON HOLD Until After the Examination

> Owner decision, Phase 9 (3 Dec 2026): all explanation drafting, editorial
> review, subject-expert (teacher) review and editorial-workflow work is
> **stopped until after the examinations**. Current priority is exam
> readiness: registration, payment, login, e-book and mock-test access
> integrity. Bracket System also remains closed/parked.

## What is frozen

- Explanation drafting (no new drafts).
- Editorial review of existing drafts.
- Subject-expert / teacher review and any approval workflow activity.
- Publication of any explanation into the catalog (was never authorised;
  remains unauthorised).

## What is preserved (do not delete)

All drafts and review materials are preserved on their remote branches.
The pull requests were closed on 3 Dec 2026 with the hold reason recorded;
**the branches were intentionally NOT deleted**:

| PR | Branch | Contents |
| --- | --- | --- |
| #126 (CLOSED) | `editorial/placeholder-explanations-audit` | Placeholder audit (2,000 items) + first 64 verified drafts + guard test |
| #127 (CLOSED) | `editorial/explanations-phase6` | 267 machine-verified drafts (Maths 110, English 157) + 1,733 expert queue |
| #128 (CLOSED) | `editorial/explanations-phase7` | Editorial ledger for 267 drafts (267 EDITORIAL_REVIEW_PASS — AI self-review, **not** human approval) + 42 new drafts |
| #129 (CLOSED) | `editorial/expert-review-phase8` | Teacher review packets (309 items) + review workflow library + 1,691 backlog |

Current state at freeze: 250 genuine Future Tech explanations published in
the catalog; 309 machine-verified drafts awaiting human expert review;
1,691 questions awaiting expert authoring. **Zero drafts are expert-approved;
zero human reviews have taken place.** The catalog on `main` is unchanged.

Also parked and untouched: PR #125 (`feature/bracket-system-core`,
Bracket System) and PR #85 (results readiness — HOLD).

## How to resume after the exam

1. Owner gives explicit approval to restart editorial work.
2. Re-open (or recreate) the PRs from the preserved branches above, in
   order #126 → #127 → #128 → #129, re-verifying counts against the live
   catalog first (it may have changed).
3. Engage real subject teachers with the Phase 8 packets, starting with
   Class 9 then Class 10 Mathematics; record decisions through the
   append-only workflow in `lib/portal/expert-review.ts` (branch
   `editorial/expert-review-phase8`).
4. Only human `EXPERT_APPROVED` items may be proposed for catalog
   publication, in a separate Owner-approved phase. AI editorial review is
   never a substitute for human expert approval.
