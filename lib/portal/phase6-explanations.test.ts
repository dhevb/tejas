import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadCatalog } from "@/lib/portal/catalog.server";

/**
 * Phase 6 guards: drafts in docs/phase6-*.json must (a) match the catalog's
 * stored keys, (b) remain unapplied — the catalog keeps the placeholder and
 * its stored state for every drafted question, and (c) together with the
 * expert queue account for every placeholder exactly once.
 */
type Draft = {
  testId: string; questionNumber: number; correctOption: string; correctText: string;
  draftExplanation: string; reviewStatus: string; subject: string;
};
const read = (name: string) =>
  JSON.parse(readFileSync(path.join(process.cwd(), "docs", name), "utf8")) as Draft[];
const maths = read("phase6-explanation-drafts-maths.json");
const english = read("phase6-explanation-drafts-english.json");
const queue = JSON.parse(
  readFileSync(path.join(process.cwd(), "docs", "phase6-expert-review-queue.json"), "utf8"),
) as { testId: string; questionNumber: number; status: string; subject: string }[];

const catalog = loadCatalog();
const PLACEHOLDER = /^\s*See the official answer key booklet\.?\s*$/i;
const questionOf = (d: { testId: string; questionNumber: number }) => {
  const item = catalog.tests.find((t) => t.id === d.testId);
  return item?.questions.find((q) => q.number === d.questionNumber);
};

test("draft inventory: 110 maths + 157 english, all needs-human-review, none expert-approved", () => {
  assert.equal(maths.length, 110);
  assert.equal(english.length, 157);
  for (const d of [...maths, ...english]) {
    assert.match(d.reviewStatus, /needs_human_review/);
    assert.doesNotMatch(d.reviewStatus, /EXPERT_APPROVED/);
    assert.equal(d.subject, d.testId.startsWith("mat-") ? "Mathematics" : "English");
  }
});

test("every draft matches the stored key and is NOT applied to the catalog", () => {
  for (const d of [...maths, ...english]) {
    const q = questionOf(d);
    assert.ok(q, `${d.testId} Q${d.questionNumber} missing`);
    assert.equal(q.correct, d.correctOption, `${d.testId} Q${d.questionNumber} key drift`);
    assert.equal(q.options.find((o) => o.key === q.correct)?.text, d.correctText);
    assert.match(q.explanation ?? "", PLACEHOLDER, `${d.testId} Q${d.questionNumber} silently applied`);
    assert.ok(d.draftExplanation.includes(d.correctText), `${d.testId} Q${d.questionNumber} draft omits the answer`);
    assert.ok(d.draftExplanation.length > 40, `${d.testId} Q${d.questionNumber} draft too thin`);
  }
});

test("drafts + expert queue + genuine explanations account for all 2,250 questions exactly once", () => {
  const seen = new Set<string>();
  for (const d of [...maths, ...english, ...queue]) {
    const k = `${d.testId}#${d.questionNumber}`;
    assert.ok(!seen.has(k), `duplicate accounting for ${k}`);
    seen.add(k);
  }
  let placeholders = 0;
  let genuine = 0;
  for (const t of catalog.tests) {
    for (const q of t.questions) {
      if (PLACEHOLDER.test(q.explanation ?? "")) placeholders += 1;
      else if ((q.explanation ?? "").trim()) genuine += 1;
    }
  }
  assert.equal(placeholders, 2000);
  assert.equal(genuine, 250);
  assert.equal(seen.size, placeholders, "drafts+queue must cover every placeholder");
  for (const entry of queue) assert.equal(entry.status, "SUBJECT_EXPERT_REVIEW_REQUIRED");
});

test("publication and review state of the catalog are untouched by Phase 6 drafts", () => {
  for (const t of catalog.tests) {
    assert.equal(t.publicationStatus, "published", `${t.id} publication changed`);
    assert.equal(t.reviewStatus, "checked_awaiting_organisational_approval", `${t.id} review state changed`);
  }
});
