import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { loadCatalog } from "@/lib/portal/catalog.server";

/**
 * Phase 5 editorial audit guard: the machine-verified explanation drafts in
 * docs/editorial-explanation-drafts.json must stay DRAFTS — consistent with
 * the catalog's stored keys, and never silently applied to the catalog.
 */
const drafts = JSON.parse(
  readFileSync(path.join(process.cwd(), "docs", "editorial-explanation-drafts.json"), "utf8"),
) as {
  testId: string;
  questionNumber: number;
  correctOption: string;
  correctText: string;
  draftExplanation: string;
  reviewStatus: string;
}[];

const catalog = loadCatalog();
const PLACEHOLDER = /^\s*See the official answer key booklet\.?\s*$/i;

test("every draft matches the catalog's stored key and is still a draft", () => {
  assert.equal(drafts.length, 64);
  for (const draft of drafts) {
    const item = catalog.tests.find((t) => t.id === draft.testId);
    assert.ok(item, `${draft.testId} missing`);
    const question = item.questions.find((q) => q.number === draft.questionNumber);
    assert.ok(question, `${draft.testId} Q${draft.questionNumber} missing`);
    assert.equal(question.correct, draft.correctOption, `${draft.testId} Q${draft.questionNumber} key drift`);
    assert.equal(
      question.options.find((o) => o.key === question.correct)?.text,
      draft.correctText,
      `${draft.testId} Q${draft.questionNumber} correct-text drift`,
    );
    assert.match(draft.reviewStatus, /needs_human_review/);
    assert.ok(draft.draftExplanation.includes(draft.correctText), `${draft.testId} Q${draft.questionNumber} draft does not state the answer`);
    // Not applied: the catalog still carries the placeholder for this question.
    assert.match(question.explanation ?? "", PLACEHOLDER, `${draft.testId} Q${draft.questionNumber} was silently applied`);
  }
});

test("drafts cover only Mathematics questions", () => {
  for (const draft of drafts) {
    const item = catalog.tests.find((t) => t.id === draft.testId);
    assert.equal(item?.subject, "Mathematics");
  }
});
