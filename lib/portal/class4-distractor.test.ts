import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const catalog = JSON.parse(readFileSync("content/portal/catalog.json", "utf8")) as {
  tests: Array<{
    id: string;
    sourceSha256?: string;
    questions: Array<{
      number: number;
      prompt: string;
      correct: string;
      sourceId?: string;
      options: Array<{ key: string; text: string }>;
    }>;
  }>;
};

test("owner-approved Class 4 Maths Q14 distractor is 4/11 with correct C", () => {
  const testRow = catalog.tests.find((item) => item.id === "mat-c04-mt04");
  assert.ok(testRow);
  const question = testRow.questions.find((item) => item.number === 14);
  assert.ok(question);
  assert.equal(question.sourceId, "TEJAS-MATH-04-MT04-Q014");
  assert.equal(question.prompt, "What is 9/11 − 4/11?");
  assert.equal(question.correct, "C");
  assert.equal(question.options.find((option) => option.key === "C")?.text, "5/11");
  assert.equal(question.options.find((option) => option.key === "D")?.text, "4/11");
  assert.equal(
    question.options.some((option) => option.text.includes("/0")),
    false,
  );
  const expectedSha = "283c56894a7f2abdbd9ded2559250bdb014888756d1ed49376886b4be33672f0";
  assert.equal(testRow.sourceSha256, expectedSha);
  for (const sibling of catalog.tests.filter((item) => item.id.startsWith("mat-c04-"))) {
    assert.equal(sibling.sourceSha256, expectedSha, sibling.id);
  }
});
