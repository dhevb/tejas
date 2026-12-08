import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  isOlympiadRegistrationOpen,
  REGISTRATION_CLOSED_MESSAGE,
  REGISTRATION_CUTOFF_AT_ISO,
  registrationCutoffMs,
} from "./registration-window";

test("registration cutoff is 1:00 PM IST on 1 December 2026", () => {
  assert.equal(REGISTRATION_CUTOFF_AT_ISO, "2026-12-01T13:00:00+05:30");
  assert.equal(REGISTRATION_CLOSED_MESSAGE, "Registration is now closed.");
  assert.equal(registrationCutoffMs(), Date.parse("2026-12-01T13:00:00+05:30"));
});

test("registration is open before the IST cutoff and closed at/after it", () => {
  const openInstant = Date.parse("2026-12-01T12:59:59+05:30");
  const closedInstant = Date.parse("2026-12-01T13:00:00+05:30");
  const laterInstant = Date.parse("2026-12-01T13:00:01+05:30");
  assert.equal(isOlympiadRegistrationOpen(openInstant), true);
  assert.equal(isOlympiadRegistrationOpen(closedInstant), false);
  assert.equal(isOlympiadRegistrationOpen(laterInstant), false);
});

test("UTC equivalents of the IST cutoff are rejected", () => {
  // 1:00 PM IST = 07:30 UTC
  assert.equal(isOlympiadRegistrationOpen(Date.parse("2026-12-01T07:29:59.999Z")), true);
  assert.equal(isOlympiadRegistrationOpen(Date.parse("2026-12-01T07:30:00.000Z")), false);
});

test("TEJAS_REGISTRATION_WINDOW override forces open or closed for tests", () => {
  const previous = process.env.TEJAS_REGISTRATION_WINDOW;
  try {
    process.env.TEJAS_REGISTRATION_WINDOW = "open";
    assert.equal(isOlympiadRegistrationOpen(Date.parse("2026-12-01T13:00:00+05:30")), true);
    process.env.TEJAS_REGISTRATION_WINDOW = "closed";
    assert.equal(isOlympiadRegistrationOpen(Date.parse("2026-12-01T12:00:00+05:30")), false);
  } finally {
    if (previous === undefined) delete process.env.TEJAS_REGISTRATION_WINDOW;
    else process.env.TEJAS_REGISTRATION_WINDOW = previous;
  }
});

test("closed registration is the first rendered label, and results stay a date-only placeholder", () => {
  const hook = readFileSync("components/registration/useRegistrationOpen.ts", "utf8");
  assert.match(hook, /isOlympiadRegistrationOpen\(\)/);
  assert.equal(hook.includes("useState(true)"), false);
  assert.equal(hook.includes('setOpen(true)'), false);
  const navbar = readFileSync("components/layout/TejasNavbar.tsx", "utf8");
  assert.match(navbar, /registration\.open \? "Register Now" : "Student portal"/);
  const results = readFileSync("app/results/page.tsx", "utf8");
  assert.match(results, /RESULT_PAGE_SENTENCE/);
  assert.match(results, /have not been published/);
  assert.equal(/national top|overall 1st|gold medal/i.test(results), false);
  const footer = readFileSync("config/navigation.ts", "utf8");
  assert.match(footer, /label: "Results", href: "\/results"/);
  const sitemap = readFileSync("app/sitemap.ts", "utf8");
  assert.match(sitemap, /"\/results"/);
});
