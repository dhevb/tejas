# Subject-Expert (Teacher) Review Workflow — Phase 8

> Purpose: prepare everything a real teacher needs to review the 309
> machine-generated explanation drafts, and define the only safe way a draft
> can ever become `EXPERT_APPROVED`. **No human review has happened yet** —
> this phase builds the packets, the rules and the enforcement code. Nothing
> is published and the catalog is untouched.

## 1. Materials

- `docs/review-packets/INDEX.md` — packet index (16 book packets, 309 items).
- Class 9 Maths (19 items) and Class 10 Maths (22) are first priority and are
  available as printable Markdown (`mat-class-09.md`, `mat-class-10.md`) plus
  JSON. Every other Maths/English book has a JSON packet.
- Each packet item contains: the original question, all options, the stored
  correct answer, the explanation draft, the independent
  calculation/reasoning, evidence (formula / passage quotation / rule, plus
  the source filename), the AI editorial status, and **blank** expert-decision
  fields.
- `docs/phase8-expert-review-backlog.json` — the remaining 1,691 questions
  with per-item review reason, required expertise and flags. These have no
  draft; an expert must author or verify explanations for them.

## 2. Roles

| Role | Can review? | Notes |
| --- | --- | --- |
| SUBJECT_EXPERT (teacher) | Yes | Primary reviewer for their subject/class |
| OWNER | Yes | Also resolves conflicting decisions |
| STAFF / STUDENT / anonymous | **No** | Enforced server-side (below) |

## 3. Decisions (exactly one per review record)

- `ACCEPT` — draft is correct and class-appropriate. **Requires evidence
  notes** describing what was checked. Approval without evidence is rejected
  by validation.
- `REQUEST_CORRECTION` — draft is close but needs changes. Requires comments.
- `REJECT` — draft is wrong/misleading. Requires comments.
- `PROVIDE_CORRECTED_EXPLANATION` — reviewer supplies the corrected text.
  The item then sits in `CORRECTED_PENDING_REVIEW` and **must be reviewed
  again** (a later `ACCEPT`) before it can be approved.

## 4. Audit-trail rules (enforced in `lib/portal/expert-review.ts`)

1. Every record carries reviewer identity (account id + name), role, and an
   ISO timestamp. Anonymous or identity-less records are invalid.
2. The ledger is **append-only**: records are never edited or deleted,
   history is never overwritten, and conflicting decisions by different
   teachers are both preserved.
3. If teachers disagree, the item becomes
   `CONFLICT_REQUIRES_OWNER_RESOLUTION`; an Owner record resolves it —
   the conflicting records remain visible.
4. AI/editorial review is recorded in a separate field
   (`editorialStatus`, e.g. `EDITORIAL_REVIEW_PASS`) and can **never** be
   converted into `EXPERT_APPROVED` by automation. The only path to
   `EXPERT_APPROVED` is a valid human `ACCEPT` record.
5. Reviewing a corrected explanation creates a new record; the correction
   itself is not an approval.

## 5. Security model

- Phase 8 creates **no HTTP endpoint at all** — public or private. Review
  data moves as packet files under version control until the Owner approves
  an authenticated tool.
- The enforcement library (`lib/portal/expert-review.ts`) is server-side
  code. Any future endpoint **must** authenticate the staff session and call
  `requireExpertReviewer(session)` before appending a record, and must run
  `validateReviewRecord` on every submission.
- Permissions are therefore enforced on the server, never in the browser;
  students and general staff receive `EXPERT_REVIEW_FORBIDDEN`.
- No secrets are involved; no database migration is created or applied in
  this phase; existing RLS and authorization are unchanged. A future storage
  design (append-only review table with RLS) needs separate Owner approval.

## 6. How a review round runs (when teachers are engaged)

1. Owner assigns a packet (start: `mat-class-09`, then `mat-class-10`).
2. Teacher checks each draft against their own solution/knowledge and fills
   one decision + identity + date (+ evidence/correction as required).
3. Records are validated and appended to the ledger; statuses derive from
   the ledger only.
4. Corrections loop back for re-review; conflicts go to the Owner.
5. Only items reaching `EXPERT_APPROVED` through this trail may be proposed
   — in a separate, Owner-approved phase — for catalog publication. This
   workflow by itself publishes nothing.

## 7. Current state (honest)

- Review-ready items: **309** (in packets).
- Awaiting expert authoring (backlog): **1,691**.
- Human reviews completed: **0**. No draft is expert-approved.
