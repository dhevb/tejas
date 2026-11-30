/**
 * Owner-approved Dec 1 content QA — aggregate evidence only.
 * Exit 0 only when inventory + structural checks pass.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";

const catalog = JSON.parse(readFileSync("content/portal/catalog.json", "utf8"));
const sourcesRoot = path.resolve("content/portal/sources");

function contentChecked(test) {
  return (
    test.questionCount > 0 &&
    test.answerKeyAvailable &&
    test.explanationAvailable &&
    Array.isArray(test.questions) &&
    test.questions.length === test.questionCount &&
    test.questions.every(
      (q) => q.answerKeyAvailable && q.explanationAvailable && Array.isArray(q.options) && q.options.length === 4,
    )
  );
}

function answerKeyOnlyChecked(test) {
  // Scoring needs four options + answer key; explanations optional for startability in some builds.
  return (
    test.questionCount > 0 &&
    test.answerKeyAvailable &&
    Array.isArray(test.questions) &&
    test.questions.length === test.questionCount &&
    test.questions.every(
      (q) =>
        q.answerKeyAvailable &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        ["A", "B", "C", "D"].includes(String(q.correct)) &&
        q.options.some((o) => o.key === q.correct),
    )
  );
}

const byStream = { english: [], mathematics: [], technology: [] };
for (const book of catalog.books) {
  const key =
    book.streamId === "english" ? "english" : book.streamId === "mathematics" ? "mathematics" : book.streamId === "technology" ? "technology" : null;
  if (!key) throw new Error(`unknown stream ${book.id} ${book.streamId}`);
  byStream[key].push(book);
}

const checks = [];
function check(id, pass, detail) {
  checks.push({ id, pass: Boolean(pass), detail });
}

check("inventory.books", catalog.books.length === 18, `books=${catalog.books.length}`);
check("inventory.tests", catalog.tests.length === 90, `tests=${catalog.tests.length}`);
check("inventory.english", byStream.english.length === 8 && byStream.english.every((b) => b.includedMockTests === 5), {
  books: byStream.english.length,
  mocks: catalog.tests.filter((t) => byStream.english.some((b) => b.id === t.bookId)).length,
});
check("inventory.mathematics", byStream.mathematics.length === 8, {
  books: byStream.mathematics.length,
  mocks: catalog.tests.filter((t) => byStream.mathematics.some((b) => b.id === t.bookId)).length,
});
check("inventory.technology", byStream.technology.length === 2, {
  books: byStream.technology.length,
  mocks: catalog.tests.filter((t) => byStream.technology.some((b) => b.id === t.bookId)).length,
});

const expectedMocks = { english: 40, mathematics: 40, technology: 10 };
for (const [stream, books] of Object.entries(byStream)) {
  const mocks = catalog.tests.filter((t) => books.some((b) => b.id === t.bookId));
  check(`inventory.${stream}.mocks`, mocks.length === expectedMocks[stream], mocks.length);
}

// Unique ids
const bookIds = catalog.books.map((b) => b.id);
const testIds = catalog.tests.map((t) => t.id);
check("unique.bookIds", new Set(bookIds).size === bookIds.length, bookIds.length);
check("unique.testIds", new Set(testIds).size === testIds.length, testIds.length);

// Source files + sha
const missingSources = [];
const shaMismatch = [];
for (const book of catalog.books) {
  const file = path.join(sourcesRoot, book.sourceFilename);
  if (!existsSync(file)) missingSources.push(book.id + ":" + book.sourceFilename);
  else {
    const buf = readFileSync(file);
    const sha = createHash("sha256").update(buf).digest("hex");
    if (book.sourceSha256 && book.sourceSha256 !== sha) shaMismatch.push({ id: book.id, expected: book.sourceSha256, actual: sha });
  }
}
for (const test of catalog.tests) {
  const file = path.join(sourcesRoot, test.sourceFilename);
  if (!existsSync(file)) missingSources.push(test.id + ":" + test.sourceFilename);
}
check("sources.ebookPdfPresent", missingSources.filter((x) => x.includes("-ebook.pdf") || x.includes("ft-book")).length === 0 || missingSources.length === 0, {
  missingCount: missingSources.length,
  missingSample: missingSources.slice(0, 10),
});
check("sources.bookShaMatchWhenPresent", shaMismatch.length === 0, shaMismatch.slice(0, 5));

// Mapping: each book has exactly 5 tests; each test maps to a known book
const mappingIssues = [];
for (const book of catalog.books) {
  const tests = catalog.tests.filter((t) => t.bookId === book.id);
  if (tests.length !== book.includedMockTests) mappingIssues.push({ bookId: book.id, expected: book.includedMockTests, actual: tests.length });
  for (const t of tests) {
    if (t.streamId !== book.streamId) mappingIssues.push({ testId: t.id, streamMismatch: [t.streamId, book.streamId] });
  }
}
const orphanTests = catalog.tests.filter((t) => !catalog.books.some((b) => b.id === t.bookId));
check("mapping.bookToFiveMocks", mappingIssues.length === 0, mappingIssues.slice(0, 10));
check("mapping.noOrphanTests", orphanTests.length === 0, orphanTests.map((t) => t.id).slice(0, 10));

// Class eligibility present
const classIssues = [];
for (const book of catalog.books) {
  if (!Array.isArray(book.assignedClasses) || book.assignedClasses.length === 0) classIssues.push(book.id);
}
check("eligibility.assignedClasses", classIssues.length === 0, classIssues);

// Answer-key / scoring readiness
const answerKeyFail = [];
const explanationFail = [];
for (const t of catalog.tests) {
  if (!answerKeyOnlyChecked(t)) answerKeyFail.push(t.id);
  if (!contentChecked(t)) explanationFail.push(t.id);
}
check("qa.answerKeyFourOptionsCorrect", answerKeyFail.length === 0, { failCount: answerKeyFail.length, sample: answerKeyFail.slice(0, 20) });
check("qa.explanationsPresentForContentChecked", explanationFail.length === 0, {
  failCount: explanationFail.length,
  sample: explanationFail.slice(0, 20),
  note: "main contentChecked() requires explanations; failures block canStart when published",
});

// Zero denominator after Class4 fix expectation
const zeroDenom = [];
for (const t of catalog.tests) {
  for (const q of t.questions || []) {
    for (const o of q.options || []) {
      if (String(o.text).includes("/0")) zeroDenom.push(`${t.id}:${q.number}:${o.key}:${o.text}`);
    }
  }
}
check("qa.noZeroDenominatorOptions", zeroDenom.length === 0, zeroDenom);

// Class 4 specific
const q14 = catalog.tests.find((t) => t.id === "mat-c04-mt04")?.questions?.find((q) => q.number === 14);
check("class4.prompt", q14?.prompt === "What is 9/11 − 4/11?", q14?.prompt);
check("class4.correctC", q14?.correct === "C", q14?.correct);
check("class4.optionD", q14?.options?.find((o) => o.key === "D")?.text === "4/11", q14?.options?.find((o) => o.key === "D")?.text);
check("class4.optionC", q14?.options?.find((o) => o.key === "C")?.text === "5/11", q14?.options?.find((o) => o.key === "C")?.text);

const pdfSizes = catalog.books.map((b) => {
  const file = path.join(sourcesRoot, b.sourceFilename);
  return { id: b.id, exists: existsSync(file), bytes: existsSync(file) ? statSync(file).size : 0 };
});
check(
  "sources.pdfNonEmpty",
  pdfSizes.every((p) => p.exists && p.bytes > 1000),
  pdfSizes.filter((p) => !p.exists || p.bytes <= 1000),
);

const failed = checks.filter((c) => !c.pass);
const report = {
  generatedAt: new Date().toISOString(),
  summary: { totalChecks: checks.length, passed: checks.length - failed.length, failed: failed.length },
  publicationGate: failed.length === 0 ? "PASS" : "FAIL",
  checks,
  compression: {
    claimedComplete: false,
    note: "Compression not verified end-to-end in this QA run.",
  },
};

writeFileSync("docs/_owner-dec1-content-qa.json", JSON.stringify(report, null, 2));
console.log(JSON.stringify({ publicationGate: report.publicationGate, summary: report.summary, failed: failed.map((f) => f.id) }, null, 2));
process.exitCode = failed.length === 0 ? 0 : 1;
