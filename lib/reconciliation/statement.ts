import * as XLSX from "xlsx";
import { parseCsv } from "@/lib/reconciliation/csv";
import type { ParsedBankEntry, StatementParse } from "@/lib/reconciliation/types";

/**
 * Bank statement parsing (CSV / XLSX). The file is parsed in memory and never stored or logged.
 * Cell values are read as data only: no formulas are evaluated and no macros are read.
 */

export const MAX_STATEMENT_BYTES = 5 * 1024 * 1024;
export const MAX_STATEMENT_ROWS = 20000;

export class StatementError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StatementError";
  }
}

type Cell = string | number | Date | boolean | null | undefined;

const PAN_RE = /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi;
const MOBILE_RE = /(?:\+91[\s-]?)?[6-9]\d{9}\b/g;
const ACCOUNT_RE = /\b\d{9,18}\b/g;

/**
 * Scrub identifiers from free text. Public exports must not use this output —
 * prefer {@link safeBankLabel}. Kept for unit tests and defensive internal use.
 */
export function redactNarration(value: string): string {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(PAN_RE, "[redacted]")
    .replace(MOBILE_RE, "[redacted]")
    .replace(ACCOUNT_RE, "[redacted]");
}

/** Generic label for owner review / exports — never includes raw narration. */
export function safeBankLabel(rowNumber: number): string {
  return `Statement credit (row ${rowNumber})`;
}

function norm(value: Cell): string {
  return cellText(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function cellText(value: Cell): string {
  if (value == null) return "";
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : "";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    return Number.isInteger(value) ? value.toFixed(0) : String(value);
  }
  return String(value).trim();
}

/** Parse a rupee amount; returns paise (integer) or null. Handles ₹, Rs, commas, and trailing Cr/Dr. */
export function parseAmountPaise(value: Cell): { paise: number; side: "cr" | "dr" | null } | null {
  if (value == null || value instanceof Date) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? { paise: Math.round(Math.abs(value) * 100), side: value < 0 ? "dr" : null } : null;
  }
  let raw = String(value).trim();
  if (!raw) return null;
  let side: "cr" | "dr" | null = null;
  const suffix = raw.match(/\b(cr|dr)\.?$/i);
  if (suffix) {
    side = suffix[1]!.toLowerCase() as "cr" | "dr";
    raw = raw.slice(0, suffix.index).trim();
  }
  if (/^\(.*\)$/.test(raw)) {
    side = "dr";
    raw = raw.slice(1, -1);
  }
  raw = raw.replace(/₹|rs\.?|inr/gi, "").replace(/,/g, "").replace(/\s+/g, "");
  if (raw.startsWith("-")) {
    side = "dr";
    raw = raw.slice(1);
  }
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  return { paise: Math.round(Number(raw) * 100), side };
}

const MONTHS: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

export function parseStatementDate(value: Cell): string | null {
  if (value == null) return null;
  if (value instanceof Date) return Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : null;
  const raw = String(value).trim();
  let m = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/);
  if (m) {
    const year = m[3]!.length === 2 ? `20${m[3]}` : m[3]!;
    return `${year}-${m[2]!.padStart(2, "0")}-${m[1]!.padStart(2, "0")}`;
  }
  m = raw.match(/^(\d{1,2})[ /-]([A-Za-z]{3})[a-z]*[ /,-]*(\d{2,4})/);
  if (m) {
    const month = MONTHS[m[2]!.toLowerCase()];
    if (!month) return null;
    const year = m[3]!.length === 2 ? `20${m[3]}` : m[3]!;
    return `${year}-${month}-${m[1]!.padStart(2, "0")}`;
  }
  return null;
}

type Columns = {
  utr: number;
  narration: number;
  credit: number;
  debit: number;
  amount: number;
  drcr: number;
  date: number;
};

function findColumns(header: Cell[]): Columns {
  const cols: Columns = { utr: -1, narration: -1, credit: -1, debit: -1, amount: -1, drcr: -1, date: -1 };
  header.forEach((cell, index) => {
    const key = norm(cell);
    if (!key) return;
    const isUtr =
      /utr|refno|referenceno|referencenumber|chqno|chequeno|txnid|transactionid|transactionref|bankref/.test(key) ||
      key === "reference" ||
      key === "ref";
    if (isUtr && cols.utr < 0) cols.utr = index;
    else if (/(narration|description|particulars|remarks|details)/.test(key) && cols.narration < 0) cols.narration = index;
    else if (/(credit|deposit|received|cramount)/.test(key) && cols.credit < 0) cols.credit = index;
    else if (/(debit|withdrawal|dramount)/.test(key) && cols.debit < 0) cols.debit = index;
    else if (["drcr", "crdr", "creditdebit", "debitcredit", "type", "txntype", "transactiontype", "cr", "dr"].includes(key) && cols.drcr < 0) cols.drcr = index;
    else if (key.includes("amount") && cols.amount < 0) cols.amount = index;
    else if (key.includes("date") && (cols.date < 0 || key.includes("txn") || key.includes("transaction"))) cols.date = index;
  });
  return cols;
}

function headerIsUsable(cols: Columns): boolean {
  const hasAmount = cols.credit >= 0 || cols.amount >= 0;
  const hasReference = cols.utr >= 0 || cols.narration >= 0;
  return hasAmount && hasReference;
}

function tokensFrom(...values: string[]): string[] {
  const out = new Set<string>();
  for (const value of values) {
    for (const token of value.toUpperCase().split(/[^A-Z0-9]+/)) {
      if (token.length >= 6 && token.length <= 40) out.add(token);
    }
    const whole = value.toUpperCase().replace(/\s+/g, "");
    if (/^[A-Z0-9-]{6,40}$/.test(whole)) out.add(whole.replace(/-/g, ""));
  }
  return [...out];
}

function displayUtr(utrCell: string, narration: string): string {
  if (utrCell) return utrCell;
  const guess = narration.toUpperCase().split(/[^A-Z0-9]+/).find((token) => token.length >= 10 && /\d/.test(token));
  return guess ?? "";
}

function isDebitWord(value: string): boolean {
  return /^(dr|d|debit|withdrawal)\.?$/i.test(value.trim());
}

export function parseStatementTable(table: Cell[][]): StatementParse {
  if (table.length > MAX_STATEMENT_ROWS + 60) {
    throw new StatementError(`The statement has more than ${MAX_STATEMENT_ROWS} rows. Split it by month and try again.`);
  }
  let headerRow = -1;
  let cols: Columns | null = null;
  for (let index = 0; index < Math.min(table.length, 60); index += 1) {
    const candidate = findColumns(table[index] ?? []);
    if (headerIsUsable(candidate)) {
      headerRow = index;
      cols = candidate;
      break;
    }
  }
  if (!cols || headerRow < 0) {
    throw new StatementError(
      "Could not find the statement header. Expected a credit/deposit (or amount) column and a UTR/reference or narration column.",
    );
  }

  const warnings: string[] = [];
  if (cols.credit < 0 && cols.drcr < 0 && cols.debit < 0) {
    warnings.push("Single Amount column without Cr/Dr: every positive amount is treated as a credit.");
  }

  const entries: ParsedBankEntry[] = [];
  let skippedDebits = 0;
  let skippedBlank = 0;
  for (let index = headerRow + 1; index < table.length; index += 1) {
    const row = table[index] ?? [];
    if (row.every((cell) => cellText(cell) === "")) {
      skippedBlank += 1;
      continue;
    }
    let amount: { paise: number; side: "cr" | "dr" | null } | null = null;
    if (cols.credit >= 0) {
      amount = parseAmountPaise(row[cols.credit]);
      // Credit column must be a positive credit. Debit-signed / negative values are never treated as credits.
      if (!amount || amount.paise === 0 || amount.side === "dr") {
        if (amount?.side === "dr" || (cols.debit >= 0 && parseAmountPaise(row[cols.debit]))) skippedDebits += 1;
        else skippedBlank += 1;
        continue;
      }
    } else {
      amount = parseAmountPaise(row[cols.amount]);
      if (!amount || amount.paise === 0) {
        skippedBlank += 1;
        continue;
      }
      const marker = cols.drcr >= 0 ? cellText(row[cols.drcr]) : "";
      if (amount.side === "dr" || isDebitWord(marker)) {
        skippedDebits += 1;
        continue;
      }
    }
    const utrCell = cols.utr >= 0 ? cellText(row[cols.utr]) : "";
    const narrationRaw = cols.narration >= 0 ? cellText(row[cols.narration]) : "";
    const date = cols.date >= 0 ? parseStatementDate(row[cols.date]) : null;
    const rowNumber = index + 1;
    entries.push({
      rowNumber,
      date,
      utr: displayUtr(utrCell, narrationRaw),
      label: safeBankLabel(rowNumber),
      amountPaise: amount.paise,
      tokens: tokensFrom(utrCell, narrationRaw),
      rawNarration: narrationRaw,
    });
  }
  return { entries, skippedDebits, skippedBlank, headerRow: headerRow + 1, warnings };
}

export function parseStatementFile(bytes: Buffer, filename: string): StatementParse {
  if (bytes.length === 0) throw new StatementError("The statement file is empty.");
  if (bytes.length > MAX_STATEMENT_BYTES) throw new StatementError("The statement file is larger than 5 MB.");
  const lower = filename.toLowerCase();
  let table: Cell[][];
  try {
    if (lower.endsWith(".csv")) {
      table = parseCsv(bytes.toString("utf8"));
    } else if (lower.endsWith(".xlsx")) {
      const book = XLSX.read(bytes, {
        type: "buffer",
        cellDates: true,
        cellFormula: false,
        cellHTML: false,
        cellStyles: false,
        bookVBA: false,
        sheetRows: MAX_STATEMENT_ROWS + 61,
      });
      const first = book.SheetNames[0];
      const sheet = first ? book.Sheets[first] : undefined;
      if (!sheet) throw new StatementError("The workbook has no sheets.");
      table = XLSX.utils.sheet_to_json<Cell[]>(sheet, { header: 1, raw: true, defval: "", blankrows: true });
    } else {
      throw new StatementError("Upload a .csv or .xlsx bank statement.");
    }
  } catch (error) {
    if (error instanceof StatementError) throw error;
    throw new StatementError("The statement file could not be read.");
  }
  return parseStatementTable(table);
}
