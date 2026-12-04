/**
 * Payment ↔ entitlement reconciliation (Master Audit Req D).
 *
 * Compares what was actually verified as paid with what the student can
 * actually open. Pure and read-only: it never fixes anything. Resolution
 * happens through the audited Owner workflows (payment review, payment-safe
 * stream correction) after Owner confirmation.
 *
 * Data model facts this relies on (verified in the codebase):
 *  - One entitlement row carries both the payment state and the book grant.
 *  - One bank UTR maps to exactly one entitlement row
 *    (`tejas_learn_entitlements_one_reference`), so a single ₹98 transfer
 *    cannot be represented as two UTR-bearing entitlements. It is flagged
 *    as a payment-allocation policy mismatch — the second stream is an
 *    Owner decision, never inferred from the amount.
 *  - Owner correction grants carry a unique internal `CORR-*` reference and
 *    a "Not a new payment" note; they are resolved allocations, not bank UTRs.
 */

export type ReconEntitlement = {
  studentId: string;
  studentName: string;
  email: string;
  classLevel: number;
  studentStreamId: string;
  bookId: string;
  status: string;
  amountInr: number;
  transactionReference: string | null;
  verifiedBy: string | null;
  note: string | null;
};

export type ReconBook = {
  bookId: string;
  streamId: string;
  assignedClasses: number[];
};

export type ReconMismatchKind =
  | "combined_amount"
  | "verified_without_utr"
  | "verified_without_payment"
  | "duplicate_utr"
  | "duplicate_book"
  | "class_ineligible_book"
  | "expected_book_missing";

export type ReconRow = {
  studentId: string;
  studentName: string;
  email: string;
  classLevel: number;
  paymentRefMasked: string;
  verifiedAmountInr: number;
  intendedStreams: string[];
  existingBooks: string[];
  expectedBooks: string[];
  mismatches: ReconMismatchKind[];
  needsOwnerConfirmation: boolean;
};

export type ReconSummary = {
  studentsScanned: number;
  fullyMatched: number;
  missingEntitlement: number;
  incorrectStreamAllocation: number;
  duplicateAllocation: number;
  needsOwnerConfirmation: number;
  correctionGrants: number;
  legacyAutoApproved: number;
};

const CORRECTION_GRANT_MARKER = "not a new payment";

export function isCorrectionGrant(row: ReconEntitlement): boolean {
  return (row.note ?? "").toLowerCase().includes(CORRECTION_GRANT_MARKER);
}

function maskRef(reference: string | null): string {
  if (!reference) return "";
  const trimmed = reference.trim();
  return trimmed.length <= 4 ? "••••" : `••••${trimmed.slice(-4)}`;
}

export function reconcilePayments(
  entitlements: ReconEntitlement[],
  books: ReconBook[],
): { rows: ReconRow[]; summary: ReconSummary } {
  const bookById = new Map(books.map((book) => [book.bookId, book]));
  const active = entitlements.filter((row) => row.status !== "superseded");
  const verified = active.filter((row) => row.status === "verified");

  // Cross-student / cross-row duplicate UTR allocation.
  const utrUse = new Map<string, number>();
  for (const row of verified) {
    if (row.transactionReference) {
      const key = row.transactionReference.trim().toUpperCase();
      utrUse.set(key, (utrUse.get(key) ?? 0) + 1);
    }
  }

  const byStudent = new Map<string, ReconEntitlement[]>();
  for (const row of active) {
    byStudent.set(row.studentId, [...(byStudent.get(row.studentId) ?? []), row]);
  }

  const rows: ReconRow[] = [];
  let correctionGrants = 0;
  let legacyAutoApproved = 0;

  for (const [studentId, studentRows] of byStudent) {
    const studentVerified = studentRows.filter((row) => row.status === "verified");
    if (studentVerified.length === 0) continue;
    const first = studentVerified[0];
    const mismatches = new Set<ReconMismatchKind>();

    const grants = studentVerified.filter(isCorrectionGrant);
    correctionGrants += grants.length;
    if (studentVerified.some((row) => (row.verifiedBy ?? "") === "screenshot-ocr")) legacyAutoApproved += 1;

    for (const row of studentVerified) {
      if (isCorrectionGrant(row)) continue;
      if (row.amountInr > 49) mismatches.add("combined_amount");
      if (row.amountInr <= 0) mismatches.add("verified_without_payment");
      if (!row.transactionReference) mismatches.add("verified_without_utr");
      if (row.transactionReference && (utrUse.get(row.transactionReference.trim().toUpperCase()) ?? 0) > 1) {
        mismatches.add("duplicate_utr");
      }
      const book = bookById.get(row.bookId);
      if (book && book.assignedClasses.length > 0 && !book.assignedClasses.includes(first.classLevel)) {
        mismatches.add("class_ineligible_book");
      }
    }
    const bookCounts = new Map<string, number>();
    for (const row of studentVerified) bookCounts.set(row.bookId, (bookCounts.get(row.bookId) ?? 0) + 1);
    if ([...bookCounts.values()].some((count) => count > 1)) mismatches.add("duplicate_book");

    // Expected book: the book of the student's registered stream for their class.
    const expected = books.filter(
      (book) => book.streamId === first.studentStreamId && book.assignedClasses.includes(first.classLevel),
    );
    const existingBooks = [...new Set(studentVerified.map((row) => row.bookId))];
    const expectedBooks = expected.map((book) => book.bookId);
    if (expectedBooks.length > 0 && !expectedBooks.some((bookId) => existingBooks.includes(bookId))) {
      mismatches.add("expected_book_missing");
    }

    if (mismatches.size === 0) continue;
    const intended = new Set<string>([first.studentStreamId]);
    for (const row of studentVerified) {
      const stream = bookById.get(row.bookId)?.streamId;
      if (stream) intended.add(stream);
    }
    const primary = studentVerified.find((row) => !isCorrectionGrant(row)) ?? first;
    rows.push({
      studentId,
      studentName: first.studentName,
      email: first.email,
      classLevel: first.classLevel,
      paymentRefMasked: maskRef(primary.transactionReference),
      verifiedAmountInr: studentVerified.filter((row) => !isCorrectionGrant(row)).reduce((sum, row) => sum + row.amountInr, 0),
      intendedStreams: [...intended],
      existingBooks,
      expectedBooks,
      mismatches: [...mismatches],
      needsOwnerConfirmation: true,
    });
  }

  rows.sort((a, b) => a.studentName.localeCompare(b.studentName));
  const studentsWithVerified = new Set(verified.map((row) => row.studentId)).size;
  const summary: ReconSummary = {
    studentsScanned: studentsWithVerified,
    fullyMatched: studentsWithVerified - rows.length,
    missingEntitlement: rows.filter((row) => row.mismatches.includes("expected_book_missing")).length,
    incorrectStreamAllocation: rows.filter(
      (row) => row.mismatches.includes("expected_book_missing") || row.mismatches.includes("class_ineligible_book"),
    ).length,
    duplicateAllocation: rows.filter(
      (row) => row.mismatches.includes("duplicate_utr") || row.mismatches.includes("duplicate_book"),
    ).length,
    needsOwnerConfirmation: rows.length,
    correctionGrants,
    legacyAutoApproved,
  };
  return { rows, summary };
}

const MISMATCH_LABELS: Record<ReconMismatchKind, string> = {
  combined_amount: "Combined amount on one book (₹98-type) — second stream needs Owner confirmation",
  verified_without_utr: "Verified without a payment reference (UTR)",
  verified_without_payment: "Verified entitlement with no payment amount",
  duplicate_utr: "Same UTR allocated more than once",
  duplicate_book: "Same book granted more than once",
  class_ineligible_book: "Book does not cover the student's class",
  expected_book_missing: "Registered stream book is not unlocked",
};

export function mismatchLabel(kind: ReconMismatchKind): string {
  return MISMATCH_LABELS[kind];
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function reconciliationCsv(rows: ReconRow[]): string {
  const lines = [
    "student,class,login_email,payment_ref_masked,verified_amount_inr,intended_streams,existing_books,expected_books,mismatches,needs_owner_confirmation",
  ];
  for (const row of rows) {
    lines.push(
      [
        row.studentName,
        row.classLevel,
        row.email,
        row.paymentRefMasked,
        row.verifiedAmountInr,
        row.intendedStreams.join(" + "),
        row.existingBooks.join(" + "),
        row.expectedBooks.join(" + "),
        row.mismatches.map(mismatchLabel).join(" | "),
        row.needsOwnerConfirmation ? "yes" : "no",
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\n") + "\n";
}
