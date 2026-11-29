import * as XLSX from "xlsx";
import { csvLine } from "@/lib/reconciliation/csv";
import { aoaToSheet } from "@/lib/reconciliation/export";
import { formatIst } from "@/lib/reconciliation/payment-rows";
import type { BankEntry, PaymentReconRow, ReconciliationResult } from "@/lib/reconciliation/types";

const APP_HEADERS = ["Date/time (IST)", "Channel", "Reference or student id", "Payer", "Entered UTR", "OCR UTR", "Expected amount (INR)", "App status"];
const BANK_HEADERS = ["Bank row", "Bank date", "Bank UTR/reference", "Bank amount (INR)", "Bank narration"];

function appCells(row: PaymentReconRow): Array<string | number> {
  return [formatIst(row.at), row.channel, row.reference, row.payer, row.enteredUtr, row.ocrUtr, row.expectedAmount ?? "", row.status];
}

function bankCells(entry: BankEntry): Array<string | number> {
  return [entry.rowNumber, entry.date ?? "", entry.utr, entry.amountPaise / 100, entry.narration];
}

export function reconciliationToCsv(result: ReconciliationResult): string {
  const header = ["List", ...APP_HEADERS, ...BANK_HEADERS, "Note"];
  const blankApp = APP_HEADERS.map(() => "");
  const blankBank = BANK_HEADERS.map(() => "");
  const lines = [csvLine(header)];
  for (const pair of result.matched) lines.push(csvLine(["Matched", ...appCells(pair.app), ...bankCells(pair.bank), ""]));
  for (const item of result.inAppNotInBank) lines.push(csvLine(["In app, not in bank", ...appCells(item.app), ...blankBank, item.note]));
  for (const item of result.inBankNotInApp) lines.push(csvLine(["In bank, not in app", ...blankApp, ...bankCells(item.bank), item.note]));
  return `${lines.join("\n")}\n`;
}

export function reconciliationToXlsx(result: ReconciliationResult): Buffer {
  const book = XLSX.utils.book_new();
  const s = result.summary;
  XLSX.utils.book_append_sheet(
    book,
    aoaToSheet([
      ["Bank reconciliation summary"],
      ["App payments compared (with a UTR)", s.appRowsCompared],
      ["App payments without a UTR (not compared)", s.appRowsWithoutUtr],
      ["Bank credits in statement", s.bankCredits],
      ["Bank debits skipped", s.skippedDebits],
      ["Matched (UTR + amount)", s.matched],
      ["In app, not in bank", s.inAppNotInBank],
      ["In bank, not in app", s.inBankNotInApp],
      ["Read-only report. No payment status was changed."],
    ]),
    "Summary",
  );
  XLSX.utils.book_append_sheet(
    book,
    aoaToSheet([[...APP_HEADERS, ...BANK_HEADERS], ...result.matched.map((pair) => [...appCells(pair.app), ...bankCells(pair.bank)])]),
    "Matched",
  );
  XLSX.utils.book_append_sheet(
    book,
    aoaToSheet([[...APP_HEADERS, "Note"], ...result.inAppNotInBank.map((item) => [...appCells(item.app), item.note])]),
    "In app not in bank",
  );
  XLSX.utils.book_append_sheet(
    book,
    aoaToSheet([[...BANK_HEADERS, "Note"], ...result.inBankNotInApp.map((item) => [...bankCells(item.bank), item.note])]),
    "In bank not in app",
  );
  return XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
