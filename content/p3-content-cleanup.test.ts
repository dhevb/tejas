import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { technologyOlympiad } from "./olympiads/technology";
import { olympiadRegistry } from "./olympiads";
import { hallOfFameCategories, getHallOfFameByCategory, hallOfFameRegistry } from "./hall-of-fame";
import { resourceRegistry } from "./resources";

const ROOTS = ["app", "components", "content", "data", "features", "config"];

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === "api") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".test.ts")) files.push(full);
  }
  return files;
}

test("Future Tech page content is built around the two IoT books", () => {
  const text = JSON.stringify(technologyOlympiad);
  for (const word of ["Understanding IoT", "Arduino", "ESP32", "Raspberry Pi", "Classes 6–8", "Classes 9–10"]) {
    assert.ok(text.includes(word), `technology.ts should mention ${word}`);
  }
  for (const stale of ["Digital Literacy", "Internet, Safety", "Level C", "Level D"]) {
    assert.equal(text.includes(stale), false, `technology.ts should not contain ${stale}`);
  }
  assert.equal(technologyOlympiad.books.length, 2);
});

test("Future Tech sample questions have a prompt and four options and show no answer", () => {
  assert.ok(technologyOlympiad.sampleQuestions.length >= 2);
  for (const sample of technologyOlympiad.sampleQuestions) {
    assert.ok(sample.question.en.length > 10);
    assert.equal(sample.options?.length, 4);
    assert.equal(/correct answer|answer:/i.test(JSON.stringify(sample)), false);
  }
});

test("public copy no longer contains retired P3 phrases", () => {
  const retired = [
    "नegative",
    "Owner-approved",
    "owner-supplied",
    "Layout preview",
    "CertificatePreview",
    "Not supplied",
    "Printed books and the ₹49 e-book are separate",
    "Printed books are not offered",
    "details TBA",
    "workbook file has not been published",
    "No name is listed in this category",
  ];
  const hits: string[] = [];
  for (const root of ROOTS) {
    for (const file of sourceFiles(root)) {
      const source = readFileSync(file, "utf8");
      for (const phrase of retired) {
        if (source.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("Hall of Fame keeps PR #88 approved populated categories and class wording for 2025", () => {
  // PR #88 publishes national + school-wise winners; other category labels may remain empty until owner fills them.
  for (const id of ["national", "school"]) {
    assert.ok(getHallOfFameByCategory(id).length > 0, `${id} must not be empty`);
  }
  assert.equal(hallOfFameCategories[0].label.en, "National Toppers (Overall)");
  for (const entry of hallOfFameRegistry) {
    assert.equal(/Level [A-E]/.test(`${entry.achievement.en} ${entry.level?.en ?? ""}`), false, entry.id);
  }
});

test("resources list English, Mathematics and Future Tech", () => {
  for (const subject of ["English", "Mathematics", "Future Tech"]) {
    assert.ok(resourceRegistry.some((r) => r.subject === subject && r.category === "books"), `${subject} e-book resource`);
    assert.ok(resourceRegistry.some((r) => r.subject === subject && r.category === "downloads"), `${subject} syllabus resource`);
  }
});

test("every coming-soon Olympiad route redirects and no Course JSON-LD is emitted for it", () => {
  const config = readFileSync("next.config.ts", "utf8");
  const aliases: Record<string, string[]> = { "general-knowledge": ["general-knowledge", "gk"] };
  for (const olympiad of olympiadRegistry.filter((o) => o.status === "coming-soon")) {
    for (const slug of aliases[olympiad.slug] ?? [olympiad.slug]) {
      assert.ok(config.includes(`source: "/olympiads/${slug}"`), `redirect for /olympiads/${slug}`);
    }
  }
  const page = readFileSync("app/olympiads/[slug]/page.tsx", "utf8");
  assert.match(page, /status !== "active"/);
  assert.match(page, /permanentRedirect\("\/olympiads"\)/);
});
