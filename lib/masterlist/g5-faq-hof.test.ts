import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { faqItems } from "../../data/faq";
import { slugifyQuestion } from "../../components/ui/accordion";
import { hallOfFameEntries } from "../../data/hall-of-fame";

const read = (path: string) => readFileSync(path, "utf8");

test("J1: accordion always renders answers and exposes anchors", () => {
  const accordion = read("components/ui/accordion.tsx");
  assert.equal(accordion.includes("AnimatePresence"), false);
  assert.equal(accordion.includes("{isOpen && ("), false);
  assert.match(accordion, /className=\{isOpen \? undefined : "hidden"\}/);
  assert.match(accordion, /aria-controls=\{panelId\}/);
  assert.equal(slugifyQuestion("What is the exam format?"), "what-is-the-exam-format");
});

test("J2/J3/J4/J5/J6/J7: FAQ content follows the Master List", () => {
  const byQuestion = new Map(faqItems.map((item) => [item.question, item]));
  assert.equal(byQuestion.get("What is TEJAS?")?.answer.includes("is not a letter of the acronym"), false);
  const schools = byQuestion.get("How do schools participate?")?.answer ?? "";
  assert.equal(schools.includes("PAN"), false);
  assert.equal(schools.includes("printed books"), false);
  assert.match(schools, /upload the proof from their confirmation page/);
  const format = byQuestion.get("What is the exam format?");
  assert.equal(format?.id, "exam-day");
  assert.match(format?.answer ?? "", /MCQ on an OMR sheet/);
  assert.equal(format?.answer.includes("negative"), false);
  const levels = byQuestion.get("What are the examination levels?")?.answer ?? "";
  assert.match(levels, /^In 2026–27 there is a separate paper and prizes for each class/);
  const free = byQuestion.get("Are mock tests and resources free?")?.answer ?? "";
  assert.match(free, /^Syllabus PDFs and official documents are free\./);
  const awards = byQuestion.get("What awards do winners receive?")?.answer ?? "";
  assert.equal(awards.includes("medals, and books"), false);
  const categories = new Set(faqItems.map((item) => item.category));
  for (const expected of ["General", "Registration", "Exams", "Awards", "Portal", "Results"]) {
    assert.equal(categories.has(expected), true, `category ${expected} present`);
  }
});

test("J8: only Owner-answerable new questions are published", () => {
  const questions = faqItems.map((item) => item.question);
  for (const expected of [
    "Where is the exam held?",
    "When does the e-book open after payment?",
    "Is the ₹49 per stream or per student?",
    "How many attempts does a mock test allow?",
    "I forgot my password. What should I do?",
    "Can I download the e-book?",
    "When will the results be declared?",
  ]) {
    assert.equal(questions.includes(expected), true, expected);
  }
  const allText = faqItems.map((i) => `${i.question} ${i.answer}`).join("\n");
  // Policy answers that require the Owner must not be invented.
  assert.equal(/tie-break/i.test(allText), false);
  assert.equal(/absent/i.test(allText), false);
  assert.equal(/admit card/i.test(allText), false);
  assert.equal(/ball pen/i.test(allText), false);
});

test("K1/K2/K3/K4/K6/K7: hall of fame corrections", () => {
  const card = read("components/shared/HallOfFameCard.tsx");
  assert.equal(card.includes('entry.category !== "school"'), false);
  assert.match(card, /School \$\{ordinal\(entry\.rank\)\}/);
  const page = read("app/hall-of-fame/page.tsx");
  assert.equal(page.includes("CertificatePreview"), false);
  assert.equal(page.includes("Kanav Goyal"), false);
  assert.equal(page.includes("ComingSoonCard"), false);
  assert.match(page, /TEJAS 2026–27 winners will be added after results on 12 January 2027\./);
  assert.match(page, /Level A = Class I–II, B = III–IV, C = V–VI, D = VII–VIII, E = IX–X \(2025\)/);
  assert.match(page, /SchoolWinners/);
  const content = read("content/hall-of-fame/index.ts");
  assert.equal(content.includes("National Toppers (Overall)"), false);
  assert.match(content, /Overall Toppers — 1st DHE English Olympiad 2025 \(25 schools\)/);
  const schoolEntries = hallOfFameEntries.filter((e) => e.category === "school");
  assert.equal(schoolEntries.length >= 80, true, `school winners present (${schoolEntries.length})`);
  assert.equal(schoolEntries.every((e) => Boolean(e.school)), true);
  const browser = read("components/hall-of-fame/SchoolWinners.tsx");
  assert.match(browser, /Filter by school/);
  assert.match(browser, /levelIndex/);
});
