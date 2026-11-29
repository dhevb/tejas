# Reconciliation fixtures (synthetic only)

Every file here is invented for unit tests. Never commit a real bank statement, account number,
IFSC, customer id, PAN, or credential. Real statements are uploaded through the owner-only
`/api/owner/reconciliation/statement` endpoint and parsed in memory only.

If you need local real data for manual checks, keep it in `lib/reconciliation/private/`, which is git-ignored.
