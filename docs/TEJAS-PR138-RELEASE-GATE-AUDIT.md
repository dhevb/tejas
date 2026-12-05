# TEJAS PR #138 Release Gate Audit

Date: 6 December 2026
Repository: `dhevb/tejas`
PR: https://github.com/dhevb/tejas/pull/138
Branch: `phase65-enforce-move-only`
HEAD: `e392b835c8d43550c6eb2245d60a1b581724ea66`

This is the consolidated release-gate audit. It corrects Gates 1, 5, and 11 from the prior read-only classification. It does not rewrite historical reports. It does not change the live HTTP results in `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`.

PR #138 remains **OPEN** and on **MERGE HOLD**. These three corrections do not complete the release checklist.

## Evidence location

These repository reports were inspected:

- `docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md`
- `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md`
- `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md`
- `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`

No repository file was found that is itself the Preview installation report or the synthetic transaction report. The Gates 1, 5, and 11 classifications below record the already-reviewed 6 December 2026 Preview session. They are not citations of an additional filename.

`docs/TEJAS-MASTER-EXECUTION-FINAL-REPORT.md` remains the 4 December local B1–B5 record. Its statement that a real Preview correction was blocked is historical and is not rewritten. It is not the evidence for the three corrections below.

## Corrected gates

### Gate 1 — Move-only correction success

| | Classification |
|---|---|
| Before | NOT RUN |
| After | **PASS — Preview synthetic transaction test** |

The already-reviewed Preview transaction established:

- The first move-only correction succeeded inside the authorized transaction.
- Exactly one destination grant was created.
- The source entitlement was superseded.
- Remaining capacity was zero.
- The transaction was rolled back.
- A later read-only check found no synthetic student, entitlement, grant, audit, or synthetic book records.

Qualifications:

- Preview synthetic transaction PASS only.
- Not a live HTTP PASS.
- Not a persisted correction.
- Owner-session correction HTTP remains **NOT RUN**.

### Gate 5 — Duplicate correction rejection

| | Classification |
|---|---|
| Before | NOT RUN |
| After | **PASS — Preview synthetic transaction test** |

The same already-reviewed Preview transaction established:

- A second correction attempt against the same source was rejected with `the selected source payment is not verified`.
- The grant count remained exactly one.
- The test transaction was rolled back.
- Post-rollback read-only checks found no synthetic records.

Qualifications:

- Transaction-scoped Preview database test.
- Not a live HTTP duplicate test.
- Not persisted audit evidence.

### Gate 11 — Preview SQL installation and function/ACL evidence

| | Classification |
|---|---|
| Before | NOT RUN as a recorded current-HEAD catalog comparison. The comparison was UNVERIFIED in the repository documents. |
| After | **PASS — Preview installation and read-only catalog verification** |

The already-reviewed Preview session established:

- Drafts 001 and 002 were installed together in one transaction on Preview project `nbeslngnrsagarosuaab`.
- The installed bytes came from the reviewed Git blobs at commit `e392b835c8d43550c6eb2245d60a1b581724ea66`.
- Post-install catalog verification confirmed the move-only function body, wrapper behavior, function ownership and security settings, execute grants, and provenance constraint.
- The authorized synthetic transaction test exercised the installed correction functions.

Qualifications:

- Preview only. No Production installation or access.
- Draft 003 remains held and uninstalled. `docs/TEJAS-PR138-PREVIEW-CLEANUP-IDENTITY.md` and `docs/TEJAS-PR138-NON-JWT-SERVER-KEY.md` still say the cleanup draft is not installed.
- The migration ledger was inaccessible to the read-only role.
- The registration RPC was verified after installation and matched the draft. Its previous full body was not saved, so a line-level before/after comparison remains **UNVERIFIED**.
- This PASS does not mean the database release or the cleanup workflow is complete.

## Unchanged gates

| Gate | Status | Evidence |
|---|---|---|
| 2. Unauthenticated application rejection | INCONCLUSIVE | `docs/TEJAS-PR138-PREVIEW-HTTP-GATES.md`. Vercel Deployment Protection answered. The application was not reached. |
| 3. Non-owner rejection | BLOCKED | Same HTTP record. Request not sent. No reviewer session was available. |
| 4. Retain rejection on the current deployment | NOT RUN | PASS only for `dpl_CFtVWb6vnMsD9ZYszGoLMaQS8uzq` at `0f1bacccacef2672bbad2e4b7e50e1f4b0346e3a`, in `docs/TEJAS-PR138-PREVIEW-TEST4-RETAIN-PASS.md`. That PASS does not transfer to `dpl_BCado1M2fKtcXnLZnXT9VWSWenn9`. |
| 6. RPC failure fail-closed | NOT RUN | Local mocks are not live fault injection. |
| 7. RPC timeout fail-closed | NOT RUN | No live timeout was run. |
| 8. Audit logging and UTR masking | NOT RUN for persisted Preview evidence | Local B4 in the master report is not a persisted audit row. Gate 5 is not persisted audit evidence. |
| 9. Cleanup identity and rollback proof | BLOCKED | Local disposable proof only. Preview cleanup install was not run. |
| 10. Owner-session correction HTTP | NOT RUN | No Owner-session correction request was sent. |
| 12. Draft 003 | BLOCKED | Held and uninstalled. |
| 13. CI and deployment identity | PASS for completed checks and the recorded deployment only | Skipped `backup` and `Supabase Preview` are not PASS. |
| 14. Branch and release-safety settings | PASS for the committed branch | HEAD is the expected commit. `vercel.json` keeps `git.deploymentEnabled.main` false. `staff.ts` is outside the branch diff. Uncommitted documentation is not part of HEAD. |
| 15. PR description B1–B5 | BLOCKED | The PR body still requires isolated disposable Preview B1–B5 execution and cleanup. Local B1–B5 do not satisfy that sentence. Gates 1 and 5 above do not close it, because they are not persisted and are not live HTTP. |

## Hold

MERGE HOLD remains. The open items include the inconclusive unauthenticated HTTP result, the blocked non-owner HTTP result, the unrun Owner-session correction HTTP, retain on the current deployment, live RPC failure and timeout, persisted audit masking, Draft 003, and the PR description's B1–B5 requirement.
