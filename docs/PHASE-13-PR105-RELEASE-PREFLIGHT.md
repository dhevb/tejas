# Phase 13 — PR #105 Production Release Preflight (Release-Readiness Document)

**Scope:** Autonomous production-release preflight audit of PR #105 (staff-issued student password recovery) and its held redemption RPC migration. **Audit, isolated testing and documentation only. No merge, no production deployment, no production migration, no account/password/session change was performed.**

**Final preflight verdict: READY WITH DOCUMENTED CONDITIONS** (conditions C1–C5 in §8; the runbook in §7 must be followed step-by-step with separate Owner approvals).

> **Phase 15 provenance note:** This file is carried, unchanged in substance, in the focused documentation-only PR `docs: isolate PR #105 production release runbook` so the PR #105 release decision and runbook can be reviewed without the full Phase 3–12 reports hub. It originated in PR #119 (which remains untouched and unmerged). §10 contains the Phase 14 independent-review addendum, which supersedes the verdict line above. This document approves and merges nothing by itself.

---

## 1. Baseline and PR state (verified in Phase 13)

| Item | Verified value |
|---|---|
| `origin/main` | `eb7e7bbe13d04760b14c1fcc6778481f58fa6027` (unchanged expected baseline) |
| Production (`https://tejas.dhe.org.in`) | HTTP 200 |
| `vercel.json` safety gate | Intact: `git.deploymentEnabled.main = false` (no automatic main deployment) |
| PR #105 | OPEN, unmerged; branch `feature/student-credential-support` tracks main plus 5 commits (no unexpected divergence) |
| PR #105 commits (oldest → newest) | `0b49a4de0cec5e520409c26d71cacdf6f076cdd4` feature · `aa6a2fc36851301294b56628e8910022fe1c1a7c` atomic redemption RPC draft · `2754199ed20710b6fab40328749a41c4c432b11c` concurrent-redemption test · `0d1a671caedc12a4d5a66aa4798026ffc7191842` RPC hardening (Phase 13) · `30677f62670034e7d09a517344fc42cd0f0a04a5` fail-closed redemption (Phase 13) |

No secrets, token values, passwords, full student identifiers or payment details are recorded in this document.

## 2. RPC design summary

- A staff (owner) action issues a reset: the app generates a high-entropy token, stores only its SHA-256 hash in `public.tejas_learn_audit` as a `password-reset-issued` event (`after_state = {tokenHash, expiresAt}`, 30-minute expiry), and gives the student a link carrying the token in the URL fragment.
- The student submits token + new password. The app hashes the password (salted) and calls `public.tejas_learn_redeem_password_reset(p_token_hash, p_password_hash, p_password_salt)`. Plaintext tokens and plaintext passwords never reach the database.
- The RPC runs as `SECURITY DEFINER` with `set search_path = pg_catalog` and fully schema-qualified objects. Inside one transaction it: takes a per-token advisory transaction lock; finds the latest issued event for the hash; rejects expired, superseded (a newer issue exists for the same student) or already-completed tokens; updates the student's `password_hash`/`password_salt` and increments `session_version` (invalidating existing sessions); inserts the `password-reset-completed` event. Any failure rolls back the whole transaction.
- Execute privilege: revoked from `public`, `anon`, `authenticated`; granted to `service_role` only.
- Application behaviour (Phase 13 change): the RPC is the only redemption path. If the RPC is unavailable the route returns **503 (fail closed)**; any RPC rejection maps to one generic "invalid or expired" response. The former non-atomic read-check-write legacy fallback was deleted (§6).

## 3. RPC security audit — 14-point findings

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Atomic database transaction | PASS | Single PL/pgSQL function = one transaction; failure-injection test (§5) left zero partial state |
| 2 | Exactly one redemption under concurrency | PASS | Real-Postgres concurrent ×2 and ×5 runs: exactly one success, one password/session transition, one completion event (§5) |
| 3 | Advisory lock scope | PASS | Lock key derived from the token hash (`tejas-learn-password-reset:` + hash): same-token callers serialise; unrelated tokens are not globally serialised (hardened in `0d1a671`) |
| 4 | Hash-only token storage | PASS | Only SHA-256 `tokenHash` is stored/passed; plaintext token never reaches the database |
| 5 | Expired / superseded / already-used rejection | PASS | All three rejected inside the transaction (real-Postgres evidence, §5) |
| 6 | Password update + token consumption atomic | PASS | Student update and completion-event insert are in the same transaction; failure rolls back both (§5 atomicity test) |
| 7 | Session invalidation in same transaction | PASS | `session_version` incremented in the same UPDATE; concurrency evidence shows exactly +1 |
| 8 | RPC failure behaviour | PASS after Phase 13 fix | Legacy fallback removed in `30677f6`; unavailable RPC → 503 fail-closed, no unsafe path |
| 9 | RPC permissions minimal | PASS | `has_function_privilege`: only `service_role` may execute (§5) |
| 10 | `SECURITY DEFINER` safe search_path | PASS | `set search_path = pg_catalog`; all objects referenced as `public.…` |
| 11 | No excess grants (public/anon/authenticated) | PASS | Explicit `revoke all`; privilege check evidence in §5 |
| 12 | Caller cannot affect another account | PASS | No account-ID parameter exists; the student is derived inside the function from the token's own issued event |
| 13 | SQL injection / dynamic SQL | PASS | No dynamic SQL; all inputs are bound parameters |
| 14 | Generic errors, no sensitive leakage | PASS | RPC raises one generic message; the app maps every failure to a single generic response (plus 503 for unavailability) |

Phase 12 had recorded "RPC never executed on live Postgres; legacy fallback present" as an unresolved blocker. Phase 13 resolved the test-evidence gap on a real (isolated) PostgreSQL engine and removed the fallback. Live-database execution remains a post-apply runbook verification (§7, steps 7–10), not a pre-merge claim.

## 4. Migration and rollback audit

Held migration: `supabase/held-migrations/20261203000300_tejas_learn_redeem_password_reset_DRAFT.sql` (not applied anywhere).

- **Syntax / compatibility:** The exact draft file was applied cleanly on a real PostgreSQL engine (§5). Supabase runs the same PostgreSQL; no extensions beyond the durable schema are required.
- **Schema preconditions:** Requires `public.tejas_learn_students` (`password_hash`, `password_salt`, `session_version`) and `public.tejas_learn_audit` (`student_id`, `actor`, `action_name`, `reason`, `after_state`). These match the durable production schema; a read-only precondition check is mandatory before apply (runbook step 5).
- **Transaction / partial failure:** Single `create or replace function` statement — atomic; failure leaves any previous definition intact.
- **Re-running:** Idempotent — applying the draft twice succeeded (§5).
- **Lock behaviour:** The advisory lock is transaction-scoped and released at commit/rollback; it cannot deadlock unrelated redemptions (per-token keys).
- **Ownership / grants:** Function owner is the applying role; EXECUTE is granted to `service_role` only and must be re-verified after apply (runbook step 7).
- **Rollback:** `drop function public.tejas_learn_redeem_password_reset(text, text, text);` — verified non-destructive: passwords, sessions and audit history are untouched; already-completed redemptions stay completed (they were legitimate). Already-issued, unexpired tokens are **not** destroyed by rollback; they simply cannot redeem while the function is absent (fail-closed 503) and work again if the function is restored before their 30-minute expiry.
- **Legacy fallback retirement:** Completed in code (`30677f6`). No separate "disable" step is needed; if the migration is rolled back, redemption becomes unavailable rather than unsafe.

## 5. Test matrix and evidence

### 5.1 Database-level evidence — REAL PostgreSQL (isolated PGlite engine over the wire protocol, pooled concurrent connections; exact held draft applied)

Result: **18 PASS, 0 FAIL.**

- Draft applies; re-applying the same migration is safe (idempotent).
- Privileges: `anon`=false, `authenticated`=false, PUBLIC=false, `service_role`=true.
- Valid redemption: password rotated, `session_version` +1, exactly one completion event.
- Reuse rejected; reuse changed nothing. Invalid token rejected. Expired token rejected. Superseded token rejected; latest token then redeems.
- **Concurrent ×2 same token: exactly one succeeds**; session version advanced exactly once; one completion. **Concurrent ×5: exactly one succeeds**, one transition.
- Mid-transaction failure (NOT NULL violation): rejected, no partial state (password/session/completion untouched), token still redeemable afterwards.
- Non-privileged role: permission denied.
- Rollback (`drop function`) leaves password/session/audit intact.

### 5.2 Application-level evidence (Phases 11–12, local isolated HTTP/file-store; **not** database proof)

- Issue requires staff authorisation (401 unauthenticated); weak passwords rejected; rate limit returns 429.
- Old password rejected after redemption; new password accepted; pre-reset session invalidated; token reuse rejected at HTTP level.

### 5.3 NOT RUN (must not be claimed as proven)

- Live RPC execution on Preview/Production Supabase — scheduled post-apply (runbook steps 7–10).
- Runtime "RPC unavailable → 503" over live HTTP — verified by code inspection, typecheck and tests (266/266 PASS), not by a live outage simulation.
- PostgREST-level permission denial — SQL-level privilege denial is proven (§5.1); REST-level equivalent is checked in runbook step 7.

### 5.4 Branch verification (PR #105 head `30677f6`)

- `npm test`: **266/266 PASS** · `npx tsc --noEmit`: clean · ESLint (touched files): clean · `npm run build`: PASS.

## 6. Legacy fallback decision

The legacy remote path (read issued/completed events → check in application code → PATCH student → insert completion) had a real race window: two concurrent requests could both pass the checks before either wrote, allowing double redemption. **Decision (Owner priority: security over availability): the fallback is unsafe and has been removed.** Redemption now fails closed with 503 when the RPC is unavailable.

Consequences:

- Password recovery must **not** be treated as live until the held migration is applied; token issuance may work while redemption safely 503s.
- Deploying code before the migration is safe (no unsafe state is reachable), but the release order in §7 applies the migration as its own approved operation and verifies redemption immediately after.

## 7. Ordered production release runbook (each step separately authorised; nothing pre-approved)

**Step 1 — Owner review.** Actor: Owner. Preconditions: this preflight + PR #105 diff + §10 addendum. Evidence: review of §3–§6 and the PR comment evidence. Pass: Owner records review outcome. Stop: any requested change → return to development; do not proceed. *(This review does not approve anything else.)*

**Step 2 — PR approval.** Actor: Owner. Preconditions: Step 1 complete; CI green on the exact head being approved. Evidence: formal approval recorded on PR #105. Pass: approval present. Stop: approval absent or CI red → no merge.

**Step 3 — Merge.** Actor: Owner. Preconditions: Step 2 approval; `vercel.json` gate confirmed unchanged; PR still MERGEABLE with no new commits since approval. Evidence: merge commit SHA on `main`. Pass: merged with green checks and the merged tree identical to the approved head. Stop: conflicts, failing CI, or head moved after approval → return to Step 1.

**Step 4 — Deployment verification.** Actor: Owner/operator. Preconditions: Step 3. Note: the main-branch automatic deployment gate stays in force; production promotion is a separate explicit Owner action and the gate must not be silently changed. Evidence: production deployment commit == merge commit; production HTTP 200; /learn/reset page loads and the staff console exposes the reset-issue action. Pass: all three match. Stop: wrong commit or missing entry point → do not promote/announce.

**Step 5 — Schema precondition check (read-only).** Actor: operator. Preconditions: Step 4 (or, if the Owner prefers, before Step 4). Evidence: read-only query output confirming `tejas_learn_students.password_salt` and `session_version` exist and `tejas_learn_audit` matches §4. Pass: all columns present. Stop: any missing column → do not apply the migration; escalate to Owner.

**Step 6 — Migration apply (separate operation, separate approval).** Actor: Owner/DB operator. Preconditions: Step 5 passed; low-traffic window; the exact held draft file content confirmed by read-back; explicit Owner approval for this step alone. Evidence: apply output without errors; `\df` listing shows the function. Pass: clean apply. Stop: any error → stop; absence of the function is a safe state (redemption 503s, nothing else changes).

**Step 7 — RPC privilege verification.** Actor: operator. Preconditions: Step 6. Evidence: `has_function_privilege` results — `service_role` true; `anon`, `authenticated`, PUBLIC false. Pass: exactly that matrix. Stop: any excess privilege → revoke/rollback (Step 11) before proceeding.

**Step 8 — Live synthetic-account concurrent redemption test.** Actor: operator with explicit Owner approval for a synthetic test student. Preconditions: Steps 6–7; synthetic student created via the normal registration flow; one reset token issued for it. Evidence: two (then five) simultaneous redemption calls for the same token → exactly one success, others generic rejection; `session_version` advanced exactly once; one completion event. Pass: exactly-one semantics on the live database. Stop: any double success → immediate rollback (Step 11) and incident review.

**Step 9 — Recovery end-to-end smoke.** Actor: operator (same synthetic student). Evidence: issue → redeem → old password login fails → new password login succeeds. Pass: all four outcomes. Stop: any mismatch → rollback decision (Step 11).

**Step 10 — Session invalidation check.** Actor: operator. Evidence: a session created before redemption is rejected after redemption; a fresh login works. Pass: old session rejected. Stop: old session still valid → treat as blocker; rollback decision (Step 11).

**Step 11 — Rollback triggers and procedure.** Triggers: double redemption, excess RPC privilege, expired/superseded token succeeding, old session surviving redemption, or error spikes on the reset route. Action: `drop function public.tejas_learn_redeem_password_reset(text, text, text);` (redemption fails closed at 503; issuance unaffected), and if the defect is in application code, revert the production deployment to the previous commit. Completed legitimate redemptions are **not** undone. Evidence: privilege/function listing after rollback + route returns 503 on redeem.

## 8. Unresolved blockers and release conditions

Blocking defects found in Phase 13: **none remaining in code or SQL** — the two Phase 13 commits removed the unsafe fallback and hardened the RPC, and the full database matrix passes on a real PostgreSQL engine.

Conditions that must hold before password recovery is declared live (all are runbook steps, none yet performed):

- **C1:** Owner review, PR approval, merge, deployment promotion, schema check and migration apply are separate approvals (§7 steps 1–6). None has been given.
- **C2:** The held migration must be applied before redemption is relied upon; until then redemption safely returns 503.
- **C3:** Post-apply live verification (steps 7–10, including the concurrent exactly-one test with a synthetic student) must pass on the real database.
- **C4:** Read-only schema precondition check before apply (step 5).
- **C5:** The live runtime 503 path (§5.3) remains unverified by outage simulation; accepted because the code path is fail-closed by construction.

## 9. Production-unchanged statement

During Phase 13: **Production data, deployment, migrations, passwords, sessions and accounts remain unchanged.** All database testing ran on an isolated local PostgreSQL instance with synthetic data; all GitHub changes are two commits on the PR #105 branch and this document on the reports branch. No PR was merged, nothing was deployed or promoted, and no production migration was applied. PR #131, editorial, bracket and results work were not touched.

**Verdict: READY WITH DOCUMENTED CONDITIONS (C1–C5). STOP — awaiting Owner review.**

---

## 10. Phase 14 addendum — independent Owner release review (supersedes the verdict line above)

Phase 14 re-verified everything from live GitHub state, without trusting the Phase 13 text:

- **GitHub state (re-checked):** `origin/main` `eb7e7bbe13d04760b14c1fcc6778481f58fa6027`; PR #105 OPEN/unmerged, MERGEABLE, base `main`, head `30677f62670034e7d09a517344fc42cd0f0a04a5` (5 commits, merge-base = main, 0 behind); PR #119 OPEN/unmerged, MERGEABLE, docs-only (18 `docs/*.md` files). No file overlap between the two PRs; no reviews or unresolved threads on either; CI on both: `validate` SUCCESS, `guard` SUCCESS, Vercel SUCCESS (Supabase Preview SKIPPED).
- **Independent code re-read (PR #105 head, file:line evidence in the Phase 14 Owner packet):** token generation, hash-only storage, expiry/single-use/supersede, RPC transaction + per-token advisory lock, `SECURITY DEFINER` + fixed `search_path`, `service_role`-only EXECUTE, fail-closed 503 (legacy remote fallback confirmed deleted; the remaining in-app check serves only the local file store under a process lock and is unreachable in Production, where persistence resolves to remote-or-unavailable), generic errors, owner-only issue gate, IP rate limiting, no token/password material in audit views or logs. No alternate redemption route exists; the browser never calls the RPC; no account identifier is accepted anywhere in the redeem path, so cross-account redemption is not possible.
- **Tests re-run on the exact head (isolated local environment):** `npm test` 266/266 PASS · `npx tsc --noEmit` clean · ESLint on touched files clean · `npm run build` PASS · real-PostgreSQL (PGlite) matrix re-run against the branch's current draft: **18/18 PASS** (valid/invalid/expired/used/superseded, concurrent ×2 and ×5 exactly-one, mid-transaction rollback with no partial state, permission matrix, idempotent re-apply, non-destructive rollback). PGlite evidence is an isolated real-Postgres proof, **not** live Supabase proof; §5.3 NOT RUN items stand.
- **Minor non-blocking observations (no code change made, so the reviewed head stays byte-identical to the CI-green head):** (a) unused `findRedeemableReset` import in `lib/portal/remote-store.ts` after the fallback removal — cosmetic; (b) the held draft's header comment still says the advisory lock "serialises all redemptions" — the lock is per-token since Phase 13 (the function body comment is accurate); comment-only; (c) redeem rate limiting is in-memory per server instance — defence-in-depth only, behind a 256-bit token. Owner may optionally request a cleanup commit before merge; it would need fresh CI on the new head.
- **Documentation corrections made in Phase 14:** §7 runbook finalised to 11 separately-approved steps (schema precondition check is now its own Step 5; approval and merge are separate Steps 2–3); cross-references in §3/§4/§5/§8 updated to match. All other technical claims in §1–§6 were re-verified against the code and SQL and stand.
- **Dependency / merge order:** PR #119 is documentation-only and neither PR depends on the other. Recommended: merge order is technically free; merging #119 does not approve or affect #105. PR #105 may merge alone — merging changes nothing in Production (deployment gate), and once deployed without the migration, redemption safely returns 503 while issuance works; the migration remains a separate operation (Steps 5–7). No hidden deployment risk was found, provided the gate is not silently changed (Step 3 stop condition).
- **Phase 14 verdict: READY FOR SEPARATE OWNER APPROVALS** — namely, as separate decisions: (1) approve/merge PR #105, (2) approve/merge PR #119 (documentation, any time), (3) approve production deployment promotion, (4) approve migration apply, (5) approve the synthetic-account live tests (runbook Steps 8–10). Production remained unchanged throughout Phase 14. **STOP — awaiting Owner.**
