import { presentFee } from "@/lib/registration/fee";
import type { RegistrationRecord } from "@/lib/registration/store";
import type { PaymentReconRow, ReconciliationFilters } from "@/lib/reconciliation/types";

/**
 * Pure mappers from stored payments to reconciliation rows. Read-only: never writes, never
 * reads PAN, proof files or bank account details.
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Format an ISO instant as `YYYY-MM-DD HH:mm:ss` in India Standard Time. Empty when invalid. */
export function formatIst(iso: string): string {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "";
  return new Date(ms + IST_OFFSET_MS).toISOString().replace("T", " ").slice(0, 19);
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateInput(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(ms) && new Date(ms).toISOString().startsWith(value);
}

function dayStartMs(day: string): number {
  return Date.parse(`${day}T00:00:00+05:30`);
}

function dayEndMs(day: string): number {
  return Date.parse(`${day}T23:59:59.999+05:30`);
}

export function registrationToReconRow(record: RegistrationRecord): PaymentReconRow {
  const individual = record.channel === "individual-registration";
  const reported = (record.payment.history ?? []).find((event) => event.status === "reported");
  const fee = presentFee(record.fee);
  const payer =
    record.payment.payerName?.trim() ||
    (individual ? record.students[0]?.fullName?.trim() : record.school.schoolName?.trim()) ||
    "";
  const amountMatch = record.payment.amountMatch;
  return {
    at: reported?.at ?? record.createdAt ?? "",
    channel: individual ? "individual" : "school",
    reference: record.reference,
    payer,
    enteredUtr: (record.payment.enteredUtr ?? record.payment.transactionReference ?? "").trim(),
    ocrUtr: (record.payment.extractedUtr ?? "").trim(),
    expectedAmount: Number.isFinite(fee.amountDue) ? fee.amountDue : null,
    ocrAmount: amountMatch == null ? "" : amountMatch ? "matched expected" : "did not match expected",
    beneficiaryMatch: record.payment.beneficiaryMatch ?? "",
    approvalMethod: record.payment.approvalMethod ?? "",
    status: record.payment.status,
  };
}

export type EbookEntitlementInput = {
  studentId: string;
  studentName: string;
  amountInr: number | null;
  status: string;
  transactionReference: string | null;
  reportedAt: string | null;
  verifiedBy: string | null;
  /** From the UTR registry when available. */
  ocrUtr?: string | null;
  registryApprovalMethod?: string | null;
};

export function ebookEntitlementToReconRow(input: EbookEntitlementInput): PaymentReconRow {
  let approvalMethod = input.registryApprovalMethod ?? "";
  if (!approvalMethod && input.verifiedBy) {
    approvalMethod = input.verifiedBy === "screenshot-ocr" ? "screenshot_ocr_automatic" : "staff";
  }
  return {
    at: input.reportedAt ?? "",
    channel: "ebook",
    reference: input.studentId,
    payer: input.studentName,
    enteredUtr: (input.transactionReference ?? "").trim(),
    ocrUtr: (input.ocrUtr ?? "").trim(),
    expectedAmount: input.amountInr,
    ocrAmount: "",
    beneficiaryMatch: "",
    approvalMethod,
    status: input.status,
  };
}

/** Filter by inclusive IST date range and channel. Rows without a usable date drop out only when a range is set. */
export function filterReconRows(rows: PaymentReconRow[], filters: ReconciliationFilters): PaymentReconRow[] {
  const from = filters.from ? dayStartMs(filters.from) : null;
  const to = filters.to ? dayEndMs(filters.to) : null;
  const channel = filters.channel && filters.channel !== "all" ? filters.channel : null;
  return rows.filter((row) => {
    if (channel && row.channel !== channel) return false;
    if (from !== null || to !== null) {
      const ms = Date.parse(row.at);
      if (!Number.isFinite(ms)) return false;
      if (from !== null && ms < from) return false;
      if (to !== null && ms > to) return false;
    }
    return true;
  });
}

export function sortReconRows(rows: PaymentReconRow[]): PaymentReconRow[] {
  return [...rows].sort((a, b) => {
    const left = Date.parse(a.at);
    const right = Date.parse(b.at);
    const l = Number.isFinite(left) ? left : 0;
    const r = Number.isFinite(right) ? right : 0;
    return l - r || a.reference.localeCompare(b.reference);
  });
}

export type FilterParseResult =
  | { ok: true; filters: ReconciliationFilters }
  | { ok: false; error: string };

/** Validate query/form filter values shared by both API routes. */
export function parseFilters(input: { from?: string | null; to?: string | null; channel?: string | null }): FilterParseResult {
  const from = input.from?.trim() || undefined;
  const to = input.to?.trim() || undefined;
  const channel = input.channel?.trim() || undefined;
  if (from && !isValidDateInput(from)) return { ok: false, error: "From date must be YYYY-MM-DD." };
  if (to && !isValidDateInput(to)) return { ok: false, error: "To date must be YYYY-MM-DD." };
  if (from && to && from > to) return { ok: false, error: "From date must not be after To date." };
  if (channel && channel !== "all" && channel !== "school" && channel !== "individual" && channel !== "ebook") {
    return { ok: false, error: "Channel must be school, individual, ebook or all." };
  }
  return { ok: true, filters: { from, to, channel: (channel as ReconciliationFilters["channel"]) ?? "all" } };
}
