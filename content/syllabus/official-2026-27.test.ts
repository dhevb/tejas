import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { officialSyllabi, SYLLABUS_EXAM_DURATION } from "./official-2026-27";

test("owner-approved marks bands for every subject/class", () => {
  const english = officialSyllabi.find((s) => s.id === "english")!;
  assert.deepEqual(
    english.examBands.map((b) => [b.classesLabel, b.marks]),
    [
      ["Classes 3–5", 40],
      ["Classes 6–8", 45],
      ["Classes 9–10", 50],
    ]
  );
  const maths = officialSyllabi.find((s) => s.id === "mathematics")!;
  assert.deepEqual(
    maths.examBands.map((b) => [b.classesLabel, b.marks]),
    [
      ["Classes 3–5", 40],
      ["Classes 6–10", 50],
    ]
  );
  const tech = officialSyllabi.find((s) => s.id === "technology")!;
  assert.deepEqual(
    tech.examBands.map((b) => [b.classesLabel, b.marks]),
    [
      ["Future Tech — Junior (Classes 6–8)", 40],
      ["Future Tech — Senior (Classes 9–10)", 50],
    ]
  );
});

test("every exam band uses OMR filling 10 + answering 50 = 60", () => {
  for (const syllabus of officialSyllabi) {
    for (const band of syllabus.examBands) {
      assert.equal(band.omrFillingTimeMinutes, SYLLABUS_EXAM_DURATION.omrFillingTimeMinutes);
      assert.equal(band.answeringTimeMinutes, SYLLABUS_EXAM_DURATION.answeringTimeMinutes);
      assert.equal(band.totalDurationMinutes, SYLLABUS_EXAM_DURATION.totalDurationMinutes);
      assert.equal(band.totalDurationMinutes, band.omrFillingTimeMinutes + band.answeringTimeMinutes);
    }
  }
});

test("syllabus content does not publish question-type composition or negative marking", () => {
  const blob = JSON.stringify(officialSyllabi);
  assert.equal(/HOTS|Assertion|MCQ|negative marking|नकारात्मक/i.test(blob), false);
  assert.equal(/questions\s*:/.test(blob) || /"sections"/.test(blob), false);
});

test("public downloads are PDF only and files exist", () => {
  for (const syllabus of officialSyllabi) {
    assert.match(syllabus.downloadHref, /\.pdf$/i);
    assert.match(syllabus.downloadLabel, /PDF/i);
    assert.equal(existsSync(path.join(process.cwd(), "public", syllabus.downloadHref.replace(/^\//, ""))), true);
    assert.match(syllabus.sourceFile, /\.docx$/i);
  }
});
