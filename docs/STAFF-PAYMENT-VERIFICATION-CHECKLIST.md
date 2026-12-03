# Staff Payment-Verification Checklist (₹49 e-book payments)

> For the Learn Staff payment queue. One row = one student + one book.
> Never confirm a payment from a screenshot alone.

For every `reported` row, in order:

1. **Open the bank/UPI statement** (not the family's screenshot): find the
   exact UTR from the queue row. Amount must be **₹49** and the receiver
   must be TEJAS/DHE.
2. **Match the date/time**: the bank transaction should precede the
   student's `reportedAt` timestamp in the queue.
3. **Check the UTR is not used elsewhere**: the queue flags duplicate UTRs
   and cross-claims against school-fee records — if flagged, stop and
   escalate to the Owner instead of verifying.
4. **Confirm the book**: the verified book must be the one the family paid
   for (ask the family which subject they bought if the note is unclear).
   A payment for one subject must never unlock a different subject.
5. **Verify or reject with a note**: use the staff payment-review action;
   the note must say what was matched (e.g. "UTR matched in bank statement,
   3 Dec"). Rejections must say why, so the family can correct it.
6. **Tell the family** the book is unlocked (or what to fix if rejected).

Rules that must never be bypassed:

- `reported` is **not** paid. Only `verified` opens a book.
- One UTR = one book entitlement. Never reuse a UTR for a second book.
- Wrong account? If the payment sits on a duplicate/wrong student account,
  do not move it yourself — escalate to the Owner with both account IDs.
- Forgotten password / wrong email on the account: do not create a new
  paid entitlement on a fresh account as a shortcut; escalate (recovery
  tooling is Owner-approved separately).
