import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(readFileSync("content/portal/catalog.json", "utf8")) as {
  tests: Array<{
    id: string;
    sourceSha256?: string;
    sourceFilename?: string;
    questions: Array<{
      number: number;
      prompt: string;
      correct: string;
      sourceId?: string;
      options: Array<{ key: string; text: string }>;
    }>;
  }>;
};

const EXPECTED_SHA = "3b32ebd8adcde18ada1889dd547c70cb5f45f331d415d8ba9c63968bfb4a9dde";

test("owner-approved Class 3 Maths Q12 distractor is 3/10 with correct C", () => {
  const testRow = catalog.tests.find((item) => item.id === "mat-c03-mt03");
  assert.ok(testRow);
  const question = testRow.questions.find((item) => item.number === 12);
  assert.ok(question);
  assert.equal(question.sourceId, "TEJAS-MATH-03-MT03-Q012");
  assert.equal(question.prompt, "What is 7/10 − 3/10?");
  assert.equal(question.correct, "C");
  assert.equal(question.options.find((option) => option.key === "A")?.text, "10/10");
  assert.equal(question.options.find((option) => option.key === "B")?.text, "3/7");
  assert.equal(question.options.find((option) => option.key === "C")?.text, "4/10");
  assert.equal(question.options.find((option) => option.key === "D")?.text, "3/10");
  assert.equal(
    question.options.some((option) => option.text.includes("/0")),
    false,
  );
  assert.equal(testRow.sourceSha256, EXPECTED_SHA);
  for (const sibling of catalog.tests.filter((item) => item.id.startsWith("mat-c03-"))) {
    assert.equal(sibling.sourceSha256, EXPECTED_SHA, sibling.id);
  }
});

test("Class 3 Q12 neighbors remain unchanged after distractor fix", () => {
  const testRow = catalog.tests.find((item) => item.id === "mat-c03-mt03");
  assert.ok(testRow);
  const q11 = testRow.questions.find((item) => item.number === 11);
  const q13 = testRow.questions.find((item) => item.number === 13);
  assert.ok(q11);
  assert.ok(q13);
  assert.equal(q11.sourceId, "TEJAS-MATH-03-MT03-Q011");
  assert.equal(q11.correct, "A");
  assert.equal(q11.options.map((o) => `${o.key}:${o.text}`).join("|"), "A:3/8|B:3/5|C:5/8|D:8/3");
  assert.equal(q13.sourceId, "TEJAS-MATH-03-MT03-Q013");
  assert.equal(q13.correct, "A");
  assert.equal(
    q13.options.find((option) => option.key === "A")?.text,
    "1/3, because the whole is cut into fewer, bigger parts",
  );
});

test("Class 3 mocks DOCX SHA matches catalog after Q12 patch", () => {
  const buf = readFileSync("content/portal/sources/math-class-03-mocks.docx");
  const sha = createHash("sha256").update(buf).digest("hex");
  assert.equal(sha, EXPECTED_SHA);
  assert.equal(buf.includes(Buffer.from("4/0")), false);
});
