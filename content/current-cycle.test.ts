import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { currentCycle, registrationOpenStatusDetail, registrationOpenStatusLabel, registrationRemainsOpen, REGISTRATION_CLOSES_LABEL, REGISTRATION_CLOSES_ON, REGISTRATION_CLOSES_SHORT, REGISTRATION_OPENS_ON, RESULT_ANNOUNCEMENT_ON, RESULT_PAGE_SENTENCE } from "./current-cycle";

const ROOTS = ["app", "components", "content", "data", "features"];

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(full));
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith(".test.ts")) files.push(full);
  }
  return files;
}

test("current registration and result dates use the approved values", () => {
  assert.equal(REGISTRATION_OPENS_ON, "2026-11-03");
  assert.equal(REGISTRATION_CLOSES_ON, "2026-11-30");
  assert.equal(REGISTRATION_CLOSES_SHORT, "30 Nov");
  assert.equal(REGISTRATION_CLOSES_LABEL, "30 November 2026");
  assert.equal(RESULT_ANNOUNCEMENT_ON, "2027-01-12");
  assert.match(currentCycle.registrationStatus.en, /1:00 PM IST on 1 December 2026/);
  assert.match(currentCycle.registrationStatus.hi, /1 दिसंबर 2026/);
  assert.equal(currentCycle.felicitation.en, "Results to be declared on 12 January 2027");
  assert.equal(RESULT_PAGE_SENTENCE, "Results to be declared on 12 January 2027");
  assert.match(currentCycle.felicitation.hi, /12 जनवरी 2027/);
  assert.match(currentCycle.fee.en, /₹150/);
  assert.match(currentCycle.fee.en, /₹49/);
});

test("public UI copy does not claim registration closes on 30 November", () => {
  const banned = [
    "closes on 30 November",
    "Closes 30 November",
    "Registration closes",
    "registration closes",
    "Last registration day",
    "from 3 to 30 November 2026",
    "from 3 November 2026 to 30 November 2026",
    "3–30 November 2026",
    "Register between 3 and 30 November",
  ];
  const hits: string[] = [];
  for (const root of ROOTS) {
    for (const file of sourceFiles(root)) {
      const norm = file.replace(/\\/g, "/");
      if (norm.endsWith("content/current-cycle.ts")) continue;
      const source = readFileSync(file, "utf8");
      // Brochure/invitation descriptions may mention the originally printed window.
      if (norm.endsWith("app/documents/page.tsx")) {
        for (const phrase of banned) {
          if (phrase === "3–30 November 2026") continue;
          if (source.includes(phrase)) hits.push(`${file}: ${phrase}`);
        }
        continue;
      }
      for (const phrase of banned) {
        if (source.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("public source does not keep the retired deadline or the February 2027 result sentence", () => {
  const retired = ["20 November 2026", "20 Nov", "20th November", "2026-11-20", "3–20 November", "February 2027", "फरवरी 2027", "20 नवंबर 2026", "Results are declared"];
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

test("active Olympiad streams stay active and the other streams stay coming soon", () => {
  const active = ["english", "mathematics", "technology"];
  const comingSoon = ["science", "hindi", "sanskrit", "general-knowledge", "ai", "coding", "innovation"];
  for (const slug of active) {
    const source = readFileSync(`content/olympiads/${slug}.ts`, "utf8");
    assert.match(source, /status:\s*"active"/);
    assert.equal(source.includes('status: "coming-soon"'), false);
  }
  const upcoming = readFileSync("content/olympiads/coming-soon.ts", "utf8");
  assert.equal(upcoming.includes('status: "coming-soon"'), true);
  for (const slug of comingSoon) {
    assert.match(upcoming, new RegExp(`slug:\\s*"${slug}"`));
  }
  assert.equal(upcoming.includes('status: "active"'), false);
});

test("the three Olympiad pages show the closed registration status after the cutoff", () => {
  const afterCutoff = new Date("2026-12-06T12:00:00+05:30");
  assert.equal(registrationRemainsOpen(afterCutoff), false);
  assert.equal(registrationOpenStatusLabel(afterCutoff), "Registration is now closed.");
  assert.equal(
    registrationOpenStatusDetail(afterCutoff),
    "Registration opened on 3 November 2026 and closed at 1:00 PM IST on 1 December 2026.",
  );
  const portal = readFileSync("components/olympiads/OlympiadPortal.tsx", "utf8");
  assert.equal(portal.includes("Closing instructions will be issued separately"), false);
  assert.equal(portal.includes(">Remains open<"), false);
  assert.match(portal, /registrationRemainsOpen\(\)/);
  assert.match(portal, /registrationOpen \? "Remains open" : "Closed"/);
  assert.match(portal, /registrationOpenStatusDetail\(\)/);
  for (const file of ["content/olympiads/english.ts", "content/olympiads/mathematics.ts", "content/olympiads/technology.ts"]) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("अभी खुला"), false);
    assert.equal(source.includes("3–30 नवंबर"), false);
    assert.match(source, /closed at 1:00 PM IST on 1 December 2026/);
    assert.match(source, /1 दिसंबर 2026 दोपहर 1:00 IST पर बंद हो गया/);
    assert.match(source, /registration opens[\s\S]{0,160}status: "completed"/);
    assert.match(source, /examination[\s\S]{0,120}status: "upcoming"/);
  }
  assert.match(readFileSync("content/olympiads/english.ts", "utf8"), /New school registrations are closed/);
  assert.match(readFileSync("data/faq.ts", "utf8"), /closed at 1:00 PM IST on 1 December 2026/);
});

test("the three Olympiad pages use the result sentence and do not publish a syllabus", () => {
  const portal = readFileSync("components/olympiads/OlympiadPortal.tsx", "utf8");
  const form = readFileSync("app/schools/register/school-registration-form.tsx", "utf8");
  assert.equal(RESULT_PAGE_SENTENCE, "Results to be declared on 12 January 2027");
  assert.match(portal, /RESULT_PAGE_SENTENCE/);
  assert.equal(portal.includes('id="syllabus"'), false);
  assert.match(portal, /href=\{`\/syllabus\/\$\{olympiad\.slug\}`\}>Syllabus</);
  for (const file of ["content/olympiads/english.ts", "content/olympiads/mathematics.ts", "content/olympiads/technology.ts"]) {
    const source = readFileSync(file, "utf8");
    assert.match(source, /syllabus:\s*\[\]/);
    assert.equal(source.includes("Is the syllabus"), false);
  }
  assert.match(readFileSync("content/olympiads/english.ts", "utf8"), /Classes 3–10/);
  assert.match(readFileSync("content/olympiads/mathematics.ts", "utf8"), /Classes 3–10/);
  assert.match(readFileSync("content/olympiads/technology.ts", "utf8"), /Classes 6–10/);
  assert.match(readFileSync("data/faq.ts", "utf8"), /Results to be declared on 12 January 2027/);
  assert.match(readFileSync("data/faq.ts", "utf8"), /Enter one PAN on the school form/);
  assert.match(form, /If a student participates in two or more TEJAS streams, enter the student&apos;s details separately for each stream in separate rows\. Each stream entry will be considered a separate registration, and the registration fee will be charged separately for each stream\./);
});

test("phone and WhatsApp use the same approved 790 number", () => {
  assert.equal(currentCycle.phones.length, 1);
  const phone = currentCycle.phones[0];
  assert.equal(phone.display, "+91 79034 31900");
  assert.equal(phone.tel, "+917903431900");
  assert.equal(phone.whatsapp, "https://wa.me/917903431900");
  assert.equal(currentCycle.convener.phoneDisplay, phone.display);
  assert.equal(currentCycle.convener.phoneTel, phone.tel);

  const retired = ["99886", "90588", "919988690588"];
  const hits: string[] = [];
  const roots = [...ROOTS, "lib/seo"];
  for (const root of roots) {
    for (const file of sourceFiles(root)) {
      const source = readFileSync(file, "utf8");
      for (const phrase of retired) {
        if (source.includes(phrase)) hits.push(`${file}: ${phrase}`);
      }
      const links = source.match(/https:\/\/wa\.me\/[0-9]+/g) ?? [];
      for (const link of links) {
        if (link !== phone.whatsapp) hits.push(`${file}: ${link}`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test("current programme names stay TEJAS while the 2025 English Olympiad name is kept", () => {
  const current = readFileSync("content/current-cycle.ts", "utf8");
  assert.match(current, /1st DHE English Olympiad/);
  assert.match(current, /TEJAS Olympiad 2026–27/);
  const streams = readFileSync("lib/registration/schema.ts", "utf8");
  assert.match(streams, /TEJAS English/);
  assert.match(streams, /TEJAS Mathematics/);
  assert.match(streams, /TEJAS Future Tech/);
  assert.match(streams, /PREVIOUS_OLYMPIAD_NAME = "1st DHE English Olympiad"/);
});

test("current-cycle public copy drops printed-book offers, unsupported awards, and the ecosystem slogan", () => {
  assert.match(currentCycle.fee.en, /Printed-book orders are not offered/);
  assert.match(currentCycle.fee.en, /₹49/);
  const home = readFileSync("features/home/HomeLanding.tsx", "utf8");
  const about = readFileSync("app/about/page.tsx", "utf8");
  assert.match(home, /Printed-book orders are not offered/);
  assert.equal(home.includes("Printed books and the ₹49 e-book are separate payments"), false);
  assert.equal(about.includes("Printed books and the ₹49 e-book are separate payments"), false);

  for (const file of ["content/olympiads/english.ts", "content/olympiads/mathematics.ts", "content/olympiads/technology.ts"]) {
    const source = readFileSync(file, "utf8");
    assert.equal(source.includes("National Top Achievers"), false, file);
    assert.equal(source.includes("QR verification"), false, file);
    assert.equal(source.includes("verification QR"), false, file);
    assert.equal(/admit card/i.test(source), false, file);
    assert.equal(source.includes("Levels B–E for current"), false, file);
  }
  assert.match(readFileSync("content/olympiads/technology.ts", "utf8"), /both Book 1 and Book 2/);
  assert.equal(readFileSync("content/olympiads/mathematics.ts", "utf8").includes("NCERT Mathematics"), false);

  const seo = readFileSync("config/seo.ts", "utf8");
  const footer = readFileSync("components/layout/TejasFooter.tsx", "utf8");
  const contact = readFileSync("app/contact/page.tsx", "utf8");
  assert.equal(seo.includes("Talent Development Ecosystem"), false);
  assert.equal(footer.includes("Talent Development Ecosystem"), false);
  assert.equal(contact.includes("Talent Development Ecosystem"), false);

  const accordion = readFileSync("components/ui/accordion.tsx", "utf8");
  assert.match(accordion, /<p className="pb-5/);
  assert.equal(accordion.includes("isOpen &&"), false);
  assert.match(readFileSync("app/sitemap.ts", "utf8"), /"\/syllabus\/technology"/);
  const llms = readFileSync("public/llms.txt", "utf8");
  assert.match(llms, /Book 1 and Book 2/);
  assert.equal(llms.includes("/privacy"), false);
  assert.equal(llms.includes("/refund-policy"), false);
});
