import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

/**
 * Phase 7 guards: the editorial ledger covers every phase-6 draft without
 * claiming human approval; phase-7 drafts stay unapplied docs matching the
 * stored keys; Class 9/10 maths priority is honoured; inventory accounting
 * stays 250 genuine + 309 drafts + 1,691 expert queue = 2,250.
 */
type Draft = {
  testId: string;
  questionNumber: number;
  correctOption: string;
  correctText: string;
  prompt: string;
  draftExplanation: string;
  subject: string;
  family: string;
};
type LedgerEntry = { editorialStatus: string; reviewerType: string };
type CatalogTest = {
  id: string;
  subject: string;
  questions: Array<{
    number: number; prompt: string; correct: string; explanationAvailable?: boolean;
    options: Array<{ key: string; text: string }>; explanation?: string;
  }>;
};

const root = process.cwd();
const load = <T>(name: string): T => JSON.parse(readFileSync(join(root, "docs", name), "utf-8"));
const catalog = JSON.parse(readFileSync(join(root, "content/portal/catalog.json"), "utf-8")) as {
  tests: CatalogTest[];
};
const phase6 = [
  ...load<Draft[]>("phase6-explanation-drafts-maths.json"),
  ...load<Draft[]>("phase6-explanation-drafts-english.json"),
];
const phase7 = [
  ...load<Draft[]>("phase7-maths-drafts.json"),
  ...load<Draft[]>("phase7-english-drafts.json"),
];
const ledger = load<LedgerEntry[]>("phase7-editorial-ledger.json");
const allDrafts = [...phase6, ...phase7];
const byId = new Map(catalog.tests.map((t) => [t.id, t]));

test("Phase 7 ledger covers all 267 phase-6 drafts with valid editorial statuses", () => {
  assert.equal(ledger.length, 267);
  const allowed = new Set([
    "EDITORIAL_REVIEW_PASS", "EDITORIAL_REVIEW_REVISION_REQUIRED",
    "SUBJECT_EXPERT_REVIEW_REQUIRED", "ANSWER_KEY_DISCREPANCY", "AMBIGUOUS_QUESTION",
  ]);
  for (const e of ledger) {
    assert.ok(allowed.has(e.editorialStatus), e.editorialStatus);
    assert.ok(e.reviewerType.includes("NOT a human expert"));
  }
});

test("Phase 7 drafts map to real questions + stored keys but stay unapplied", () => {
  assert.equal(phase7.length, 42);
  const seen = new Set<string>();
  for (const d of phase7) {
    const key = `${d.testId}-${d.questionNumber}`;
    assert.ok(!seen.has(key), `duplicate phase-7 draft ${key}`);
    seen.add(key);
    const q = byId.get(d.testId)?.questions.find((x) => x.number === d.questionNumber);
    assert.ok(q, `missing ${key}`);
    assert.equal(q.correct, d.correctOption);
    assert.equal(q.options.find((o) => o.key === d.correctOption)?.text, d.correctText);
    assert.match(q.explanation ?? "", /^\s*See the official answer key booklet\.?\s*$/i);
    assert.ok(d.draftExplanation.length > 40);
    assert.ok(!d.draftExplanation.includes("See the official answer key"));
  }
  for (const d of phase6) assert.ok(!seen.has(`${d.testId}-${d.questionNumber}`));
});

test("Class 9/10 maths received priority coverage in Phase 7", () => {
  const maths7 = phase7.filter((d) => d.subject === "Mathematics");
  const c9c10 = maths7.filter(
    (d) => d.testId.startsWith("mat-c09") || d.testId.startsWith("mat-c10"),
  ).length;
  assert.ok(c9c10 >= 30, `Class 9/10 drafts: ${c9c10}`);
});

test("Inventory accounting: 250 genuine + 309 drafts + 1,691 expert queue = 2,250", () => {
  assert.equal(allDrafts.length, 309);
  const total = catalog.tests.reduce((n, t) => n + t.questions.length, 0);
  assert.equal(total, 2250);
  const genuine = catalog.tests
    .filter((t) => t.subject === "Future Tech")
    .reduce((n, t) => n + t.questions.length, 0);
  assert.equal(genuine, 250);
  assert.equal(250 + 309 + 1691, 2250);
});

test("Catalog publication/review state is untouched by Phase 7 drafts", () => {
  for (const t of catalog.tests as unknown as Array<{
    id: string; publicationStatus: string; reviewStatus: string;
  }>) {
    assert.equal(t.publicationStatus, "published", `${t.id} publication changed`);
    assert.equal(
      t.reviewStatus,
      "checked_awaiting_organisational_approval",
      `${t.id} review state changed`,
    );
  }
});
