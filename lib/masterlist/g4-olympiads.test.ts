import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { olympiads } from "../../data/olympiads";

const read = (path: string) => readFileSync(path, "utf8");

test("G1/G2/G5: olympiad listing uses the cycle title, no coming-soon grid", () => {
  const page = read("app/olympiads/page.tsx");
  assert.match(page, /title="TEJAS Olympiad 2026–27 — Mathematics, English, Future Tech"/);
  assert.equal(page.includes("National Olympiad Series"), false);
  assert.match(page, /Future subjects under consideration: Science, Hindi, Sanskrit, GK, AI, Coding and Innovation — no dates announced\./);
  assert.match(page, /label: "Syllabus", href: "\/syllabus"/);
  assert.match(page, /export const revalidate = 300/);
  assert.equal(page.includes("force-dynamic"), false);
  assert.match(page, /"@type": "ItemList"/);
  assert.match(page, /Prizes ₹3,100 \/ 2,100 \/ 1,500 per class/);
});

test("G3: coming-soon subjects redirect and stay out of the sitemap", () => {
  const config = read("next.config.ts");
  for (const slug of ["science", "hindi", "sanskrit", "gk", "ai", "coding", "innovation"]) {
    assert.match(config, new RegExp(`source: "/olympiads/${slug}", destination: "/olympiads", permanent: true`));
  }
  const sitemap = read("app/sitemap.ts");
  assert.equal(sitemap.includes("getAllOlympiadSlugs"), false);
  assert.equal(sitemap.includes("new Date()"), false);
  for (const route of ["/syllabus", "/syllabus/english", "/syllabus/mathematics", "/syllabus/technology"]) {
    assert.equal(sitemap.includes(`"${route}"`), true, `sitemap lists ${route}`);
  }
  assert.equal(sitemap.includes('"/prepare/ebook",'), false);
  assert.equal(sitemap.includes('"/beta",'), false);
});

test("H1/H2/H3/H5: portal derives registration state and drops the certificate preview", () => {
  const portal = read("components/olympiads/OlympiadPortal.tsx");
  assert.equal(portal.includes("Remains open"), false);
  assert.equal(portal.includes("by the owner"), false);
  assert.equal(portal.includes("CertificatePreview"), false);
  assert.match(portal, /registrationRemainsOpen\(\)/);
  assert.match(portal, /E-book \+ 5 mock tests: ₹49 \(student portal\)/);
  assert.match(portal, /derivedStatus/);
  assert.match(portal, /"Registration closed"/);
  assert.match(portal, /"Results"/);
});

test("H4/H6/H8: subject metadata is hand-written and events replace truncation", () => {
  const page = read("app/olympiads/[slug]/page.tsx");
  assert.equal(page.includes("slice(0, 120)"), false);
  assert.match(page, /TEJAS Maths Olympiad 2026–27 — Class 3–10, Exam 9 Dec/);
  assert.match(page, /TEJAS English Olympiad 2026–27 — Class 3–10, Exam 10 Dec/);
  assert.match(page, /TEJAS Future Tech Olympiad 2026–27 — Class 6–10, Exam 11 Dec/);
  assert.match(page, /olympiadEventJsonLd/);
  const maths = read("content/olympiads/mathematics.ts");
  assert.equal(maths.includes("National Top Achievers"), false);
  assert.equal(maths.includes("QR verification"), false);
  const tech = read("content/olympiads/technology.ts");
  assert.equal(tech.includes("National Top Achievers"), false);
});

test("H-M/H-E items: maths and english content is corrected", () => {
  const maths = read("content/olympiads/mathematics.ts");
  assert.match(maths, /Classes 3–10, separate paper per class/);
  assert.equal(maths.includes("Not supplied"), false);
  assert.match(maths, /TEJAS Mathematics e-book, Classes 3–10/);
  assert.match(maths, /Classes 7–8 — Algebra/);
  assert.equal(maths.includes("Level D — Algebra"), false);
  const english = read("content/olympiads/english.ts");
  assert.equal(english.includes("Not supplied"), false);
  assert.equal(english.includes("Creative and analytical writing"), false);
  assert.match(english, /Usage and error spotting/);
  assert.equal(english.includes("admit card"), false);
  assert.equal(english.includes("TEJAS National Felicitation"), false);
  assert.equal(english.includes("verification QR code"), false);
  assert.match(english, /TEJAS English e-book — Class \$\{classLevel\}/);
});

test("H-T items: future tech is written around the real books", () => {
  const tech = read("content/olympiads/technology.ts");
  assert.match(tech, /Book 1 \(Classes 6–8\) covers IoT and Arduino; Book 2 \(Classes 9–10\) covers ESP32 and Raspberry Pi/);
  assert.equal(tech.includes("Innovation Recognition"), false);
  assert.equal(tech.includes("Which device stores permanent data"), false);
  assert.equal(tech.includes("flowchart that checks if a number is even"), false);
  assert.match(tech, /smart water meter in a Pune housing society/);
  assert.match(tech, /No prior coding is needed; students should be able to read the simple Arduino code in the book\./);
});

test("I1/I4: syllabus metadata uses createMetadata with breadcrumbs and links", () => {
  const index = read("app/syllabus/page.tsx");
  assert.match(index, /createMetadata\(\{\s*title: "TEJAS Olympiad Syllabus 2026–27 — Class-wise, All Subjects"/);
  assert.match(index, /breadcrumbJsonLd/);
  const subject = read("app/syllabus/[subject]/page.tsx");
  assert.match(subject, /TEJAS \$\{meta\.name\} Olympiad Syllabus 2026–27/);
  assert.match(subject, /E-book & mock tests/);
  assert.equal(subject.includes("Source document kept for internal reference"), false);
});

test("active olympiad data still has exactly three streams", () => {
  assert.deepEqual(
    olympiads.filter((o) => o.status === "active").map((o) => o.slug).sort(),
    ["english", "mathematics", "technology"]
  );
});
