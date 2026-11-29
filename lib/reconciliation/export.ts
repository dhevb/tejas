import * as XLSX from "xlsx";
import { csvLine, guardCell } from "@/lib/reconciliation/csv";
import { formatIst } from "@/lib/reconciliation/payment-rows";
import type { PaymentReconRow, ReconciliationFilters } from "@/lib/reconciliation/types";

export const RECON_EXPORT_HEADERS = [
  "Date/time (IST)",
  "Channel",
  "Reference or student id",
  "Payer",
  "Entered UTR",
  "OCR UTR",
  "Expected amount (INR)",
  "OCR amount (stored match flag; OCR figure is not saved)",
  "Beneficiary match",
  "Approval method",
  "Status",
  "Bank statement matched Y/N",
] as const;

function toCells(row: PaymentReconRow): Array<string | number> {
  return [
    formatIst(row.at),
    row.channel,
    row.reference,
    row.payer,
    row.enteredUtr,
    row.ocrUtr,
    row.expectedAmount ?? "",
    row.ocrAmount,
    row.beneficiaryMatch,
    row.approvalMethod,
    row.status,
    "", // Intentionally empty: the owner fills this after comparing with the bank statement.
  ];
}

export function paymentsToReconciliationCsv(rows: PaymentReconRow[]): string {
  const lines = [csvLine([...RECON_EXPORT_HEADERS]), ...rows.map((row) => csvLine(toCells(row)))];
  return `${lines.join("\n")}\n`;
}

export function scopeLabel(filters: ReconciliationFilters, count: number): string {
  const range = `${filters.from ?? "any"} to ${filters.to ?? "any"} (IST)`;
  return `Payments for bank reconciliation. Date range: ${range}. Channel: ${filters.channel ?? "all"}. Rows: ${count}.`;
}

export function guardedSheetCell(value: string | number): string | number {
  return typeof value === "number" ? value : guardCell(value);
}

export function aoaToSheet(aoa: Array<Array<string | number>>): XLSX.WorkSheet {
  const sheet = XLSX.utils.aoa_to_sheet(aoa.map((row) => row.map(guardedSheetCell)));
  // Force every text value to remain a plain string cell (never a formula).
  for (const key of Object.keys(sheet)) {
    if (key.startsWith("!")) continue;
    const cell = sheet[key] as XLSX.CellObject;
    if (cell.t === "s") delete (cell as { f?: string }).f;
  }
  return sheet;
}

export function paymentsToReconciliationXlsx(rows: PaymentReconRow[], filters: ReconciliationFilters): Buffer {
  const book = XLSX.utils.book_new();
  const data: Array<Array<string | number>> = [[...RECON_EXPORT_HEADERS], ...rows.map(toCells)];
  const sheet = aoaToSheet(data);
  sheet["!cols"] = RECON_EXPORT_HEADERS.map((header, index) => ({ wch: index === 3 ? 30 : Math.min(40, Math.max(14, header.length)) }));
  XLSX.utils.book_append_sheet(book, sheet, "Payments");
  const notes = aoaToSheet([
    ["Notes"],
    [scopeLabel(filters, rows.length)],
    ["Read-only report. It does not change any payment status."],
    ["No PAN, proof files or bank account numbers are included."],
    ["'Bank statement matched Y/N' is left empty for you to fill after comparing with your bank statement."],
    ["The OCR amount figure is not stored by the app; only whether it matched the expected amount."],
  ]);
  XLSX.utils.book_append_sheet(book, notes, "Notes");
  return XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
