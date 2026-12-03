import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { footerNav, mainNav } from "../../config/navigation";
import { createMetadata } from "../../config/seo";

const read = (path: string) => readFileSync(path, "utf8");

test("A1: registration state is decided on the server, never polled by the client", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /isOlympiadRegistrationOpen\(\)/);
  assert.match(layout, /<TejasNavbar registrationOpen=\{registrationOpen\} \/>/);
  assert.equal(existsSync("components/registration/useRegistrationOpen.ts"), false);
  for (const file of ["components/layout/TejasNavbar.tsx", "components/shared/FloatingCTA.tsx"]) {
    const source = read(file);
    assert.equal(source.includes("/api/register/status"), false, `${file} must not poll the status API`);
    assert.equal(source.includes("useRegistrationOpen"), false, `${file} must not use the old polling hook`);
  }
});

test("A3/A4: navbar shows a visible Login label and mobile mega-menu children", () => {
  const navbar = read("components/layout/TejasNavbar.tsx");
  assert.match(navbar, /<span>Login<\/span>/);
  assert.match(navbar, /aria-controls="mobile-nav-menu"/);
  assert.match(navbar, /aria-controls=\{panelId\}/);
  assert.match(navbar, /document\.body\.style\.overflow = "hidden"/);
  assert.match(navbar, /event\.key === "Escape"/);
});

test("A5: mega menu supports Escape, outside click, aria-controls and focus", () => {
  const mega = read("components/layout/MegaMenu.tsx");
  assert.match(mega, /aria-controls=\{panelId\}/);
  assert.match(mega, /id=\{panelId\}/);
  assert.match(mega, /event\.key === "Escape"/);
  assert.match(mega, /mousedown/);
  assert.match(mega, /data-mega-panel/);
});

test("A6: the unavailable search placeholder is gone", () => {
  assert.equal(existsSync("components/shared/SearchBox.tsx"), false);
  assert.equal(read("components/layout/TejasNavbar.tsx").includes("SearchBox"), false);
});

test("A2/A7/A8: navigation labels and targets follow the Master List", () => {
  const schools = mainNav.find((item) => item.label === "Schools");
  assert.equal(schools?.href, "/schools");
  const flat: { label: string; href: string; description?: string }[] = [];
  for (const item of mainNav) {
    flat.push(item);
    for (const section of item.megaMenu ?? []) flat.push(...section.items);
  }
  assert.equal(flat.some((item) => (item.description ?? "").includes("Not part of 2026")), false);
  assert.equal(flat.find((item) => item.label === "Mock Tests")?.href, "/learn");
  assert.equal(flat.some((item) => item.label === "All Olympiads"), true);
});

test("A9: footer links are unique per column and include the new pages", () => {
  for (const [column, links] of Object.entries(footerNav)) {
    const labels = links.map((link) => link.label);
    assert.equal(new Set(labels).size, labels.length, `${column} column has duplicate labels`);
  }
  const all = Object.values(footerNav).flat();
  for (const href of ["/results", "/privacy", "/terms", "/refund-policy", "/schools/register/individual"]) {
    assert.equal(all.some((link) => link.href === href), true, `footer links ${href}`);
  }
  assert.equal(all.filter((link) => link.label === "School registration").length, 1);
  assert.equal(all.filter((link) => link.label === "Contact").length, 1);
});

test("A10/A16: SEO defaults use the approved description and no Hindi alternate", () => {
  const meta = createMetadata({});
  assert.match(String(meta.description), /TEJAS Olympiad 2026–27 by DHE/);
  assert.equal(String(meta.description).includes("National Talent Development Ecosystem"), false);
  assert.equal(String(meta.description).includes("scholarships"), false);
  const languages = (meta.alternates as { languages?: Record<string, string> } | undefined)?.languages ?? {};
  assert.equal("hi" in languages, false);
});

test("A13/O4: legal and results pages exist as drafts without visible TODO markers", () => {
  for (const route of ["privacy", "terms", "refund-policy", "results"]) {
    const file = `app/${route}/page.tsx`;
    assert.equal(existsSync(file), true, `${file} exists`);
    assert.equal(read(file).includes("TODO(owner)"), false, `${file} shows no TODO text`);
  }
  assert.match(read("app/results/page.tsx"), /12 January 2027/);
  assert.match(read("app/privacy/page.tsx"), /Draft — under review/);
});

test("A14/A17: large buttons use h-14 and current-cycle copy has no printed books", () => {
  assert.match(read("components/ui/button.tsx"), /lg: "h-14 /);
  assert.equal(read("content/current-cycle.ts").includes("Printed books"), false);
});
