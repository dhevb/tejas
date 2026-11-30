# Owner Dec 1 — Dashboard reconciliation acceptance

**Decision date:** 1 Dec 2026  
**Branch:** `content/owner-approved-dec-1` (Preview only)  
**Production data:** **unchanged** — no SQL, migrations, payment-status writes, or deployment.

---

## Accepted Production aggregate

Owner accepts the reconciled registration-record totals:

| Bucket | Count | Definition (unchanged) |
|--------|------:|------------------------|
| **Total** | **266** | Registration records (`staffSnapshot().schools`) |
| **Confirmed** | **116** | `payment.status = confirmed` |
| **Rejected** | **49** | `payment.status = rejected` |
| **Pending** | **101** | `pending_instructions` + `awaiting_payment` + `reported` (76 + 1 + 24) |

Identity check: `116 + 49 + 101 = 266`.

---

## Counting definitions preserved

- Unit = **one registration record**, not unique schools/students/streams.
- Status buckets remain mutually exclusive payment statuses as implemented in `staffSnapshot()`.
- Prior Nov 25 reference (62 / 34 / 23 / 5) used the **same unit**; live growth after that snapshot explains the delta (see `docs/POST88-OWNER-REVIEW-DASHBOARD-CLASS4-REPORT.md` and `docs/_post88-dashboard-reconcile-evidence.json`).

---

## Explicit non-actions

- Do **not** modify Production registration or payment rows.
- Do **not** hardcode 266/116/49/101 into UI.
- Registration remains **open**.
- D7, D9, held SQL proposals, and P9 remain **HOLD**.
- PAN stays masked; student/payment PII stays private (aggregate evidence only in this acceptance).
