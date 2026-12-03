import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path: string) => readFileSync(path, "utf8");
const PLACEHOLDER = "See the official answer key booklet.";

type CatalogQuestion = { explanation?: string; explanationAvailable?: boolean };
type CatalogTest = {
  id: string;
  explanationAvailable?: boolean;
  sourceFilename?: string;
  sourceSha256?: string;
  questions: CatalogQuestion[];
};
type Catalog = { books: unknown[]; tests: CatalogTest[] };

const catalog = JSON.parse(read("content/portal/catalog.json")) as Catalog;

test("M: published catalog shape is preserved (18 books, 90 tests, 25 questions each)", () => {
  assert.equal(catalog.books.length, 18);
  assert.equal(catalog.tests.length, 90);
  for (const t of catalog.tests) {
    assert.equal(t.questions.length, 25, t.id);
  }
});

test("M2: placeholder explanations are never marked available; Future Tech keeps real ones", () => {
  let placeholderCount = 0;
  for (const t of catalog.tests) {
    for (const q of t.questions) {
      if ((q.explanation ?? "").trim() === PLACEHOLDER) {
        placeholderCount += 1;
        assert.equal(q.explanationAvailable, false, `${t.id} placeholder question flagged available`);
      }
    }
    const anyAvailable = t.questions.some((q) => q.explanationAvailable);
    assert.equal(t.explanationAvailable, anyAvailable, `${t.id} test-level flag mismatch`);
  }
  assert.equal(placeholderCount, 2000);
  const ft = catalog.tests.filter((t) => t.id.startsWith("ft-"));
  assert.equal(ft.length, 10);
  for (const t of ft) assert.equal(t.explanationAvailable, true, t.id);
});

test("M3: Future Tech source filename and SHA-256 match the real source documents", () => {
  const expected: Record<string, string> = {
    "ft-b1": "TEJAS Future Tech \u2013 Book 1 Mock Tests (MT01\u2013MT05).docx",
    "ft-b2": "TEJAS Future Tech \u2013 Book 2 Mock Tests (MT01\u2013MT05).docx",
  };
  for (const [prefix, name] of Object.entries(expected)) {
    const digest = createHash("sha256")
      .update(readFileSync(`content/portal/sources/${name}`))
      .digest("hex");
    const rows = catalog.tests.filter((t) => t.id.startsWith(prefix));
    assert.equal(rows.length, 5, prefix);
    for (const t of rows) {
      assert.equal(t.sourceFilename, name, t.id);
      assert.equal(t.sourceSha256, digest, t.id);
    }
  }
});

test("L1/L2: portal guidance uses verified payment wording", () => {
  const learn = read("app/learn/page.tsx");
  assert.match(learn, /enter the UTR and upload the payment screenshot/);
  assert.match(learn, /One account works on one device at a time/);
  assert.match(learn, /Mock tests: 30 minutes, one attempt/);
  const dashboard = read("app/learn/dashboard/page.tsx");
  assert.match(dashboard, /pay ₹49 for each subject separately/);
  // Dependency: PR #108 owns the dashboard OCR-copy correction. On the
  // integrated tree its corrected wording must be present instead.
  assert.match(dashboard, /Reading opens after a staff member verifies your payment\./);
});

test("L4: dashboard shows readable test names and status reasons", () => {
  const dashboard = read("app/learn/dashboard/page.tsx");
  assert.match(dashboard, /testTitleById/);
  assert.match(dashboard, /Time ran out — ask support for a retake/);
  assert.match(dashboard, /Completed/);
  assert.equal(dashboard.includes("{attempt.testId}: {attempt.status}"), false);
});

test("L5: test runner has countdown, saved answers, auto-submit and unanswered confirm", () => {
  const runner = read("app/learn/tests/[testId]/test-runner.tsx");
  assert.match(runner, /Time left:/);
  assert.match(runner, /tejas-attempt-/);
  assert.match(runner, /localStorage/);
  assert.match(runner, /submits itself when the time runs out/);
  assert.match(runner, /unanswered\. Unanswered questions get no marks/);
  assert.match(runner, /Don&apos;t close this page/);
  assert.equal(runner.includes("value={option.key} required"), false);
  assert.match(runner, /checked=\{answers\[String\(question\.number\)\] === option\.key\}/);
});

test("L7: result page never shows the placeholder as an explanation", () => {
  const page = read("app/learn/attempts/[attemptId]/page.tsx");
  assert.match(page, /Correct answer: \{question\.correct\}/);
  assert.match(page, /explanation\.explanation\.trim\(\) !== "See the official answer key booklet\."/);
});

test("L8: login page guidance, noindex and show-password toggle", () => {
  const page = read("app/learn/login/page.tsx");
  assert.match(page, /Sign in with the email and password used when the student account was created\./);
  assert.match(page, /Do not create a second account\./);
  assert.match(page, /robots: \{ index: false, follow: true \}/);
  assert.match(page, /One account works on one device at a time/);
  const form = read("app/learn/login/login-form.tsx");
  assert.match(form, /aria-pressed=\{showPassword\}/);
  assert.match(form, /type=\{showPassword \? "text" : "password"\}/);
});
