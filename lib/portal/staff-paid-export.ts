import * as XLSX from "xlsx";

/**
 * Owner paid-students export (Master Audit Req A).
 *
 * Root cause this fixes: Learn Staff only ever exported *unpaid* e-book
 * entitlements, so there was no reliable way to download the paid/verified
 * student list — the on-screen queue is paginated and CSV exports of the
 * school-registration system describe a different dataset (no streams or
 * entitlements). This module builds a complete, unpaginated export from
 * entitlement rows: one row per entitlement, so a student with several
 * streams appears once per stream and is never silently collapsed or dropped.
 *
 * Data minimisation: UTRs are masked to the last 4 characters; no passwords,
 * hashes, tokens or full payment references are ever included. All
 * non-secret registration fields stored at account creation (name, class,
 * login email, parent/guardian, mobile, school, registration time, chosen
 * stream) are included so the Owner has the complete student record.
 * "Book access" reflects publication as well as payment: a verified payment
 * on an unpublished book is reported as not-active, never silently active.
 */

export type PaidExportSourceRow = {
  studentId: string;
  studentName: string;
  email: string;
  /** Registration fields stored at account creation (never secrets). */
  parentName: string | null;
  mobile: string | null;
  schoolName: string;
  streamId: string;
  classLevel: number;
  /** Account creation timestamp (ISO), when the store provides it. */
  registeredAt: string | null;
  bookId: string;
  status: "unpaid" | "reported" | "verified" | "rejected";
  amountInr: number;
  transactionReference: string | null;
  reportedAt: string | null;
  verifiedAt: string | null;
  verifiedBy: string | null;
  /**
   * Whether the entitlement's book is currently published. A verified payment
   * on an unpublished book does not give the student access, so the export
   * must not claim "active" for it. Undefined = unknown (treated as active,
   * matching the entitlement-only view).
   */
  bookPublished?: boolean;
};

export type PaidExportRow = {
  studentName: string;
  classLevel: number;
  loginEmail: string;
  parentName: string;
  mobile: string;
  schoolName: string;
  registeredAtIst: string;
  stream: string;
  bookId: string;
  paymentStatus: string;
  amountInr: number;
  utrMasked: string;
  reportedAtIst: string;
  verifiedAtIst: string;
  verifiedBy: string;
  bookAccess: "active" | "not-active";
};

/**
 * Collect every row of a large source table, page by page. The export must
 * never silently truncate at a fetch cap: either the complete dataset is
 * collected or this throws, and the caller turns that into an explicit
 * error — no partial file is ever produced. `maxRows` is a runaway/memory
 * guard, not a data limit; exceeding it fails loudly instead of truncating.
 */
export async function collectAllPages<T>(
  fetchPage: (offset: number, pageSize: number) => Promise<T[]>,
  pageSize = 1000,
  maxRows = 200_000,
): Promise<T[]> {
  const all: T[] = [];
  for (let offset = 0; ; offset += pageSize) {
    const page = await fetchPage(offset, pageSize);
    all.push(...page);
    if (all.length > maxRows) {
      throw new Error("Export source exceeds the safe collection limit; refusing to produce a truncated export.");
    }
    if (page.length < pageSize) return all;
  }
}

export function maskUtr(reference: string | null | undefined): string {
  if (!reference) return "";
  const trimmed = reference.trim();
  if (trimmed.length <= 4) return "••••";
  return `••••${trimmed.slice(-4)}`;
}

const IST_FORMAT = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

export function istText(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${IST_FORMAT.format(date)} IST`;
}

const STREAM_LABELS: Record<string, string> = {
  english: "English",
  mathematics: "Mathematics",
  technology: "Future Tech",
};

/** Verified rows only; pending/reported/rejected payments are never labelled paid. */
export function buildPaidExportRows(rows: PaidExportSourceRow[]): PaidExportRow[] {
  return rows
    .filter((row) => row.status === "verified")
    .map((row) => ({
      studentName: row.studentName,
      classLevel: row.classLevel,
      loginEmail: row.email,
      parentName: row.parentName ?? "",
      mobile: row.mobile ?? "",
      schoolName: row.schoolName,
      registeredAtIst: istText(row.registeredAt),
      stream: STREAM_LABELS[row.streamId] ?? row.streamId,
      bookId: row.bookId,
      paymentStatus: "verified",
      amountInr: row.amountInr,
      utrMasked: maskUtr(row.transactionReference),
      reportedAtIst: istText(row.reportedAt),
      verifiedAtIst: istText(row.verifiedAt),
      verifiedBy: row.verifiedBy ?? "",
      bookAccess: (row.bookPublished === false ? "not-active" : "active") as "active" | "not-active",
    }))
    .sort(
      (a, b) =>
        a.studentName.localeCompare(b.studentName) ||
        a.stream.localeCompare(b.stream) ||
        a.bookId.localeCompare(b.bookId),
    );
}

export function summarisePaidExport(rows: PaidExportRow[]) {
  return {
    entitlementRows: rows.length,
    uniqueStudents: new Set(rows.map((row) => row.loginEmail)).size,
    totalVerifiedInr: rows.reduce((sum, row) => sum + row.amountInr, 0),
    byStream: rows.reduce<Record<string, number>>((acc, row) => {
      acc[row.stream] = (acc[row.stream] ?? 0) + 1;
      return acc;
    }, {}),
  };
}

const HEADERS = [
  "Student name",
  "Class",
  "Login email",
  "Parent/guardian",
  "Mobile",
  "School",
  "Registered at (IST)",
  "Stream",
  "Book / entitlement",
  "Payment status",
  "Verified amount (INR)",
  "UTR (masked)",
  "Reported at (IST)",
  "Verified at (IST)",
  "Verified by",
  "Book access",
] as const;

function rowValues(row: PaidExportRow): (string | number)[] {
  return [
    row.studentName,
    row.classLevel,
    row.loginEmail,
    row.parentName,
    row.mobile,
    row.schoolName,
    row.registeredAtIst,
    row.stream,
    row.bookId,
    row.paymentStatus,
    row.amountInr,
    row.utrMasked,
    row.reportedAtIst,
    row.verifiedAtIst,
    row.verifiedBy,
    row.bookAccess,
  ];
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** scopeLabel is printed on the first line so a filtered file can never pass as complete. */
export function paidStudentsCsv(rows: PaidExportRow[], scopeLabel: string): string {
  const lines = [`# ${scopeLabel}`, HEADERS.join(","), ...rows.map((row) => rowValues(row).map(csvCell).join(","))];
  return lines.join("\n") + "\n";
}

export function buildPaidStudentsWorkbook(rows: PaidExportRow[], scopeLabel: string, generatedAtIso: string): Buffer {
  const summary = summarisePaidExport(rows);
  const book = XLSX.utils.book_new();
  const dataSheet = XLSX.utils.aoa_to_sheet([[...HEADERS], ...rows.map(rowValues)]);
  dataSheet["!cols"] = HEADERS.map((header) => ({ wch: Math.max(14, header.length + 2) }));
  XLSX.utils.book_append_sheet(book, dataSheet, "Paid students");
  const summarySheet = XLSX.utils.aoa_to_sheet([
    ["TEJAS Learn — paid / verified students export"],
    ["Scope", scopeLabel],
    ["Generated at (IST)", istText(generatedAtIso)],
    ["Entitlement rows", summary.entitlementRows],
    ["Unique students", summary.uniqueStudents],
    ["Total verified (INR)", summary.totalVerifiedInr],
    ["Rows by stream", Object.entries(summary.byStream).map(([stream, count]) => `${stream}: ${count}`).join("; ")],
    ["Notes", "One row per entitlement; a student with multiple streams appears once per stream. UTRs are masked to the last 4 characters. No passwords or payment credentials are included."],
  ]);
  summarySheet["!cols"] = [{ wch: 24 }, { wch: 90 }];
  XLSX.utils.book_append_sheet(book, summarySheet, "Summary");
  return XLSX.write(book, { type: "buffer", bookType: "xlsx" }) as Buffer;
}
