#!/usr/bin/env node
/**
 * TEJAS P6 catalog quality fixes (idempotent, safe to re-run).
 *
 * 1. English and Mathematics questions whose explanation is only the placeholder
 *    "See the official answer key booklet." get explanationAvailable:false
 *    (question level), and the test is marked explanationAvailable:false when any
 *    of its questions has no real explanation. Future Tech is never touched.
 * 2. Zero-denominator distractors in the Mathematics mocks are replaced. The
 *    answer key (correct / correctCompact / correctExplanationRow) is not changed.
 *
 * reviewStatus / publicationStatus are never modified (owner approval = TODO(owner)).
 *
 * Usage: node scripts/apply-p6-mock-quality-fixes.mjs [--check]
 */

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = path.join(ROOT, "content", "portal", "catalog.json");
const CHECK = process.argv.includes("--check");

const PLACEHOLDER = /^\s*See the official answer key booklet\.?\s*$/i;

/** testId -> question number -> option key -> { from, to } */
const OPTION_FIXES = [
  { testId: "mat-c03-mt03", number: 12, key: "D", from: "4/0", to: "4/20" },
  { testId: "mat-c04-mt04", number: 14, key: "D", from: "5/0", to: "4/11" },
];

function main() {
  const raw = readFileSync(CATALOG_PATH, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const catalog = JSON.parse(raw);
  let flagChanges = 0;
  let optionChanges = 0;

  for (const test of catalog.tests) {
    if (test.subject !== "English" && test.subject !== "Mathematics") continue;
    for (const question of test.questions) {
      if (PLACEHOLDER.test(question.explanation ?? "") && question.explanationAvailable !== false) {
        question.explanationAvailable = false;
        flagChanges += 1;
      }
    }
    const allExplained = test.questions.every((question) => question.explanationAvailable !== false);
    if (!allExplained && test.explanationAvailable !== false) {
      test.explanationAvailable = false;
      flagChanges += 1;
    }
  }

  for (const fix of OPTION_FIXES) {
    const test = catalog.tests.find((item) => item.id === fix.testId);
    const question = test?.questions.find((item) => item.number === fix.number);
    const option = question?.options.find((item) => item.key === fix.key);
    if (!option) throw new Error(`Cannot find ${fix.testId} Q${fix.number} option ${fix.key}.`);
    if (option.text === fix.from) {
      option.text = fix.to;
      optionChanges += 1;
    } else if (option.text !== fix.to) {
      throw new Error(`${fix.testId} Q${fix.number} option ${fix.key} is "${option.text}", expected "${fix.from}" or "${fix.to}".`);
    }
  }

  console.log(`explanationAvailable flags changed: ${flagChanges}; options fixed: ${optionChanges}`);
  if (!flagChanges && !optionChanges) return;
  if (CHECK) {
    console.error("catalog.json is out of date. Run: node scripts/apply-p6-mock-quality-fixes.mjs");
    process.exit(1);
  }
  let out = `${JSON.stringify(catalog, null, 2)}\n`;
  if (eol === "\r\n") out = out.replace(/\n/g, "\r\n");
  writeFileSync(CATALOG_PATH, out, "utf8");
  console.log("catalog.json updated.");
}

main();
