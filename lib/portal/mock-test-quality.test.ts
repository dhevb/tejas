import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { loadCatalog } from "@/lib/portal/catalog.server";
import { contentChecked, hasReadingComprehension, type PortalTest } from "@/lib/portal/model";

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
    assert.equal(contentChecked(item), true, `${item.id} is not content-checked`);
  }
});

test("a Section C test without its passage is not content-checked", () => {
  const sample = englishWithSectionC()[0];
  assert.equal(contentChecked(sample), true);
  assert.equal(contentChecked({ ...sample, passage: undefined }), false);
  assert.equal(contentChecked({ ...sample, passage: { title: "Title", text: "   " } }), false);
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

/**
 * Source-backed zero-denominator defects that must NOT be silently rewritten.
 * mat-c04-mt04 Q14 D is `5/0` in subject-catalog-fragment.json / source DOCX.
 * Replacing it with an invented distractor (e.g. 4/11) requires owner confirmation.
 */
const SOURCE_ZERO_DENOMINATOR_ALLOWLIST = new Set(["mat-c04-mt04:14:D"]);

test("no option has a zero denominator except documented source defects awaiting owner", () => {
  const hits: string[] = [];
  for (const item of catalog.tests) {
    for (const question of item.questions) {
      for (const option of question.options) {
        if (!/\d\s*\/\s*0+(?![\d.])/.test(option.text)) continue;
        const key = `${item.id}:${question.number}:${option.key}`;
        if (SOURCE_ZERO_DENOMINATOR_ALLOWLIST.has(key)) continue;
        hits.push(`${key} "${option.text}"`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("Maths Class 4 Mock 4 Q14 keeps the source-backed 5/0 distractor until owner chooses a replacement", () => {
  const question = catalog.tests.find((item) => item.id === "mat-c04-mt04")?.questions.find((item) => item.number === 14);
  assert.ok(question);
  assert.equal(question.prompt, "What is 9/11 − 4/11?");
  assert.equal(question.options.find((option) => option.key === "D")?.text, "5/0");
  assert.equal(question.correct, "C");
  assert.equal(question.options.find((option) => option.key === question.correct)?.text, "5/11");
});

test("Maths Class 3 Mock 3 Q12 uses 4/20 instead of 4/0 and keeps the correct answer", () => {
  const question = catalog.tests.find((item) => item.id === "mat-c03-mt03")?.questions.find((item) => item.number === 12);
  assert.ok(question);
  assert.equal(question.prompt, "What is 7/10 − 3/10?");
  assert.equal(question.options.find((option) => option.key === "D")?.text, "4/20");
  assert.equal(question.correct, "C");
  assert.equal(question.options.find((option) => option.key === question.correct)?.text, "4/10");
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

test("every test still opens: answer-key-only tests are content-checked", () => {
  for (const item of catalog.tests) assert.equal(contentChecked(item), true, `${item.id}`);
});

test("review approval is untouched (TODO(owner))", () => {
  for (const item of catalog.tests) {
    assert.notEqual(item.reviewStatus, "approved", `${item.id} reviewStatus was flipped`);
    assert.equal(item.publicationStatus, "awaiting_approval", `${item.id} publicationStatus was flipped`);
  }
});
