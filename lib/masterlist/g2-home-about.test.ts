import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { olympiadEventJsonLd } from "../seo/json-ld";

const read = (path: string) => readFileSync(path, "utf8");

test("B1/B3/B5/B6: homepage copy follows the Master List", () => {
  const home = read("features/home/HomeLanding.tsx");
  assert.equal(home.includes("does not start a test"), false);
  assert.equal(home.includes("An online examination engine is not open"), false);
  assert.equal(home.includes("does not promise a rank"), false);
  assert.equal(home.includes("Printed books"), false);
  assert.match(home, /Registration closed on 1 December 2026, 1:00 PM IST/);
  assert.match(home, /90 online mock tests \(5 per e-book\) are in the student portal/);
});

test("B2/B4/B10: exam-day box, school CTA and H1 are present", () => {
  const home = read("features/home/HomeLanding.tsx");
  assert.match(home, /id="exam-day"/);
  assert.match(home, /Mathematics — 9 December 2026/);
  assert.match(home, /OMR 10 minutes \+ answering 50 minutes/);
  assert.match(home, /pending payment proof\? Upload it from your confirmation page/);
  assert.match(home, /Exam instructions for schools/);
  assert.match(home, /TEJAS Olympiad 2026–27 — Find your spark/);
});

test("B8/B9: homepage is revalidated and carries three Event objects", () => {
  const page = read("app/page.tsx");
  assert.match(page, /export const revalidate = 300/);
  assert.equal(page.includes("force-dynamic"), false);
  assert.match(page, /title: "TEJAS Olympiad 2026–27/);
  const event = olympiadEventJsonLd({
    name: "TEJAS Mathematics Olympiad 2026–27",
    startDate: "2026-12-09",
    classes: "Classes 3–10",
    url: "https://tejas.dhe.org.in/olympiads/mathematics",
  });
  assert.equal(event["@type"], "Event");
  assert.equal(event.startDate, "2026-12-09");
  assert.match(event.eventAttendanceMode, /OfflineEventAttendanceMode/);
  assert.equal(event.location.name, "Participating schools");
});

test("C1-C8: About page uses factual cycle copy without invented claims", () => {
  const about = read("app/about/page.tsx");
  assert.equal(about.includes("Standalone. Long-term. National."), false);
  assert.equal(about.includes("Secure Technology-Enabled Exams"), false);
  assert.equal(about.includes("Innovation & Entrepreneurship"), false);
  assert.equal(about.includes("Printed books"), false);
  assert.match(about, /Offline OMR exams at your school/);
  assert.match(about, /1st DHE English Olympiad/);
  assert.match(about, /Results[\s\S]*12 January 2027/);
  assert.match(about, /E-book access is ₹49 per stream \(subject\)/);
  assert.match(about, /"@type": "AboutPage"/);
  assert.equal(about.includes("~140 schools"), false);
  assert.equal(about.includes("Sonu Agnihotri"), false);
});
