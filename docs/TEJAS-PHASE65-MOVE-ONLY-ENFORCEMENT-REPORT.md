# TEJAS Phase 65 — ₹49 Move-Only Enforcement

Date: 4 December 2026
Baseline: `9b9fb16fcc8826e7abebbb3cb65fb8da6c4d3c6e`
Branch: `phase65-enforce-move-only`

## Owner brief

1. The Phase 58 worktree was clean before branching; no uncommitted work was discarded.
2. The staff correction UI has no Retain control, describes Move-only behavior, and submits `keepOriginal: false`.
3. The Owner-only route rejects missing, stale, or true `keepOriginal` values before persistence; Owner authorization is unchanged.
4. The store and planner independently reject Retain, require a verified source with at least ₹49, and permit exactly one move.
5. ₹98 capacity metadata creates no second correction unit and cannot enable Retain.
6. Successful local moves always supersede only the selected source entitlement while preserving payment history, attempts, unrelated paid streams, and masked audit provenance.
7. Correction grants remain ineligible as new sources; duplicate, other-student, unverified, under-₹49, ambiguous, and already-allocated sources fail closed.
8. Remote persistence calls only `tejas_learn_correct_stream_move_only` and sends no amount, capacity, or keep-original override.
9. New held draft `20261204000200_tejas_learn_correct_stream_move_only_DRAFT.sql` revokes the legacy boolean RPC from all application roles, exposes a service-role-only wrapper, and forces the reviewed paid-guarded RPC argument to `false`. It was not applied. SHA-256: `FAF88B93C665590E844B6110D488EED9102077543C96E8FB1200F934A6E6B388`.
10. All 15 correction checks and the related RBAC suite passed (18 targeted tests total), including stale Retain rejection, ₹98 non-eligibility, move history, concurrency, ACL contract, and legacy fail-closed behavior. The full suite passed: 305 tests, 0 failed, 0 skipped.
11. `tsc --noEmit`, lint, build, and `git diff --check` passed. Lint/build retained only the two pre-existing `<img>` warnings and the workspace-root warning.
12. No Production/Preview database, SQL apply/repair, real RPC, real student row, Vinayak flow, Password Reset, `staff.ts`, Redis, Vercel, environment secret, paid infrastructure, push, PR, merge, deploy, or Preview test was touched. Independent review must still verify the applied database function/signature and execute the held draft in an approved disposable PostgreSQL ceremony before any later release/apply decision.

## Protected draft integrity

`supabase/held-migrations/20261204000100_tejas_learn_correct_stream_DRAFT.sql`
remains byte-identical with SHA-256
`E369125A8DE28A1E86EA5F9943B6445E2072A4C63360F207F402BBAA78496804`.

PHASE 65 COMPLETE — ₹49 MOVE-ONLY ENFORCED IN CODE; READY FOR INDEPENDENT REVIEW
