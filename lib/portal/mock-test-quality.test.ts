import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { loadCatalog } from "@/lib/portal/catalog.server";
import { contentChecked, hasReadingComprehension, type PortalTest } from "@/lib/portal/model";

/**
 * Phase 4 (D-24) recreation of PR #83's passage work on current main.
 * Differences from the original PR #83 test, deliberately:
 *  - D-23/M2 stays strict: placeholder explanations keep English/Maths tests
 *    out of new publication. PR #83's relaxed "answer-key-only opens" rule is
 *    NOT adopted.
 *  - The two zero-denominator distractors from PR #83's older catalog are
 *    already corrected on current main (verified by recalculation below);
 *    no allowlist and no invented replacements are needed.
 */

const catalog = loadCatalog();
const PLACEHOLDER = /^\s*See the official answer key booklet\.?\s*$/i;
const normalise = (text: string) => text.replace(/\s+/g, " ").trim();

function englishWithSectionC(): PortalTest[] {
  return catalog.tests.filter((item) => item.subject === "English" && hasReadingComprehension(item));
}

test("every English test with Section C has a non-empty reading passage", () => {
  const tests = englishWithSectionC();
  assert.equal(tests.length, 40, "expected Classes 3-10 x 5 English mocks");
  for (const item of tests) {
    assert.ok(item.passage, `${item.id} has no passage`);
    assert.ok(item.passage.title.trim().length > 0, `${item.id} passage title is empty`);
    assert.ok(item.passage.text.trim().length >= 200, `${item.id} passage text is too short`);
    assert.doesNotMatch(item.passage.text, /^\s*2[345]\.\s/, `${item.id} passage swallowed a question`);
    assert.doesNotMatch(item.passage.text, /\(A\)\s/, `${item.id} passage swallowed an option`);
  }
});

test("a content-checked test loses that status when its Section C passage is removed", () => {
  const ft = catalog.tests.find((item) => item.subject === "Future Tech");
  assert.ok(ft);
  assert.equal(contentChecked(ft), true, "Future Tech baseline must be content-checked");
  const withRc: PortalTest = {
    ...ft,
    questions: [...ft.questions, { ...ft.questions[0], section: "Section C" }],
  };
  assert.equal(contentChecked(withRc), false, "Section C without a passage must fail");
  assert.equal(
    contentChecked({ ...withRc, passage: { title: "Title", text: "A real passage." } }),
    true,
    "Section C with a passage must pass",
  );
  assert.equal(
    contentChecked({ ...withRc, passage: { title: "Title", text: "   " } }),
    false,
    "blank passage text must fail",
  );
});

test("passages are only attached to English tests with Section C", () => {
  for (const item of catalog.tests) {
    if (item.passage) {
      assert.equal(item.subject, "English", `${item.id} has an unexpected passage`);
      assert.equal(hasReadingComprehension(item), true, `${item.id} has a passage but no Section C`);
    }
  }
});

test("passage extraction script is idempotent and the catalog is current", () => {
  const script = path.join(process.cwd(), "scripts", "extract-english-rc-passages.mjs");
  const output = execFileSync(process.execPath, [script, "--check"], { encoding: "utf8" });
  assert.match(output, /passages updated: 0/);
});

test("every test has four unique options, a consistent answer key and the declared question count", () => {
  for (const item of catalog.tests) {
    assert.equal(item.questions.length, item.questionCount, `${item.id} question count`);
    for (const question of item.questions) {
      const where = `${item.id} Q${question.number}`;
      assert.equal(question.options.length, 4, `${where} option count`);
      assert.deepEqual(question.options.map((option) => option.key), ["A", "B", "C", "D"], `${where} option keys`);
      assert.ok(question.options.every((option) => normalise(option.text).length > 0), `${where} has an empty option`);
      const texts = question.options.map((option) => normalise(option.text));
      assert.equal(new Set(texts).size, 4, `${where} has duplicate option values`);
      assert.ok(question.correct && "ABCD".includes(question.correct), `${where} has no answer`);
      assert.equal(question.correct, question.correctCompact, `${where} compact key mismatch`);
      assert.equal(question.correct, question.correctExplanationRow, `${where} explanation-row key mismatch`);
      assert.equal(question.answerKeyAvailable, true, `${where} answer key flag`);
    }
  }
});

test("no option anywhere has a zero denominator", () => {
  const hits: string[] = [];
  for (const item of catalog.tests) {
    for (const question of item.questions) {
      for (const option of question.options) {
        if (/\d\s*\/\s*0+(?![\d.])/.test(option.text)) hits.push(`${item.id}:${question.number}:${option.key} "${option.text}"`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("verified fraction answers: 7/10-3/10=4/10 and 9/11-4/11=5/11 (recalculated)", () => {
  const q12 = catalog.tests.find((item) => item.id === "mat-c03-mt03")?.questions.find((item) => item.number === 12);
  assert.ok(q12);
  assert.equal(q12.options.find((option) => option.key === q12.correct)?.text, "4/10");
  const q14 = catalog.tests.find((item) => item.id === "mat-c04-mt04")?.questions.find((item) => item.number === 14);
  assert.ok(q14);
  assert.equal(q14.options.find((option) => option.key === q14.correct)?.text, "5/11");
});

test("placeholder explanations are flagged unavailable for English and Maths; Future Tech keeps explanations", () => {
  let placeholders = 0;
  for (const item of catalog.tests) {
    const placeholderQuestions = item.questions.filter((question) => PLACEHOLDER.test(question.explanation ?? ""));
    if (item.subject === "Future Tech") {
      assert.equal(placeholderQuestions.length, 0, `${item.id} should have real explanations`);
      assert.equal(item.explanationAvailable, true, `${item.id} explanationAvailable`);
      assert.ok(item.questions.every((question) => question.explanationAvailable), `${item.id} question explanations`);
      continue;
    }
    for (const question of placeholderQuestions) {
      placeholders += 1;
      assert.equal(question.explanationAvailable, false, `${item.id} Q${question.number}`);
    }
    if (placeholderQuestions.length > 0) assert.equal(item.explanationAvailable, false, `${item.id} explanationAvailable`);
  }
  assert.equal(placeholders, 2000, "40 English + 40 Maths tests x 25 questions");
});

test("D-23/M2 gate: English and Maths tests are not newly content-checked; Future Tech tests are", () => {
  for (const item of catalog.tests) {
    if (item.subject === "Future Tech") assert.equal(contentChecked(item), true, `${item.id}`);
    else assert.equal(contentChecked(item), false, `${item.id} must stay blocked until real explanations exist`);
  }
});

test("publication and review state are not flipped by the passage work", () => {
  for (const item of catalog.tests) {
    assert.equal(item.publicationStatus, "published", `${item.id} publicationStatus changed`);
    assert.equal(item.reviewStatus, "checked_awaiting_organisational_approval", `${item.id} reviewStatus changed`);
  }
});
