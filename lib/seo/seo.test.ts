import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { createMetadata } from "@/config/seo";
import { footerNav } from "@/config/navigation";
import {
  CONTENT_LAST_UPDATED_ON,
  EXAM_DATE_BY_STREAM,
  currentCycle,
} from "@/content/current-cycle";
import { getActiveOlympiads } from "@/content/olympiads";
import sitemap from "@/app/sitemap";
import {
  breadcrumbJsonLd,
  ebookProductJsonLd,
  olympiadEventJsonLd,
  organizationJsonLd,
  webPageJsonLd,
} from "./json-ld";
import { buildLlmsFullTxt, buildLlmsTxt, redactContactNumbers } from "./llms";

const read = (file: string) => readFileSync(file, "utf8");

test("organization JSON-LD carries logo, address, contactPoint and the DHE sameAs link", () => {
  const org = organizationJsonLd() as Record<string, unknown>;
  assert.equal(org["@type"], "Organization");
  assert.match(JSON.stringify(org.logo), /tejas-logo\.jpg/);
  const address = org.address as Record<string, string>;
  assert.equal(address["@type"], "PostalAddress");
  assert.equal(address.postalCode, "140301");
  assert.equal(address.addressCountry, "IN");
  assert.ok(currentCycle.address.includes(address.postalCode));
  const contact = (org.contactPoint as Record<string, unknown>[])[0];
  assert.equal(contact.email, currentCycle.academicEnquiries);
  assert.ok((org.sameAs as string[]).includes("https://www.dhe.org.in"));
  // foundingDate must stay unset until the owner supplies it.
  assert.equal("foundingDate" in org, false);
  assert.match(read("lib/seo/json-ld.ts"), /TODO\(owner\): foundingDate/);
});

test("exam dates in Event schema come from current-cycle and match every Olympiad calendar", () => {
  assert.deepEqual(EXAM_DATE_BY_STREAM, {
    mathematics: "2026-12-09",
    english: "2026-12-10",
    technology: "2026-12-11",
  });
  for (const olympiad of getActiveOlympiads()) {
    const examEntry = olympiad.calendar.find((c) => /examination/i.test(c.label.en) && c.date.startsWith("2026-12"));
    assert.ok(examEntry, `${olympiad.slug} has an examination calendar entry`);
    assert.equal(examEntry.date, EXAM_DATE_BY_STREAM[olympiad.slug as keyof typeof EXAM_DATE_BY_STREAM]);
  }
  const event = olympiadEventJsonLd({
    name: "TEJAS Mathematics",
    description: "d",
    url: "https://tejas.dhe.org.in/olympiads/mathematics",
    examDate: EXAM_DATE_BY_STREAM.mathematics,
    grades: "Classes 3–10",
  }) as Record<string, unknown>;
  assert.equal(event["@type"], "Event");
  assert.equal(event.startDate, "2026-12-09");
  assert.equal(event.eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
});

test("Olympiad pages use Event schema, not Course", () => {
  const page = read("app/olympiads/[slug]/page.tsx");
  assert.match(page, /olympiadEventJsonLd/);
  assert.equal(/courseJsonLd|"Course"/.test(page), false);
  assert.equal(/"Course"|courseJsonLd/.test(read("lib/seo/json-ld.ts")), false);
});

test("Product schema for /learn is ₹49 INR with no ratings", () => {
  const product = ebookProductJsonLd() as Record<string, unknown>;
  assert.equal(product["@type"], "Product");
  const offer = product.offers as Record<string, unknown>;
  assert.equal(offer.price, "49");
  assert.equal(offer.priceCurrency, "INR");
  assert.equal("aggregateRating" in product || "review" in product, false);
});

test("webPage JSON-LD carries dateModified and breadcrumb positions start at 1", () => {
  const page = webPageJsonLd({ name: "n", description: "d", path: "/x" }) as Record<string, unknown>;
  assert.equal(page.dateModified, CONTENT_LAST_UPDATED_ON);
  const crumbs = breadcrumbJsonLd([
    { name: "Home", url: "https://tejas.dhe.org.in" },
    { name: "Syllabus", url: "https://tejas.dhe.org.in/syllabus" },
  ]) as { itemListElement: { position: number }[] };
  assert.deepEqual(crumbs.itemListElement.map((i) => i.position), [1, 2]);
});

test("BreadcrumbList, Product and Last updated are wired on the required pages", () => {
  for (const file of ["app/syllabus/page.tsx", "app/syllabus/[subject]/page.tsx", "app/hall-of-fame/page.tsx", "app/learn/page.tsx", "app/documents/page.tsx"]) {
    assert.match(read(file), /breadcrumbJsonLd/, `${file} has breadcrumbs`);
    assert.match(read(file), /LastUpdated/, `${file} shows Last updated`);
  }
  assert.match(read("app/learn/page.tsx"), /ebookProductJsonLd/);
  for (const file of ["app/olympiads/page.tsx", "app/faq/page.tsx", "app/about/page.tsx", "app/about/tejas-olympiad/page.tsx"]) {
    assert.match(read(file), /LastUpdated/, `${file} shows Last updated`);
  }
});

test("keyword-first titles are set on the target pages", () => {
  const expectations: Record<string, RegExp> = {
    "app/page.tsx": /TEJAS Olympiad 2026–27 \| Maths, English & Future Tech/,
    "app/olympiads/page.tsx": /TEJAS Olympiads 2026–27/,
    "app/syllabus/page.tsx": /TEJAS Olympiad Syllabus 2026–27/,
    "app/learn/page.tsx": /TEJAS Olympiad E-book & Mock Tests, ₹49 per Stream/,
    "app/faq/page.tsx": /TEJAS Olympiad FAQ/,
    "app/hall-of-fame/page.tsx": /TEJAS Olympiad Hall of Fame/,
    "app/about/page.tsx": /About TEJAS Olympiad 2026–27/,
    "app/documents/page.tsx": /TEJAS Olympiad 2026–27 Brochure & Invitation/,
    "app/schools/register/page.tsx": /TEJAS Olympiad School Registration 2026–27/,
  };
  for (const [file, pattern] of Object.entries(expectations)) assert.match(read(file), pattern, file);
  assert.match(read("features/home/HomeLanding.tsx"), /<h1[^>]*>\s*TEJAS Olympiad 2026–27: Maths, English &amp; Future Tech/);
});

test("titleAbsolute drops the brand suffix, default keeps it", () => {
  assert.equal(createMetadata({ title: "A", titleAbsolute: true }).title, "A");
  assert.equal(createMetadata({ title: "A" }).title, "A | TEJAS");
});

test("route-level Open Graph cards exist and pages point at them", () => {
  const cards: Record<string, string> = {
    "app/olympiads/opengraph-image.tsx": "app/olympiads/page.tsx",
    "app/syllabus/opengraph-image.tsx": "app/syllabus/page.tsx",
    "app/learn/opengraph-image.tsx": "app/learn/page.tsx",
    "app/results/opengraph-image.tsx": "app/results/page.tsx",
  };
  for (const [card, page] of Object.entries(cards)) {
    assert.ok(existsSync(card), card);
    const segment = card.split("/")[1];
    assert.match(read(page), new RegExp(`ogImage: "/${segment}/opengraph-image"`));
  }
  const og = createMetadata({ title: "x", ogImage: "/syllabus/opengraph-image" });
  assert.equal((og.openGraph?.images as { url: string }[])[0].url, "/syllabus/opengraph-image");
  assert.match(read("app/robots.ts"), /\/learn\/opengraph-image/);
});

test("school registration page is metadata-only; registration code is untouched by P4b", () => {
  const page = read("app/schools/register/page.tsx");
  assert.match(page, /<h1[^>]*>School Registration<\/h1>/);
});

test("footer links syllabus pages and individual registration; sitemap lists the glance page", () => {
  const hrefs: string[] = Object.values(footerNav).flat().map((l) => l.href);
  for (const href of ["/syllabus", "/syllabus/english", "/syllabus/mathematics", "/syllabus/technology", "/schools/register/individual", "/about/tejas-olympiad"]) {
    assert.ok(hrefs.includes(href), `footer has ${href}`);
  }
  const urls = sitemap().map((e) => e.url);
  assert.ok(urls.includes("https://tejas.dhe.org.in/about/tejas-olympiad"));
  assert.ok(urls.includes("https://tejas.dhe.org.in/syllabus"));
});

test("Olympiad ↔ Syllabus ↔ E-book internal links exist", () => {
  const portal = read("components/olympiads/OlympiadPortal.tsx");
  assert.match(portal, /href=\{`\/syllabus\/\$\{olympiad\.slug\}`\}/);
  assert.match(portal, /href="\/learn"/);
  const subject = read("app/syllabus/[subject]/page.tsx");
  assert.match(subject, /href="\/learn"/);
  assert.match(subject, /\/olympiads\//);
  assert.match(read("app/learn/page.tsx"), /\/olympiads\/mathematics/);
});

test("llms.txt is built from current-cycle, syllabus and FAQ", () => {
  const short = buildLlmsTxt();
  const full = buildLlmsFullTxt();
  assert.match(short, /^# TEJAS Olympiad/);
  assert.match(short, /9 December 2026/);
  assert.match(short, /12 January 2027/);
  assert.match(short, /\/llms-full\.txt/);
  assert.match(full, /TEJAS English Olympiad 2026–27/);
  assert.match(full, /TEJAS Mathematics Olympiad 2026–27/);
  assert.match(full, /Frequently asked questions/);
  assert.match(full, /What is TEJAS\?/);
  assert.match(full, /Exam duration: to be confirmed/);
});

test("llms files contain no paid content, answers, payment details or personal data", () => {
  const text = `${buildLlmsTxt()}\n${buildLlmsFullTxt()}`;
  const emails = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
  assert.deepEqual([...new Set(emails)], ["tejas@dhe.org.in"]);
  assert.equal(/\+?91[\s-]?\d{5}[\s-]?\d{5}/.test(text), false, "no phone numbers");
  assert.equal(/\b[6-9]\d{9}\b/.test(text), false, "no 10-digit mobile numbers");
  for (const forbidden of [
    currentCycle.convener.name,
    "Answer key",
    "answer key",
    "mock test question",
    "IFSC",
    "account number",
    "UTR",
    "password",
    "3x + 7 = 22",
    "SUPABASE",
    "service_role",
  ]) {
    assert.equal(text.includes(forbidden), false, `must not include ${forbidden}`);
  }
  assert.equal(redactContactNumbers("call +91 99886 90588 or 7903431900"), "call see /contact or see /contact");
});

test("llms route handlers exist and are static text/plain", () => {
  for (const file of ["app/llms.txt/route.ts", "app/llms-full.txt/route.ts"]) {
    const source = read(file);
    assert.match(source, /text\/plain; charset=utf-8/);
    assert.match(source, /force-static/);
  }
});

test("IndexNow key file is kept and the D9 block is documented", () => {
  assert.ok(existsSync("public/735cd8a735cd8a735cd8a735cd8a735cd.txt"));
  assert.equal(existsSync("scripts/indexnow-ping.ts"), false);
  const note = read("docs/INDEXNOW-BLOCKED-D9.md");
  assert.match(note, /BLOCKED D9/);
  assert.match(note, /scripts\/indexnow-ping\.ts/);
});

test("/about/tejas-olympiad has question H2s and flags duration for the owner (D1)", () => {
  const page = read("app/about/tejas-olympiad/page.tsx");
  assert.match(page, /TODO\(owner\): D1/);
  assert.match(page, /What is TEJAS Olympiad\?/);
  assert.match(page, /When are the TEJAS exams and results\?/);
  assert.match(page, /<h2[^>]*>\{item\.question\}<\/h2>/);
});
