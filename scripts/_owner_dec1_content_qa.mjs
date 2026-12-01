/**
 * Content QA gate for 18 books / 90 mocks (aggregate evidence).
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
    book.streamId === "english"
      ? "english"
      : book.streamId === "mathematics"
        ? "mathematics"
        : book.streamId === "technology"
          ? "technology"
          : null;
  if (!key) throw new Error(`unknown stream ${book.id} ${book.streamId}`);
  byStream[key].push(book);
}

const checks = [];
function check(id, pass, detail) {
  checks.push({ id, pass: Boolean(pass), detail });
}

check("inventory.books", catalog.books.length === 18, `books=${catalog.books.length}`);
check("inventory.tests", catalog.tests.length === 90, `tests=${catalog.tests.length}`);
check("inventory.english", byStream.english.length === 8, byStream.english.length);
check("inventory.mathematics", byStream.mathematics.length === 8, byStream.mathematics.length);
check("inventory.technology", byStream.technology.length === 2, byStream.technology.length);

const expectedMocks = { english: 40, mathematics: 40, technology: 10 };
for (const [stream, books] of Object.entries(byStream)) {
  const mocks = catalog.tests.filter((t) => books.some((b) => b.id === t.bookId));
  check(`inventory.${stream}.mocks`, mocks.length === expectedMocks[stream], mocks.length);
}

const bookIds = catalog.books.map((b) => b.id);
const testIds = catalog.tests.map((t) => t.id);
check("unique.bookIds", new Set(bookIds).size === bookIds.length, bookIds.length);
check("unique.testIds", new Set(testIds).size === testIds.length, testIds.length);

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
check("sources.present", missingSources.length === 0, { missingCount: missingSources.length, sample: missingSources.slice(0, 10) });
check("sources.bookShaMatchWhenPresent", shaMismatch.length === 0, shaMismatch.slice(0, 5));

const mappingIssues = [];
for (const book of catalog.books) {
  const tests = catalog.tests.filter((t) => t.bookId === book.id);
  if (tests.length !== book.includedMockTests) mappingIssues.push({ bookId: book.id, expected: book.includedMockTests, actual: tests.length });
}
const orphanTests = catalog.tests.filter((t) => !catalog.books.some((b) => b.id === t.bookId));
check("mapping.bookToMocks", mappingIssues.length === 0, mappingIssues.slice(0, 10));
check("mapping.noOrphanTests", orphanTests.length === 0, orphanTests.map((t) => t.id).slice(0, 10));

const classIssues = [];
for (const book of catalog.books) {
  if (!Array.isArray(book.assignedClasses) || book.assignedClasses.length === 0) classIssues.push(book.id);
}
check("eligibility.assignedClasses", classIssues.length === 0, classIssues);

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
});

const zeroDenom = [];
for (const t of catalog.tests) {
  for (const q of t.questions || []) {
    for (const o of q.options || []) {
      if (String(o.text).includes("/0")) zeroDenom.push(`${t.id}:${q.number}:${o.key}:${o.text}`);
    }
  }
}
check("qa.noZeroDenominatorOptions", zeroDenom.length === 0, zeroDenom);

const q12 = catalog.tests.find((t) => t.id === "mat-c03-mt03")?.questions?.find((q) => q.number === 12);
check("class3.prompt", q12?.prompt === "What is 7/10 − 3/10?", q12?.prompt);
check("class3.correctC", q12?.correct === "C", q12?.correct);
check("class3.optionD", q12?.options?.find((o) => o.key === "D")?.text === "3/10", q12?.options?.find((o) => o.key === "D")?.text);
check("class3.optionC", q12?.options?.find((o) => o.key === "C")?.text === "4/10", q12?.options?.find((o) => o.key === "C")?.text);

const q14 = catalog.tests.find((t) => t.id === "mat-c04-mt04")?.questions?.find((q) => q.number === 14);
check("class4.prompt", q14?.prompt === "What is 9/11 − 4/11?", q14?.prompt);
check("class4.correctC", q14?.correct === "C", q14?.correct);
check("class4.optionD", q14?.options?.find((o) => o.key === "D")?.text === "4/11", q14?.options?.find((o) => o.key === "D")?.text);
check("class4.optionC", q14?.options?.find((o) => o.key === "C")?.text === "5/11", q14?.options?.find((o) => o.key === "C")?.text);

const unpublishedBooks = catalog.books.filter((b) => b.publicationStatus !== "published");
const unpublishedTests = catalog.tests.filter((t) => t.publicationStatus !== "published");
const publishedBooks = catalog.books.filter((b) => b.publicationStatus === "published");
const publishedTests = catalog.tests.filter((t) => t.publicationStatus === "published");
check("publication.booksPublished18", publishedBooks.length === 18 && unpublishedBooks.length === 0, {
  published: publishedBooks.length,
  unpublishedSample: unpublishedBooks.map((b) => b.id).slice(0, 10),
});
check("publication.testsPublished90", publishedTests.length === 90 && unpublishedTests.length === 0, {
  published: publishedTests.length,
  unpublishedSample: unpublishedTests.map((t) => t.id).slice(0, 10),
});
check("publication.noUnexpectedStatuses", [...catalog.books, ...catalog.tests].every((item) => item.publicationStatus === "published"), {
  statuses: [...new Set([...catalog.books, ...catalog.tests].map((item) => item.publicationStatus))],
});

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
