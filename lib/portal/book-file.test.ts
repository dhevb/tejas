import assert from "node:assert/strict";
import test from "node:test";
import { BOOK_CACHE_CONTROL, parseByteRange } from "@/lib/portal/book-file";
import { containsDevanagari, splitHindi } from "@/lib/i18n/hindi";

test("book cache policy is private and one day", () => {
  assert.equal(BOOK_CACHE_CONTROL, "private, max-age=86400");
});

test("parseByteRange handles closed, open and suffix ranges", () => {
  assert.deepEqual(parseByteRange("bytes=0-99", 1000), { kind: "range", range: { start: 0, end: 99 } });
  assert.deepEqual(parseByteRange("bytes=900-", 1000), { kind: "range", range: { start: 900, end: 999 } });
  assert.deepEqual(parseByteRange("bytes=-100", 1000), { kind: "range", range: { start: 900, end: 999 } });
  assert.deepEqual(parseByteRange("bytes=-5000", 1000), { kind: "range", range: { start: 0, end: 999 } });
  assert.deepEqual(parseByteRange("bytes=990-5000", 1000), { kind: "range", range: { start: 990, end: 999 } });
  assert.deepEqual(parseByteRange("BYTES=0-0", 1000), { kind: "range", range: { start: 0, end: 0 } });
});

test("parseByteRange reports unsatisfiable and ignores malformed or multi-range input", () => {
  assert.deepEqual(parseByteRange("bytes=1000-", 1000), { kind: "unsatisfiable" });
  assert.deepEqual(parseByteRange("bytes=-0", 1000), { kind: "unsatisfiable" });
  assert.deepEqual(parseByteRange("bytes=0-1", 0), { kind: "unsatisfiable" });
  assert.deepEqual(parseByteRange(null, 1000), { kind: "none" });
  assert.deepEqual(parseByteRange("items=0-1", 1000), { kind: "none" });
  assert.deepEqual(parseByteRange("bytes=abc", 1000), { kind: "none" });
  assert.deepEqual(parseByteRange("bytes=-", 1000), { kind: "none" });
  assert.deepEqual(parseByteRange("bytes=10-5", 1000), { kind: "none" });
  assert.deepEqual(parseByteRange("bytes=0-1,5-9", 1000), { kind: "none" });
});

test("splitHindi wraps Devanagari runs and round-trips the text", () => {
  const text = "Syllabus · पाठ्यक्रम 2026–27 / गणित — कक्षा 3–10";
  const segments = splitHindi(text);
  assert.equal(segments.map((s) => s.text).join(""), text);
  assert.deepEqual(
    segments.filter((s) => s.hindi).map((s) => s.text),
    ["पाठ्यक्रम", "गणित — कक्षा"],
  );
  assert.equal(containsDevanagari("English only"), false);
  assert.deepEqual(splitHindi("English only"), [{ text: "English only", hindi: false }]);
});
