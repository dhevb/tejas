import { ebookUtrOwner } from "@/lib/portal/utr-payment-recovery";

/**
 * Owner payment-operations queue shaping (Learning Staff remediation Phase B).
 * Pure helpers: filtering, search, sorting, pagination, duplicate-UTR flags,
 * legacy-evidence detection and CSV building. No storage access here.
 */

export type StaffPaymentStatus = "unpaid" | "reported" | "verified" | "rejected";

export type StaffPaymentRow = {
  studentId: string;
  studentName: string;
  email: string;
  streamId: string;
  classLevel: number;
  bookId: string;
  status: StaffPaymentStatus;
  amountInr: number;
  /** Verified bank-payment capacity; separate from the exact-₹49 entitlement fee. */
  paymentCapacityInr?: number;
  transactionReference: string | null;
  reportedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  note: string | null;
};

/** One row of the shared UTR registry (school fees + e-book claims). */
export type UtrRegistryClaim = {
  utrKey: string;
  category: string;
  ownerReference: string;
};

export type StaffPaymentItem = StaffPaymentRow & {
  /** Same UTR on more than one active entitlement (any student/book). */
  duplicateUtr: { others: { studentId: string; bookId: string; status: string }[] } | null;
  /** UTR also claimed in the shared registry outside this entitlement (e.g. school fees). */
  registryCrossClaim: { category: string } | null;
  /** Verified automatically by screenshot OCR before automatic approval was disabled. */
  legacyAutoApproved: boolean;
  /** Verified rows missing UTR or staff note evidence. */
  evidenceMissing: boolean;
};

export type StaffPaymentsQuery = {
  status: StaffPaymentStatus | "all";
  q: string;
  evidence: "missing" | null;
  page: number;
  pageSize: number;
};

export const STAFF_PAYMENTS_DEFAULT_PAGE_SIZE = 20;
export const STAFF_PAYMENTS_MAX_PAGE_SIZE = 100;

export function normaliseUtrKey(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, "").toUpperCase();
}

export function parseStaffPaymentsQuery(params: URLSearchParams): StaffPaymentsQuery {
  const rawStatus = params.get("status") ?? "reported";
  const status: StaffPaymentsQuery["status"] =
    rawStatus === "all" || rawStatus === "unpaid" || rawStatus === "verified" || rawStatus === "rejected"
      ? rawStatus
      : "reported";
  const pageRaw = Number(params.get("page") ?? "1");
  const sizeRaw = Number(params.get("pageSize") ?? String(STAFF_PAYMENTS_DEFAULT_PAGE_SIZE));
  return {
    status,
    q: (params.get("q") ?? "").trim().slice(0, 120),
    evidence: params.get("evidence") === "missing" ? "missing" : null,
    page: Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1,
    pageSize:
      Number.isInteger(sizeRaw) && sizeRaw > 0
        ? Math.min(sizeRaw, STAFF_PAYMENTS_MAX_PAGE_SIZE)
        : STAFF_PAYMENTS_DEFAULT_PAGE_SIZE,
  };
}

function timeOf(value: string | null): number {
  if (!value) return Number.NaN;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? Number.NaN : parsed;
}

/** Reported work is handled oldest first; reviewed work is shown most recent first. */
export function sortStaffPayments(rows: StaffPaymentItem[], status: StaffPaymentsQuery["status"]): StaffPaymentItem[] {
  const sorted = [...rows];
  if (status === "reported") {
    sorted.sort((a, b) => {
      const ta = timeOf(a.reportedAt);
      const tb = timeOf(b.reportedAt);
      if (Number.isNaN(ta) && Number.isNaN(tb)) return a.studentName.localeCompare(b.studentName);
      if (Number.isNaN(ta)) return 1;
      if (Number.isNaN(tb)) return -1;
      return ta - tb;
    });
    return sorted;
  }
  sorted.sort((a, b) => {
    const ta = Math.max(timeOf(a.verifiedAt) || 0, timeOf(a.reportedAt) || 0);
    const tb = Math.max(timeOf(b.verifiedAt) || 0, timeOf(b.reportedAt) || 0);
    return tb - ta;
  });
  return sorted;
}

export function decorateStaffPayments(rows: StaffPaymentRow[], claims: UtrRegistryClaim[]): StaffPaymentItem[] {
  const byUtr = new Map<string, StaffPaymentRow[]>();
  for (const row of rows) {
    const key = normaliseUtrKey(row.transactionReference);
    if (!key) continue;
    const list = byUtr.get(key) ?? [];
    list.push(row);
    byUtr.set(key, list);
  }
  const claimByKey = new Map(claims.map((claim) => [claim.utrKey, claim]));
  return rows.map((row) => {
    const key = normaliseUtrKey(row.transactionReference);
    const group = key ? byUtr.get(key) ?? [] : [];
    const others = group.filter((item) => !(item.studentId === row.studentId && item.bookId === row.bookId));
    const claim = key ? claimByKey.get(key) : undefined;
    const ownOwner = ebookUtrOwner(row.studentId, row.bookId);
    return {
      ...row,
      duplicateUtr: others.length > 0 ? { others: others.map((item) => ({ studentId: item.studentId, bookId: item.bookId, status: item.status })) } : null,
      registryCrossClaim: claim && claim.ownerReference !== ownOwner ? { category: claim.category } : null,
      legacyAutoApproved: row.status === "verified" && row.verifiedBy === "screenshot-ocr",
      evidenceMissing: row.status === "verified" && (!row.transactionReference || !(row.note ?? "").trim()),
    };
  });
}

export function queryStaffPayments(
  rows: StaffPaymentRow[],
  claims: UtrRegistryClaim[],
  query: StaffPaymentsQuery,
): { items: StaffPaymentItem[]; total: number; page: number; pageSize: number; counts: Record<string, number> } {
  const decorated = decorateStaffPayments(rows, claims);
  const counts: Record<string, number> = { all: decorated.length, unpaid: 0, reported: 0, verified: 0, rejected: 0, evidenceMissing: 0 };
  for (const item of decorated) {
    counts[item.status] = (counts[item.status] ?? 0) + 1;
    if (item.evidenceMissing) counts.evidenceMissing += 1;
  }
  let filtered = decorated;
  if (query.status !== "all") filtered = filtered.filter((item) => item.status === query.status);
  if (query.evidence === "missing") filtered = filtered.filter((item) => item.evidenceMissing);
  if (query.q) {
    const needle = query.q.toLowerCase();
    const utrNeedle = normaliseUtrKey(query.q).toLowerCase();
    filtered = filtered.filter((item) =>
      item.studentName.toLowerCase().includes(needle)
      || item.email.toLowerCase().includes(needle)
      || item.bookId.toLowerCase().includes(needle)
      || (utrNeedle.length > 0 && normaliseUtrKey(item.transactionReference).toLowerCase().includes(utrNeedle)),
    );
  }
  const sorted = sortStaffPayments(filtered, query.status);
  const total = sorted.length;
  const start = (query.page - 1) * query.pageSize;
  return {
    items: sorted.slice(start, start + query.pageSize),
    total,
    page: query.page,
    pageSize: query.pageSize,
    counts,
  };
}

function csvCell(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Owner-only unpaid export: who still owes the ₹49 e-book fee. */
export function staffUnpaidCsv(rows: StaffPaymentRow[]): string {
  const header = ["Student", "Email", "Stream", "Class", "Book", "Amount INR", "Status"];
  const lines = rows
    .filter((row) => row.status === "unpaid")
    .sort((a, b) => a.studentName.localeCompare(b.studentName))
    .map((row) => [row.studentName, row.email, row.streamId, row.classLevel, row.bookId, row.amountInr, row.status].map(csvCell).join(","));
  return [header.join(","), ...lines].join("\n") + "\n";
}
