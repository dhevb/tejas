import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
  SAMPLE_PAPERS,
  SAMPLE_PAPER_SUBJECTS,
  papersForSubject,
  resolveSamplePaper,
  samplePaperNoticeAllowed,
} from "./sample-papers";

test("the public catalog has 18 sample papers and the required class mapping", () => {
  assert.equal(SAMPLE_PAPERS.length, 18);
  assert.equal(papersForSubject("english").length, 8);
  assert.equal(papersForSubject("mathematics").length, 8);
  assert.equal(papersForSubject("future-tech").length, 2);
  assert.equal(new Set(SAMPLE_PAPERS.map((item) => item.href)).size, 18);

  const junior = resolveSamplePaper("future-tech", 6);
  assert.ok(junior);
  assert.equal(resolveSamplePaper("future-tech", 7)?.href, junior.href);
  assert.equal(resolveSamplePaper("future-tech", 8)?.href, junior.href);
  assert.equal(junior.classLabel, "Classes 6–8");

  const senior = resolveSamplePaper("future-tech", 9);
  assert.ok(senior);
  assert.equal(resolveSamplePaper("future-tech", 10)?.href, senior.href);
  assert.notEqual(senior.href, junior.href);
  assert.equal(senior.classLabel, "Classes 9–10");
  assert.equal(resolveSamplePaper("future-tech", 5), undefined);

  for (const classNumber of [3, 4, 5, 6, 7, 8, 9, 10]) {
    const english = resolveSamplePaper("english", classNumber);
    const mathematics = resolveSamplePaper("mathematics", classNumber);
    assert.equal(english?.classes.length, 1);
    assert.equal(mathematics?.classes.length, 1);
    assert.equal(english?.classes[0], classNumber);
    assert.equal(mathematics?.classes[0], classNumber);
  }
});

test("every catalog PDF exists, is a PDF, and matches the recorded size", () => {
  for (const item of SAMPLE_PAPERS) {
    assert.equal(item.href.includes(".."), false);
    assert.match(item.href, /^\/sample-papers\/(english|mathematics|future-tech)\/[a-z0-9-]+\.pdf$/);
    const file = join("public", item.href.replace(/^\//, ""));
    assert.equal(existsSync(file), true, file);
    const bytes = readFileSync(file);
    assert.equal(bytes.subarray(0, 5).toString("ascii"), "%PDF-");
    assert.equal(bytes.length, item.bytes);
  }
  const futureNames = papersForSubject("future-tech").map((item) => item.filename);
  assert.deepEqual(futureNames, [
    "future-tech-classes-6-8-sample-paper.pdf",
    "future-tech-classes-9-10-sample-paper.pdf",
  ]);
  assert.equal(SAMPLE_PAPER_SUBJECTS.map((item) => item.id).join(","), "english,mathematics,future-tech");
  assert.equal(SAMPLE_PAPER_SUBJECTS.some((item) => item.description.includes("short writing")), false);
  assert.equal(SAMPLE_PAPER_SUBJECTS.every((item) => item.marking.includes("no negative marking")), true);
  assert.deepEqual(
    papersForSubject("english").map((item) => item.questions),
    [40, 40, 40, 45, 45, 45, 50, 50],
  );
  assert.deepEqual(
    papersForSubject("mathematics").map((item) => item.questions),
    [40, 40, 40, 50, 50, 50, 50, 50],
  );
  assert.deepEqual(papersForSubject("future-tech").map((item) => item.questions), [40, 50]);
});

test("the sample-paper notice stays off sensitive and sample-paper routes", () => {
  assert.equal(samplePaperNoticeAllowed("/"), true);
  assert.equal(samplePaperNoticeAllowed("/olympiads/english"), true);
  assert.equal(samplePaperNoticeAllowed("/sample-papers"), false);
  assert.equal(samplePaperNoticeAllowed("/learn"), false);
  assert.equal(samplePaperNoticeAllowed("/learn/dashboard"), false);
  assert.equal(samplePaperNoticeAllowed("/learn/login"), false);
  assert.equal(samplePaperNoticeAllowed("/learn/register"), false);
  assert.equal(samplePaperNoticeAllowed("/learn/pay"), false);
  assert.equal(samplePaperNoticeAllowed("/learn/pay/checkout"), false);
  assert.equal(samplePaperNoticeAllowed("/learn/staff"), false);
  assert.equal(samplePaperNoticeAllowed("/learning"), true);
  assert.equal(samplePaperNoticeAllowed("/schools/register"), false);
  assert.equal(samplePaperNoticeAllowed("/schools/register/individual"), false);
});
