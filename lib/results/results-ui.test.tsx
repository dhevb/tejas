import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ResultsLookupMock } from "@/components/results/ResultsLookupMock";
import {
  CertificateForRecord,
  MedalCertificate,
  MeritCertificate,
  ParticipationCertificate,
  SPECIMEN_NOTICE,
} from "@/components/results/CertificateTemplates";
import { VerifyPanel, NEVER_SHOWN_NOTICE } from "@/components/results/VerifyPanel";
import {
  DEMO_CODES,
  FORBIDDEN_PUBLIC_FIELDS,
  demoRecordIsEligible,
  getDemoRecord,
  isDemoCode,
  normaliseCode,
  resolveVerification,
  RESULTS_OPEN_ISO,
} from "@/lib/results/demo";

const h = React.createElement;
const root = process.cwd();
const ON = { NEXT_PUBLIC_TEJAS_DESIGN_PREVIEW: "1" };
const OFF = {};

function allDemoText(): string {
  return JSON.stringify(DEMO_CODES.map((c) => getDemoRecord(c)));
}

test("results date matches current-cycle (12 Jan 2027)", () => {
  assert.equal(RESULTS_OPEN_ISO, "2027-01-12");
});

test("lookup mock is disabled, never submits, and says it opens 12 Jan", () => {
  const html = renderToStaticMarkup(h(ResultsLookupMock));
  assert.match(html, /12 January 2027/);
  assert.match(html, /Opens 12 Jan 2027/);
  assert.match(html, /<fieldset[^>]*disabled/);
  assert.match(html, /aria-describedby="results-lookup-note"/);
  const inputs = html.match(/<input[^>]*>/g) ?? [];
  assert.ok(inputs.length >= 1);
  for (const input of inputs) assert.match(input, /disabled/);
  const buttons = html.match(/<button[^>]*>/g) ?? [];
  assert.ok(buttons.length === 1);
  assert.match(buttons[0], /disabled/);
  assert.match(buttons[0], /type="button"/);
  assert.doesNotMatch(html, /<form[^>]*\saction=/);
  assert.doesNotMatch(html, /type="submit"/);
});

test("certificate templates render specimen banner, fields, and no marks/DOB", () => {
  const cases: Array<[string, React.ReactElement, string]> = [
    ["participation", h(ParticipationCertificate, { record: getDemoRecord("DEMO-PART")!, verificationCode: "DEMO-PART" }), "Certificate of Participation"],
    ["merit", h(MeritCertificate, { record: getDemoRecord("DEMO-MRIT")!, verificationCode: "DEMO-MRIT" }), "Certificate of Merit"],
    ["medal", h(MedalCertificate, { record: getDemoRecord("DEMO-GOLD")!, verificationCode: "DEMO-GOLD" }), "Medal Certificate"],
  ];
  for (const [kind, el, title] of cases) {
    const html = renderToStaticMarkup(el);
    assert.match(html, new RegExp(`data-testid="certificate-${kind}"`));
    assert.match(html, /data-synthetic="true"/);
    assert.ok(html.includes(SPECIMEN_NOTICE), `${kind} missing specimen notice`);
    assert.ok(html.includes(title));
    assert.match(html, /Sample Student/);
    assert.match(html, /Demo code: DEMO-/);
    assert.match(html, /to be confirmed by owner/);
    assert.doesNotMatch(html, /marks|score|rank|date of birth|\bDOB\b/i);
  }
  const medal = renderToStaticMarkup(h(MedalCertificate, { record: getDemoRecord("DEMO-GOLD")!, verificationCode: "DEMO-GOLD" }));
  assert.match(medal, /Gold Medal/);
});

test("CertificateForRecord picks the template from the award kind", () => {
  const pick = (code: string) =>
    renderToStaticMarkup(h(CertificateForRecord, { record: getDemoRecord(code)!, verificationCode: code }));
  assert.match(pick("DEMO-PART"), /certificate-participation/);
  assert.match(pick("DEMO-MRIT"), /certificate-merit/);
  assert.match(pick("DEMO-GOLD"), /certificate-medal/);
});

test("verify: preview flag off -> always not-open, never resolves a record, never echoes the code", () => {
  for (const code of ["DEMO-PART", "DEMO-GOLD", "TEJ123456", "<script>alert(1)</script>"]) {
    const outcome = resolveVerification(code, OFF);
    assert.equal(outcome.state, "not-open");
    assert.equal(outcome.code, "");
  }
  const html = renderToStaticMarkup(h(VerifyPanel, { outcome: resolveVerification("DEMO-PART", OFF) }));
  assert.match(html, /verify-not-open/);
  assert.match(html, /12 January 2027/);
  assert.match(html, /verify-placeholder-rows/);
  assert.ok(html.includes(NEVER_SHOWN_NOTICE));
  assert.doesNotMatch(html, /Sample Student/);
  assert.doesNotMatch(html, /DEMO-PART/);
});

test("verify: preview flag on -> only the hard-coded synthetic demo codes resolve", () => {
  for (const code of DEMO_CODES) assert.equal(resolveVerification(code, ON).state, "demo");
  assert.equal(resolveVerification("demo-part", ON).state, "demo");
  assert.equal(resolveVerification("DEMO-ZZZZ", ON).state, "demo-unknown");
  const real = resolveVerification("TEJ-2027-000123", ON);
  assert.equal(real.state, "demo-unknown");
  assert.equal(real.code, "");
  const html = renderToStaticMarkup(h(VerifyPanel, { outcome: real }));
  assert.match(html, /verify-demo-unknown/);
  assert.doesNotMatch(html, /TEJ-2027/);
});

test("verify: demo record shows name/class/stream/school/award only", () => {
  const outcome = resolveVerification("DEMO-MRIT", ON);
  const html = renderToStaticMarkup(h(VerifyPanel, { outcome }));
  for (const label of ["Student name", "Class", "Stream", "School", "Award"]) assert.ok(html.includes(label));
  assert.match(html, /Sample Student B/);
  assert.match(html, /Class 9/);
  assert.match(html, /TEJAS Mathematics/);
  assert.match(html, /Certificate of Merit/);
  assert.match(html, /Synthetic data/);
  assert.doesNotMatch(html, /\bmarks?\s*:|score|date of birth:|\brank\s*:/i);
});

test("demo records contain no forbidden public fields and are all marked synthetic", () => {
  for (const code of DEMO_CODES) {
    const rec = getDemoRecord(code)!;
    assert.equal(rec.synthetic, true);
    for (const key of Object.keys(rec)) {
      assert.ok(!(FORBIDDEN_PUBLIC_FIELDS as readonly string[]).includes(key), `forbidden field ${key}`);
    }
  }
  assert.doesNotMatch(allDemoText(), /\d{10}|@|\b\d{4}-\d{2}-\d{2}\b/);
});

test("every synthetic demo record stays inside published stream class eligibility", () => {
  for (const code of DEMO_CODES) {
    const rec = getDemoRecord(code)!;
    assert.equal(demoRecordIsEligible(rec), true, `${code} ${rec.stream} ${rec.classLabel}`);
  }
  assert.equal(
    demoRecordIsEligible({
      studentName: "Bad",
      classLabel: "Class 11",
      stream: "TEJAS Future Tech",
      schoolName: "X",
      awardKind: "medal",
      medalTier: "gold",
      edition: "TEJAS Olympiad 2026–27",
      synthetic: true,
    }),
    false,
  );
});

test("code normalisation strips unsafe characters and caps length", () => {
  assert.equal(normaliseCode(" demo-part "), "DEMO-PART");
  assert.equal(normaliseCode("<b>DEMO</b>"), "BDEMOB");
  assert.equal(normaliseCode("A".repeat(200)).length, 32);
  assert.equal(normaliseCode("%E0%A4%A"), "E0A4A");
  assert.equal(isDemoCode("DEMO-GOLD"), true);
  assert.equal(isDemoCode("TEJ-1"), false);
});

function walk(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

test("P8 UI code has no network, database or PII access", () => {
  const files = [
    ...walk(path.join(root, "components", "results")),
    ...walk(path.join(root, "app", "verify")),
    ...walk(path.join(root, "app", "results")),
    path.join(root, "lib", "results", "demo.ts"),
  ];
  assert.ok(files.length >= 6);
  const banned = /\bfetch\s*\(|supabase|createClient|createServerClient|process\.env\.[A-Z_]*(KEY|SECRET|TOKEN)|"use server"|from\s+["']@\/lib\/registration|XMLHttpRequest/i;
  const piiColumns = /date_of_birth|parent_mobile|parent_email/i;
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    assert.doesNotMatch(src, banned, `${path.relative(root, file)} touches a banned API`);
  }
});

test("verify page is noindex and sitemap excludes verify and specimens", () => {
  const verify = readFileSync(path.join(root, "app", "verify", "[code]", "page.tsx"), "utf8");
  assert.match(verify, /index:\s*false/);
  assert.match(verify, /noIndex:\s*true/);
  const sitemap = readFileSync(path.join(root, "app", "sitemap.ts"), "utf8");
  assert.doesNotMatch(sitemap, /\/verify/);
  assert.doesNotMatch(sitemap, /certificate-specimens/);
});

test("draft results migration is held, marked STOP, and not in the live migrations folder", () => {
  const held = readdirSync(path.join(root, "supabase", "held-migrations")).filter((f) => /p8_results/.test(f));
  assert.equal(held.length, 1);
  const sql = readFileSync(path.join(root, "supabase", "held-migrations", held[0]), "utf8");
  assert.match(sql.split("\n").slice(0, 12).join("\n"), /STOP/);
  assert.match(sql, /DO NOT APPLY/i);
  assert.match(sql, /rollback;\s*$/i);
  assert.doesNotMatch(sql, /\b(drop\s+table|truncate|delete\s+from)\b/i);
  assert.doesNotMatch(sql, /alter\s+table\s+(public\.)?tejas_students/i);
  const live = readdirSync(path.join(root, "supabase", "migrations")).filter((f) => /p8|results|roll_number/i.test(f));
  assert.deepEqual(live, []);
});
