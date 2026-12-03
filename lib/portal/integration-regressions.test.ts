import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contentChecked, type PortalTest } from "./model";

const read = (path: string) => readFileSync(path, "utf8");

function occurrences(source: string, needle: string): number {
  return source.split(needle).length - 1;
}

test("IF-1: package.json test list has every integrated test file exactly once", () => {
  const pkg = JSON.parse(read("package.json")) as { scripts: { test: string } };
  const files = pkg.scripts.test.replace(/^tsx --test --test-concurrency=1 /, "").split(/\s+/);
  assert.equal(new Set(files).size, files.length, "duplicate test entries in package.json");
  for (const expected of [
    "lib/portal/staff-paid-export.test.ts",
    "lib/portal/staff-password-reset.test.ts",
    "lib/portal/staff-stream-correction.test.ts",
    "lib/portal/staff-reconciliation.test.ts",
    "lib/masterlist/g1-navigation.test.ts",
    "lib/masterlist/g2-home-about.test.ts",
    "lib/masterlist/g3-contact-resources.test.ts",
    "lib/masterlist/g4-olympiads.test.ts",
    "lib/masterlist/g5-faq-hof.test.ts",
    "lib/masterlist/g6-portal.test.ts",
    "lib/masterlist/g7-review.test.ts",
    "lib/masterlist/g8-seo.test.ts",
    "lib/portal/integration-regressions.test.ts",
  ]) {
    assert.equal(files.includes(expected), true, `missing ${expected}`);
  }
});

test("IF-2/IF-8: store layers keep one copy of each integrated helper", () => {
  const remote = read("lib/portal/remote-store.ts");
  assert.equal(occurrences(remote, "export async function remoteAppendStaffAuditEvent"), 1);
  assert.equal(occurrences(remote, "export async function remoteStaffPaidExportRows"), 1);
  assert.equal(occurrences(remote, "export async function remoteStaffReconciliationRows"), 1);
  const store = read("lib/portal/store.ts");
  for (const mod of ["staff-paid-export", "staff-password-reset", "staff-stream-correction", "staff-reconciliation"]) {
    assert.match(store, new RegExp(`from "@/lib/portal/${mod}"`), mod);
  }
});

test("IF-7: staff console keeps the reset and correction blocks complete", () => {
  const console_ = read("app/learn/staff/staff-console.tsx");
  assert.match(console_, /async function issueResetLink\(\)/);
  assert.match(console_, /async function applyCorrection\(\)/);
  assert.match(console_, /fetch\("\/api\/learn\/staff\/password-reset"/);
  assert.match(console_, /fetch\("\/api\/learn\/staff\/stream-correction"/);
  assert.equal(occurrences(console_, "setResetBusy(false);"), 1);
  assert.equal(occurrences(console_, "setCorrBusy(false);"), 1);
  assert.match(console_, /onClick=\{\(\) => void issueResetLink\(\)\}/);
  assert.match(console_, /onClick=\{\(\) => void applyCorrection\(\)\}/);
});

test("IF-4: dashboard carries PR108 wording together with G6 status reasons", () => {
  const dashboard = read("app/learn/dashboard/page.tsx");
  assert.match(dashboard, /Reading opens after a staff member verifies your payment\./);
  assert.match(dashboard, /Time ran out — ask support for a retake/);
  assert.equal(dashboard.includes("screenshot OCR automatic approval"), false);
});

test("IF-3/IF-6: sitemap lists live routes only, with a fixed content date", () => {
  const sitemap = read("app/sitemap.ts");
  for (const route of ['"/results"', '"/privacy"', '"/terms"', '"/refund-policy"', '"/syllabus/english"']) {
    assert.equal(sitemap.includes(route), true, route);
  }
  for (const retired of ['"/rankings"', '"/scholarships"', '"/beta"', '"/prepare/ebook"']) {
    assert.equal(sitemap.includes(retired), false, retired);
  }
  assert.match(sitemap, /CONTENT_UPDATED = new Date\("2026-12-03T00:00:00\+05:30"\)/);
});

test("IF-5/M2: Future Tech tests stay publishable; placeholder tests honestly are not", () => {
  const catalog = JSON.parse(read("content/portal/catalog.json")) as { tests: PortalTest[] };
  const ft = catalog.tests.find((t) => t.id === "ft-b1-mt01");
  assert.ok(ft);
  assert.equal(contentChecked(ft), true);
  const eng = catalog.tests.find((t) => t.id.startsWith("eng-"));
  assert.ok(eng);
  assert.equal(contentChecked(eng), false);
  assert.equal(eng.explanationAvailable, false);
});
