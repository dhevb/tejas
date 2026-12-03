# Phase 2 — Security and Data-Integrity Audit

Date: 3 December 2026 · Scope: every open PR (#80–#87, #104–#117).
Method: diff inspection, auth-gate verification in route sources, a scripted
secret scan of all 21 PR diffs, and the dry-run integrated test suite
(332/332, synthetic fixtures only). **No Production data was read or scanned,
no database writes were made, and no real records were used as fixtures.**

## Secret / credential scan

All 21 PR diffs were scanned for API keys, tokens, JWTs, private keys and
hard-coded secret assignments. **Zero real findings.** The only matches were
synthetic passwords inside PR #105's own test fixtures
(e.g. `newPassword: "newpassw…"` in `staff-password-reset.test.ts`) — test
data, not credentials. No report in this phase contains any secret.

## Authorization boundaries (verified in source)

| PR | Surface | Gate verified |
|---|---|---|
| #104 | `GET /api/learn/staff/payments/export` | `requireLearnStaffRequest(request, "owner")`; export writes an audit event; superseded entitlements excluded |
| #105 | `POST /api/learn/staff/password-reset` | `authorizeLearnStaffMutation` (existing staff mutation gate) |
| #105 | `/api/learn/password-reset` (redeem) | Token looked up by **hash only**; 30-minute TTL (`RESET_TOKEN_TTL_MINUTES`), single-use redeem, plaintext shown once at issue; no email provider involved |
| #106 | `POST /api/learn/staff/stream-correction` | `authorizeLearnStaffMutation`; correction preserves payment, attempts and audit history; legacy path refuses paid stream changes |
| #107 | `GET /api/learn/staff/reconciliation` + `/export` | `requireLearnStaffRequest(request, "owner")`; queue is read-only; exported CSV **masks UTRs**; resolution only through audited Owner workflows |
| #108 | `POST /api/register/[reference]/payment` | OCR is advisory: `blockAutoApproval` prevents any automatic confirmation; when the UTR registry is unavailable the decision fails safe (no auto-approval) |
| #109–#113, #116 | Public pages only | No API routes added or changed; no auth surface touched |
| #114 | Student portal UI + catalog data | No auth/session change. The test runner's `localStorage` draft stores only question answers + expiry (no credentials, no PII); server remains authoritative for scoring/expiry. One-device login rule untouched |
| #115 | Owner review dashboard (client) | No API change; PAN stays masked (existing `maskedPan` rendering untouched); no new data exposed — the confirmation dialog re-displays data already on screen |
| #117, Phase-2 docs | Documentation | No code, no data |

## Financial / data-integrity checks

- **Confirmed-only money**: #115's new headline counts only
  `paymentStatus === "confirmed"` rows; rejected/refund amounts are excluded
  from received totals and the rejected card now shows counts only. #104's
  export and #107's queue use the same confirmed/superseded rules in the
  store layer (unchanged by #115).
- **UTR protection**: #107 surfaces duplicate/₹98-style mismatches read-only;
  #108 blocks auto-approval when the UTR registry cannot be checked;
  #106 never creates a payment and never changes an amount during correction.
- **Publication integrity**: no PR in #104–#117 changes publication *status*
  of any Production content. #114 flips `explanationAvailable` flags for
  placeholder explanations (data honesty), which also means staff cannot
  newly publish an English/Maths test until real explanations exist — a
  deliberate, documented consequence (Owner decision D-23). Already-published
  tests are unaffected (stored publication state).
- **Exports & privacy**: #104 export is Owner-only and audited; #107 export
  masks UTRs; #115 adds no export. No PR adds student PII to any public page.
  Hall-of-Fame changes (#113) publish no new names/photos; a certificate
  preview carrying a real child's name was removed.
- **Rate limiting / lockout**: unchanged from main (no PR adds or removes
  any). This remains a documented gap (R backlog, decision D-31) — the
  reset-redeem endpoint in #105 relies on token entropy + single-use +
  30-minute expiry rather than IP throttling.

## Schema / RLS / storage

- **No PR in #104–#117 touches migrations, SQL, RLS policies or grants.**
  Verified by scanning every PR's file list: the only SQL anywhere in the
  open set is PR #85's `supabase/held-migrations/…_DRAFT.sql` (held, draft,
  roll-number related) — another reason #85 must not land without its Owner
  decisions.
- No private-storage or signed-URL behaviour changes in #104–#117.
  Payment-proof storage remains the existing design (proposal doc on main);
  nothing was made public.

## Residual risks & recommendations (no action taken)

1. Staff mutation endpoints (#105/#106) inherit the existing staff gate;
   recommend IP + account rate limiting before any wider staff rollout (R).
2. #86 (legacy) introduces bank-statement CSV upload/matching with its own
   API routes — do not merge without a dedicated security review of file
   handling, row limits (it has `body-limit.ts`) and PAN/bank-data exposure.
3. #85's `/verify/[code]` mock must never reach Production as a real
   verification claim without a real verification backend (Q14/D-26).
4. The duplicate-helper pattern (#104 × #105) shows the staff cluster needs
   the integration fixes in the conflict audit (IF-2/IF-7) applied by a
   human at release, with `tsc` as a hard gate — unit tests alone did not
   catch either breakage.
