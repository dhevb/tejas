import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  appendReviewRecord,
  canReviewExplanations,
  itemReviewStatus,
  requireExpertReviewer,
  statusFromEditorialOnly,
  validateReviewRecord,
  type ReviewRecord,
} from "./expert-review";

/**
 * Phase 8 guards: review packets cover every draft exactly once with blank
 * expert decisions; the backlog accounts for the remaining queue; the human
 * review workflow enforces identity, evidence, append-only history and can
 * never auto-approve from machine/editorial review.
 */
const root = process.cwd();
const load = <T>(name: string): T => JSON.parse(readFileSync(join(root, "docs", name), "utf-8"));
const packetDir = join(root, "docs", "review-packets");
const packetFiles = readdirSync(packetDir).filter((f) => f.endsWith(".json"));
type PacketItem = {
  packetItemId: string;
  storedCorrectOption: string;
  expertReview: { decision: unknown; reviewerName: string; reviewedAt: string };
  editorialStatus: string;
};
const allItems: PacketItem[] = packetFiles.flatMap(
  (f) => (load<{ items: PacketItem[] }>(`review-packets/${f}`)).items,
);
const backlog = load<Array<{ status: string; requiredExpertise: string }>>(
  "phase8-expert-review-backlog.json",
);

const base: ReviewRecord = {
  packetItemId: "mat-c09-mt01-1",
  decision: "ACCEPT",
  reviewerId: "teacher-001",
  reviewerName: "A. Teacher",
  reviewerRole: "SUBJECT_EXPERT",
  reviewedAt: "2026-12-05T10:00:00.000Z",
  evidenceNotes: "Recomputed the distance: sqrt(36+64)=10. Draft correct.",
  comments: "",
};

test("packets cover all 309 drafts exactly once, decisions blank, none pre-approved", () => {
  assert.equal(packetFiles.length, 16);
  assert.equal(allItems.length, 309);
  const ids = new Set(allItems.map((i) => i.packetItemId));
  assert.equal(ids.size, 309);
  for (const item of allItems) {
    assert.equal(item.expertReview.decision, null);
    assert.equal(item.expertReview.reviewerName, "");
    assert.equal(item.expertReview.reviewedAt, "");
    assert.notEqual(item.editorialStatus, "EXPERT_APPROVED");
  }
});

test("Class 9/10 maths packets exist and lead the packet set", () => {
  const c9 = load<{ items: unknown[] }>("review-packets/mat-class-09.json");
  const c10 = load<{ items: unknown[] }>("review-packets/mat-class-10.json");
  assert.equal(c9.items.length, 19);
  assert.equal(c10.items.length, 22);
});

test("backlog holds the remaining 1,691 with expertise and no draft status", () => {
  assert.equal(backlog.length, 1691);
  for (const e of backlog) {
    assert.equal(e.status, "SUBJECT_EXPERT_REVIEW_REQUIRED");
    assert.ok(e.requiredExpertise.length > 10);
  }
  assert.equal(250 + 309 + backlog.length, 2250);
});

test("only subject experts / owner may review; students and staff cannot", () => {
  assert.equal(canReviewExplanations("SUBJECT_EXPERT"), true);
  assert.equal(canReviewExplanations("OWNER"), true);
  assert.equal(canReviewExplanations("STUDENT"), false);
  assert.equal(canReviewExplanations("STAFF"), false);
  assert.equal(canReviewExplanations(null), false);
  assert.throws(() => requireExpertReviewer({ reviewerId: "s1", role: "STUDENT" }), /FORBIDDEN/);
  assert.throws(() => requireExpertReviewer(null), /FORBIDDEN/);
  requireExpertReviewer({ reviewerId: "t1", role: "SUBJECT_EXPERT" });
});

test("approval without identity or evidence is impossible", () => {
  assert.equal(validateReviewRecord(base).length, 0);
  assert.ok(validateReviewRecord({ ...base, reviewerId: "" }).length > 0);
  assert.ok(validateReviewRecord({ ...base, evidenceNotes: " " }).length > 0);
  assert.ok(validateReviewRecord({ ...base, reviewedAt: "not-a-date" }).length > 0);
  assert.ok(
    validateReviewRecord({ ...base, decision: "REJECT", comments: "" }).length > 0,
  );
  assert.ok(
    validateReviewRecord({
      ...base,
      decision: "PROVIDE_CORRECTED_EXPLANATION",
      correctedExplanation: "",
    }).length > 0,
  );
  assert.throws(() => appendReviewRecord([], { ...base, evidenceNotes: "" }), /INVALID_REVIEW_RECORD/);
});

test("ledger is append-only and correction requires a fresh review before approval", () => {
  const empty: ReviewRecord[] = [];
  const correction: ReviewRecord = {
    ...base,
    decision: "PROVIDE_CORRECTED_EXPLANATION",
    correctedExplanation: "Distance = sqrt((8-2)^2+(11-3)^2) = 10 units.",
    evidenceNotes: "",
    reviewedAt: "2026-12-05T11:00:00.000Z",
  };
  const step1 = appendReviewRecord(empty, correction);
  assert.equal(empty.length, 0, "input ledger must not be mutated");
  assert.equal(itemReviewStatus(step1, base.packetItemId), "CORRECTED_PENDING_REVIEW");

  const accept: ReviewRecord = { ...base, reviewedAt: "2026-12-06T09:00:00.000Z" };
  const step2 = appendReviewRecord(step1, accept);
  assert.equal(step2.length, 2);
  assert.equal(step2[0].decision, "PROVIDE_CORRECTED_EXPLANATION", "history preserved");
  assert.equal(itemReviewStatus(step2, base.packetItemId), "EXPERT_APPROVED");
});

test("conflicting human decisions surface as conflict and are both preserved", () => {
  const reject: ReviewRecord = {
    ...base,
    decision: "REJECT",
    reviewerId: "teacher-002",
    reviewerName: "B. Teacher",
    comments: "Method too advanced for Class 9.",
    evidenceNotes: "",
    reviewedAt: "2026-12-05T12:00:00.000Z",
  };
  const ledger = appendReviewRecord(appendReviewRecord([], base), reject);
  assert.equal(ledger.length, 2);
  assert.equal(
    itemReviewStatus(ledger, base.packetItemId),
    "CONFLICT_REQUIRES_OWNER_RESOLUTION",
  );
});

test("an Owner record resolves a conflict without erasing it", () => {
  const reject: ReviewRecord = {
    ...base, decision: "REJECT", reviewerId: "teacher-002", reviewerName: "B. Teacher",
    comments: "Method too advanced for Class 9.", evidenceNotes: "",
    reviewedAt: "2026-12-05T12:00:00.000Z",
  };
  const owner: ReviewRecord = {
    ...base, reviewerId: "owner-1", reviewerName: "Owner", reviewerRole: "OWNER",
    reviewedAt: "2026-12-07T09:00:00.000Z",
  };
  const ledger = appendReviewRecord(
    appendReviewRecord(appendReviewRecord([], base), reject), owner,
  );
  assert.equal(ledger.length, 3, "all decisions remain in the audit trail");
  assert.equal(itemReviewStatus(ledger, base.packetItemId), "EXPERT_APPROVED");
});

test("machine/editorial review can never become EXPERT_APPROVED", () => {
  assert.equal(statusFromEditorialOnly("EDITORIAL_REVIEW_PASS"), "AWAITING_EXPERT_REVIEW");
  assert.equal(itemReviewStatus([], "anything"), "AWAITING_EXPERT_REVIEW");
});
