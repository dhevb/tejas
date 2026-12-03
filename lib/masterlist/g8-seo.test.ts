import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { ebookProductJsonLd, organizationJsonLd } from "../seo/json-ld";
import { GET as llmsTxt } from "../../app/llms.txt/route";
import { GET as llmsFullTxt } from "../../app/llms-full.txt/route";
import { faqItems } from "../../data/faq";

const read = (path: string) => readFileSync(path, "utf8");

test("O1: Organization JSON-LD carries verified contact facts only", () => {
  const org = organizationJsonLd() as unknown as Record<string, unknown>;
  assert.match(String(org.logo), /\/brand\/tejas-logo\.jpg$/);
  const address = org.address as Record<string, unknown>;
  assert.equal(address.postalCode, "140301");
  assert.equal(address.addressLocality, "SAS Nagar");
  const contact = org.contactPoint as Record<string, unknown>;
  assert.equal(contact.email, "tejas@dhe.org.in");
  assert.equal((contact.telephone as string[]).length, 2);
  // Owner-blocked fields must not be invented.
  assert.equal("sameAs" in org, false);
  assert.equal("founder" in org, false);
});

test("O2: Product JSON-LD matches the verified ₹49 portal offer", () => {
  const product = ebookProductJsonLd() as unknown as Record<string, unknown>;
  assert.equal(product["@type"], "Product");
  const offers = product.offers as Record<string, unknown>;
  assert.equal(offers.price, 49);
  assert.equal(offers.priceCurrency, "INR");
});

test("O3: llms.txt and llms-full.txt publish verified facts only", async () => {
  const short = await llmsTxt().text();
  assert.match(short, /Mathematics 9 December 2026/);
  assert.match(short, /12 January 2027/);
  assert.match(short, /₹49 per stream/);
  assert.match(short, /llms-full\.txt/);
  const full = await llmsFullTxt().text();
  assert.match(full, /Classes 3–10/);
  assert.match(full, /Future Tech — Classes 6–10|Future Tech \(Classes 6–10\)|Future Tech — Classes 6–10/);
  assert.ok(full.includes(faqItems[0].question));
  for (const invented of ["9:00 AM", "tie-break", "report at", "WhatsApp"]) {
    assert.equal(short.includes(invented), false, invented);
    assert.equal(full.includes(invented), false, invented);
  }
});

test("O6: rankings and scholarships stay out of the index until announced", () => {
  assert.match(read("app/rankings/page.tsx"), /noIndex: true/);
  assert.match(read("app/scholarships/page.tsx"), /noIndex: true/);
});

test("O7: favicon and apple touch icon exist with the right dimensions", () => {
  assert.equal(existsSync("app/favicon.ico"), true);
  assert.equal(existsSync("app/apple-icon.png"), true);
  const png = readFileSync("app/apple-icon.png");
  assert.equal(png.readUInt32BE(16), 180);
  assert.equal(png.readUInt32BE(20), 180);
  const ico = readFileSync("app/favicon.ico");
  assert.equal(ico.readUInt16LE(2), 1); // ICO format type
});

test("O8: homepage stream cards use descriptive link text", () => {
  const home = read("features/home/HomeLanding.tsx");
  assert.match(home, /Explore \{stream\.title\}/);
  assert.equal(home.includes("Explore more"), false);
});
