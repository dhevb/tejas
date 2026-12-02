import assert from "node:assert/strict";
import { test } from "node:test";

import type { PortalCatalog } from "@/lib/portal/model";
import { deriveQualityFlags, flagCategory } from "@/lib/portal/staff-quality";

function catalogWith(questions: { prompt: string; options: string[]; explanation?: string }[]): PortalCatalog {
  return {
    streamId: "mathematics",
    streamName: "TEJAS Mathematics",
    feeInr: 49,
    feeScope: "stream",
    publicationStatus: "published",
    books: [],
    flags: [],
    tests: [
      {
        id: "t1",
        bookId: "b1",
        questions: questions.map((question, index) => ({
          number: index + 1,
          section: "S",
          prompt: question.prompt,
          options: question.options.map((text, optionIndex) => ({ key: "ABCD"[optionIndex], text })),
          correct: "A",
          explanation: question.explanation ?? "Worked explanation.",
        })),
      },
    ],
  } as unknown as PortalCatalog;
}

test("duplicate option texts are flagged per question", () => {
  const flags = deriveQualityFlags(catalogWith([{ prompt: "Pick one?", options: ["Same", "Same", "Other", "Last"] }]));
  const dup = flags.filter((flag) => flag.code === "duplicate-options");
  assert.equal(dup.length, 1);
  assert.equal(dup[0].question, 1);
  assert.match(dup[0].detail, /t1 question 1/);
});

test("placeholder prompts and options are identified, real content is not", () => {
  const flags = deriveQualityFlags(
    catalogWith([
      { prompt: "Lorem ipsum dolor sit amet?", options: ["A1", "B1", "C1", "D1"] },
      { prompt: "Real question?", options: ["Option A", "B2", "C2", "D2"] },
      {
        prompt: "Which important number, used as a placeholder in our place-value system, was developed in ancient India?",
        options: ["Ten", "Hundred", "One", "Zero"],
      },
    ]),
  );
  const placeholders = flags.filter((flag) => flag.code === "placeholder-content");
  assert.equal(placeholders.length, 2);
  assert.equal(placeholders.some((flag) => flag.detail.includes("place-value")), false);
});

test("generic explanations collapse into one aggregate note", () => {
  const flags = deriveQualityFlags(
    catalogWith([
      { prompt: "Q one?", options: ["1", "2", "3", "4"], explanation: "See the official answer key booklet." },
      { prompt: "Q two?", options: ["1", "2", "3", "4"], explanation: "See the official answer key booklet." },
      { prompt: "Q three?", options: ["1", "2", "3", "4"], explanation: "Because 2 + 2 = 4." },
    ]),
  );
  const generic = flags.filter((flag) => flag.code === "generic-explanations");
  assert.equal(generic.length, 1);
  assert.match(generic[0].detail, /2 of 3 questions/);
});

test("flag categories classify source, mapping and placeholder issues", () => {
  assert.equal(flagCategory({ code: "pdf-text-layer" }), "Source quality");
  assert.equal(flagCategory({ code: "class-mapping-conflict" }), "Class mapping");
  assert.equal(flagCategory({ code: "generic-explanations" }), "Placeholder / generic content");
  assert.equal(flagCategory({ code: "duplicate-options" }), "Answer options");
  assert.equal(flagCategory({ code: "something-else" }), "Content review");
});
