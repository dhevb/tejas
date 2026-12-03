import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { getResourcesByCategory, resourceRegistry } from "../../content/resources";
import { prepareCategories } from "../../data/resources";

const read = (path: string) => readFileSync(path, "utf8");

test("D1/D5/D6: contact page has no disabled form and uses the verified channels", () => {
  const contact = read("app/contact/page.tsx");
  assert.equal(contact.includes("Send is unavailable"), false);
  assert.equal(contact.includes("does not send a message"), false);
  assert.equal(contact.includes("<form"), false);
  assert.equal(contact.includes("<input"), false);
  assert.match(contact, /What do you need\?/);
  assert.match(contact, /subject=/);
  assert.match(contact, /Help for schools, parents and students — exams 9–11 Dec, results 12 Jan/);
  assert.match(contact, /Office: \{currentCycle\.address\}/);
  assert.match(contact, /google\.com\/maps\/search/);
  assert.match(contact, /"@type": "ContactPage"/);
  assert.equal(contact.includes("<h3"), false);
});

test("E1/E2/E3/E4: resources link the real files and portal content", () => {
  const mock = resourceRegistry.find((r) => r.id === "prac-mock-all");
  assert.equal(mock?.href, "/learn");
  assert.equal(mock?.subject, "All subjects");
  assert.match(mock?.description.en ?? "", /5 mock tests per e-book, included with the ₹49/);
  assert.equal(getResourcesByCategory("books").length, 3);
  const syllabus = getResourcesByCategory("syllabus");
  assert.equal(syllabus.length, 3);
  for (const item of [...syllabus, ...getResourcesByCategory("downloads")]) {
    assert.equal(existsSync(`public${item.href}`), true, `${item.href} exists in public/`);
  }
  const school = resourceRegistry.find((r) => r.id === "school-exam-conduct");
  assert.equal(school?.href, "/schools");
});

test("E6/E7: resources hero copy and public syllabus exposure", () => {
  const page = read("app/resources/page.tsx");
  assert.match(page, /Syllabus, e-books, mock tests and official documents for TEJAS Olympiad 2026–27 — all in one place\./);
  assert.equal(existsSync("public/syllabus/TEJAS_English_Olympiad_2026-27_Syllabus.docx"), false);
  assert.equal(existsSync("public/syllabus/raw-pdf/TEJAS_English_Olympiad_2026-27_Syllabus.pdf"), false);
  assert.equal(existsSync("public/syllabus/TEJAS_English_Olympiad_2026-27_Syllabus.pdf"), true);
});

test("F1/F2: prepare hub and mock-test rules carry the verified facts", () => {
  const prepare = read("app/prepare/page.tsx");
  assert.match(prepare, /Prepare for TEJAS Olympiad 2026–27/);
  assert.match(prepare, /18 e-books · 90 mock tests/);
  assert.equal(prepare.includes("Printed-book"), false);
  assert.equal(prepare.includes("Counts are omitted"), false);
  const mocks = read("app/prepare/mock-tests/page.tsx");
  assert.match(mocks, /25 questions · 30 minutes · one attempt/);
  assert.match(mocks, /score and answer key appear after submit/);
  assert.match(mocks, /Book 1 = Classes 6–8 · Book 2 = Classes 9–10/);
  assert.equal(mocks.includes("Choose Your Subject"), false);
});

test("F3/F4/O5: retired routes redirect and leave the sitemap", () => {
  const config = read("next.config.ts");
  assert.match(config, /source: "\/prepare\/ebook", destination: "\/learn", permanent: true/);
  assert.match(config, /source: "\/beta", destination: "\/contact", permanent: true/);
  assert.equal(existsSync("app/prepare/ebook/page.tsx"), false);
  assert.equal(existsSync("app/beta/page.tsx"), false);
  const sitemap = read("app/sitemap.ts");
  assert.equal(sitemap.includes("/prepare/ebook"), false);
  assert.equal(sitemap.includes("/beta"), false);
  assert.deepEqual(prepareCategories.map((c) => c.id), ["portal", "mock-tests"]);
});
