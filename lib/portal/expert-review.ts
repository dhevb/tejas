/**
 * Subject-expert (teacher) review workflow — Phase 8.
 *
 * This module is the single enforcement point for human expert review of
 * explanation drafts. It is deliberately server-side library code: Phase 8
 * creates NO public (or any) HTTP endpoint. Any future route handler must call
 * `requireExpertReviewer` with the authenticated staff session before it may
 * append a review record, and must never bypass `validateReviewRecord`.
 *
 * Invariants enforced here:
 *  - Only an identified human reviewer (SUBJECT_EXPERT or OWNER) can review.
 *  - Approval without review evidence is impossible: ACCEPT requires
 *    evidence notes; corrections/rejections require a recorded reason.
 *  - The audit trail is append-only: records are never edited or deleted,
 *    and history is never overwritten.
 *  - Conflicting decisions by different reviewers are preserved and surface
 *    as CONFLICT_REQUIRES_OWNER_RESOLUTION — never silently resolved.
 *  - A corrected explanation must be reviewed again before approval.
 *  - AI/editorial machine review can NEVER produce EXPERT_APPROVED: the only
 *    path to that status is a valid human ACCEPT record in the ledger.
 */

export const REVIEW_DECISIONS = [
  "ACCEPT",
  "REQUEST_CORRECTION",
  "REJECT",
  "PROVIDE_CORRECTED_EXPLANATION",
] as const;
export type ReviewDecision = (typeof REVIEW_DECISIONS)[number];

export const REVIEWER_ROLES = ["SUBJECT_EXPERT", "OWNER"] as const;
export type ReviewerRole = (typeof REVIEWER_ROLES)[number];

export type ReviewRecord = {
  /** Stable item identity, e.g. "mat-c09-mt01-1" (testId-questionNumber). */
  packetItemId: string;
  decision: ReviewDecision;
  /** Authenticated reviewer identity (staff account id). Never free-text only. */
  reviewerId: string;
  reviewerName: string;
  reviewerRole: ReviewerRole;
  /** ISO-8601 timestamp of the decision. */
  reviewedAt: string;
  /** What the reviewer checked (required for ACCEPT). */
  evidenceNotes: string;
  /** Reasoning (required for REQUEST_CORRECTION and REJECT). */
  comments: string;
  /** Required for PROVIDE_CORRECTED_EXPLANATION. */
  correctedExplanation?: string;
};

export type ItemReviewStatus =
  | "AWAITING_EXPERT_REVIEW"
  | "EXPERT_APPROVED"
  | "CORRECTION_REQUESTED"
  | "CORRECTED_PENDING_REVIEW"
  | "REJECTED_BY_EXPERT"
  | "CONFLICT_REQUIRES_OWNER_RESOLUTION";

/** Server-side permission gate: students and general staff may never review. */
export function canReviewExplanations(role: string | null | undefined): boolean {
  return role === "SUBJECT_EXPERT" || role === "OWNER";
}

/**
 * Gate for future route handlers: throws unless the authenticated session
 * belongs to a permitted human reviewer. Keeps the check server-side.
 */
export function requireExpertReviewer(session: {
  reviewerId?: string | null;
  role?: string | null;
} | null | undefined): void {
  if (!session?.reviewerId || !canReviewExplanations(session.role)) {
    throw new Error("EXPERT_REVIEW_FORBIDDEN");
  }
}

const isBlank = (v: string | undefined): boolean => !v || v.trim().length === 0;

/** Validates one human review record. Returns a list of problems (empty = ok). */
export function validateReviewRecord(record: ReviewRecord): string[] {
  const problems: string[] = [];
  if (isBlank(record.packetItemId)) problems.push("packetItemId is required");
  if (!REVIEW_DECISIONS.includes(record.decision)) problems.push("decision is invalid");
  if (isBlank(record.reviewerId)) problems.push("reviewer identity (reviewerId) is required");
  if (isBlank(record.reviewerName)) problems.push("reviewer name is required");
  if (!REVIEWER_ROLES.includes(record.reviewerRole)) {
    problems.push("reviewer role must be SUBJECT_EXPERT or OWNER");
  }
  if (isBlank(record.reviewedAt) || Number.isNaN(Date.parse(record.reviewedAt))) {
    problems.push("reviewedAt must be a valid ISO-8601 timestamp");
  }
  if (record.decision === "ACCEPT" && isBlank(record.evidenceNotes)) {
    problems.push("ACCEPT requires evidence notes — approval without review evidence is not allowed");
  }
  if (
    (record.decision === "REQUEST_CORRECTION" || record.decision === "REJECT") &&
    isBlank(record.comments)
  ) {
    problems.push(`${record.decision} requires comments explaining the reason`);
  }
  if (
    record.decision === "PROVIDE_CORRECTED_EXPLANATION" &&
    isBlank(record.correctedExplanation)
  ) {
    problems.push("PROVIDE_CORRECTED_EXPLANATION requires the corrected explanation text");
  }
  return problems;
}

/**
 * Appends a validated record to the ledger. Append-only: the input array is
 * never mutated and existing records are returned unchanged.
 */
export function appendReviewRecord(
  ledger: readonly ReviewRecord[],
  record: ReviewRecord,
): ReviewRecord[] {
  const problems = validateReviewRecord(record);
  if (problems.length > 0) {
    throw new Error(`INVALID_REVIEW_RECORD: ${problems.join("; ")}`);
  }
  return [...ledger, record];
}

/**
 * Derives an item's review status from its full human-review history.
 * Machine/editorial statuses are not inputs here and can never approve.
 */
export function itemReviewStatus(
  ledger: readonly ReviewRecord[],
  packetItemId: string,
): ItemReviewStatus {
  const records = ledger
    .filter((r) => r.packetItemId === packetItemId)
    .slice()
    .sort((a, b) => Date.parse(a.reviewedAt) - Date.parse(b.reviewedAt));
  if (records.length === 0) return "AWAITING_EXPERT_REVIEW";

  // Latest decision per reviewer: if two humans currently disagree, the item
  // is in conflict and only the Owner can move it forward with a new record.
  const latestByReviewer = new Map<string, ReviewRecord>();
  for (const r of records) latestByReviewer.set(r.reviewerId, r);
  const currentDecisions = new Set(
    [...latestByReviewer.values()].map((r) => r.decision),
  );
  if (latestByReviewer.size > 1 && currentDecisions.size > 1) {
    // A later PROVIDE_CORRECTED_EXPLANATION restarts review, and a later
    // OWNER record resolves the conflict; any other disagreement about the
    // same draft version stays an explicit, preserved conflict.
    const last = records[records.length - 1];
    if (last.decision !== "PROVIDE_CORRECTED_EXPLANATION" && last.reviewerRole !== "OWNER") {
      return "CONFLICT_REQUIRES_OWNER_RESOLUTION";
    }
  }

  const last = records[records.length - 1];
  switch (last.decision) {
    case "ACCEPT":
      // Approval after a correction is valid only when the ACCEPT is newer
      // than the correction (chronological order already guarantees this).
      return "EXPERT_APPROVED";
    case "REQUEST_CORRECTION":
      return "CORRECTION_REQUESTED";
    case "PROVIDE_CORRECTED_EXPLANATION":
      return "CORRECTED_PENDING_REVIEW";
    case "REJECT":
      return "REJECTED_BY_EXPERT";
  }
}

/**
 * Editorial (AI) review is tracked separately and can never be promoted to a
 * human approval by automation. This function exists so callers have exactly
 * one obvious, safe mapping: editorial states stay non-approved forever.
 */
export function statusFromEditorialOnly(_editorialStatus: string): ItemReviewStatus {
  return "AWAITING_EXPERT_REVIEW";
}
