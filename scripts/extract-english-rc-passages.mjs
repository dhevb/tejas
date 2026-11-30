#!/usr/bin/env node
/**
 * Extract the Section C reading-comprehension passage of every English mock test
 * from content/portal/sources/eng-class-NN-mocks.docx and store it on the matching
 * English test in content/portal/catalog.json as `passage: { title, text }`.
 *
 * - Source text is copied verbatim (whitespace-normalised only). Nothing is invented.
 * - Idempotent: running twice gives a byte-identical catalog. The catalog is only
 *   rewritten when a passage actually changes.
 * - Touches ONLY the `passage` property of English tests. Questions, answers,
 *   review/publication status and every other test are left untouched.
 * - Dependency-free: reads the .docx (zip) with node:zlib.
 *
 * Usage:
 *   node scripts/extract-english-rc-passages.mjs           # write catalog.json if needed
 *   node scripts/extract-english-rc-passages.mjs --check   # exit 1 if catalog is out of date
 *   node scripts/extract-english-rc-passages.mjs --dry-run # print summary, write nothing
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = path.join(ROOT, "content", "portal", "sources");
const CATALOG_PATH = path.join(ROOT, "content", "portal", "catalog.json");

const args = new Set(process.argv.slice(2));
const CHECK = args.has("--check");
const DRY = args.has("--dry-run");

/** Minimal zip reader: returns the uncompressed bytes of one entry. */
export function readZipEntry(buffer, wanted) {
  let eocd = -1;
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i -= 1) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("Not a zip file (no end-of-central-directory record).");
  const count = buffer.readUInt16LE(eocd + 10);
  let offset = buffer.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error("Corrupt zip central directory.");
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    if (name === wanted) {
      const localNameLength = buffer.readUInt16LE(localOffset + 26);
      const localExtraLength = buffer.readUInt16LE(localOffset + 28);
      const start = localOffset + 30 + localNameLength + localExtraLength;
      const data = buffer.subarray(start, start + compressedSize);
      if (method === 0) return Buffer.from(data);
      if (method === 8) return inflateRawSync(data);
      throw new Error(`Unsupported zip compression method ${method}.`);
    }
    offset += 46 + nameLength + extraLength + commentLength;
  }
  throw new Error(`Zip entry ${wanted} not found.`);
}

function decodeXml(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/g, "&");
}

/** Non-empty paragraph strings of a .docx, in document order. */
export function docxParagraphs(file) {
  const xml = readZipEntry(readFileSync(file), "word/document.xml").toString("utf8");
  const lines = [];
  for (const match of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
    let text = "";
    for (const run of match[0].matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>/g)) {
      if (run[1] !== undefined) text += decodeXml(run[1]);
      else if (run[0].startsWith("<w:tab")) text += " ";
      else text += "\n";
    }
    text = text.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
    if (text) lines.push(text);
  }
  return lines;
}

const TEST_HEADER_RE = /^Class\s+(\d+)\s+[–-]\s+Mock Test\s+(\d+)$/i;
const SECTION_C_RE = /^Section C\b/i;
const FIRST_QUESTION_RE = /\(Questions?\s+(\d+)\s*[–-]\s*(\d+)\)/i;
const INSTRUCTION_RE = /^Read (the|this) (passage|poem|text|story|extract)\b/i;

/**
 * Returns Map<mockNumber, { title, text }> for one English mocks booklet.
 * Only the first Section C block per mock is used (the answer-key tables later in
 * the file never start a line with "Section C").
 */
export function extractPassages(lines, label) {
  const passages = new Map();
  let mock = 0;
  let occurrence = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const header = TEST_HEADER_RE.exec(lines[i]);
    if (header) {
      mock = Number(header[2]);
      continue;
    }
    if (!SECTION_C_RE.test(lines[i])) continue;
    occurrence += 1;
    const firstQuestion = Number(FIRST_QUESTION_RE.exec(lines[i])?.[1] ?? 23);
    const questionRe = new RegExp(`^${firstQuestion}\\.\\s`);
    const body = [];
    let j = i + 1;
    for (; j < lines.length; j += 1) {
      if (questionRe.test(lines[j])) break;
      if (/^Section\s+[A-Z]\b/i.test(lines[j]) || TEST_HEADER_RE.test(lines[j])) break;
      body.push(lines[j]);
    }
    if (j >= lines.length || !questionRe.test(lines[j])) {
      throw new Error(`${label}: Section C block #${occurrence} has no Q${firstQuestion} after the passage.`);
    }
    const content = body.filter((line) => !INSTRUCTION_RE.test(line));
    if (content.length < 2) {
      throw new Error(`${label}: Section C block #${occurrence} has no readable title and passage text.`);
    }
    const [title, ...rest] = content;
    const key = mock || occurrence;
    if (passages.has(key)) throw new Error(`${label}: more than one Section C block for mock ${key}.`);
    passages.set(key, { title: title.trim(), text: rest.join("\n\n").trim() });
  }
  return passages;
}

function hasSectionC(test) {
  return test.questions.some((question) => /^Section C\b/i.test(question.section));
}

function withPassage(test, passage) {
  if ("passage" in test) {
    test.passage = passage;
    return test;
  }
  const next = {};
  for (const [key, value] of Object.entries(test)) {
    if (key === "questions") next.passage = passage;
    next[key] = value;
  }
  if (!("passage" in next)) next.passage = passage;
  return next;
}

function main() {
  const raw = readFileSync(CATALOG_PATH, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const catalog = JSON.parse(raw);
  const bySource = new Map();
  let changed = 0;
  let unchanged = 0;
  const problems = [];

  catalog.tests = catalog.tests.map((test) => {
    if (test.streamId !== "english" && test.subject !== "English") return test;
    if (!hasSectionC(test)) return test;
    const file = path.join(SOURCE_DIR, test.sourceFilename);
    if (!existsSync(file)) {
      problems.push(`${test.id}: source ${test.sourceFilename} is missing`);
      return test;
    }
    if (!bySource.has(file)) {
      try {
        bySource.set(file, extractPassages(docxParagraphs(file), test.sourceFilename));
      } catch (error) {
        problems.push(error instanceof Error ? error.message : String(error));
        bySource.set(file, new Map());
      }
    }
    const passage = bySource.get(file).get(test.number);
    if (!passage || !passage.title || !passage.text) {
      problems.push(`${test.id}: no passage found for mock ${test.number} in ${test.sourceFilename}`);
      return test;
    }
    if (JSON.stringify(test.passage) === JSON.stringify(passage)) {
      unchanged += 1;
      return test;
    }
    changed += 1;
    return withPassage(test, passage);
  });

  const english = catalog.tests.filter((test) => (test.streamId === "english" || test.subject === "English") && hasSectionC(test));
  console.log(`English tests with Section C: ${english.length}; passages updated: ${changed}; already current: ${unchanged}`);
  if (problems.length) {
    for (const problem of problems) console.error(`PROBLEM: ${problem}`);
    process.exit(2);
  }
  if (CHECK) {
    if (changed) {
      console.error("catalog.json is out of date. Run: node scripts/extract-english-rc-passages.mjs");
      process.exit(1);
    }
    return;
  }
  if (!changed || DRY) {
    if (DRY) console.log("Dry run: catalog.json not written.");
    return;
  }
  let out = `${JSON.stringify(catalog, null, 2)}\n`;
  if (eol === "\r\n") out = out.replace(/\n/g, "\r\n");
  writeFileSync(CATALOG_PATH, out, "utf8");
  console.log("catalog.json updated.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
