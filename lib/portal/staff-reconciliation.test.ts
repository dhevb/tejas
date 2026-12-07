import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import {
  reconcilePayments,
  reconciliationCsv,
  type ReconBook,
  type ReconEntitlement,
} from "@/lib/portal/staff-reconciliation";
import {
  portalPersistence,
  registerStudent,
  reportPayment,
  reviewPayment,
  staffReconciliation,
} from "@/lib/portal/store";

const BOOKS: ReconBook[] = [
  { bookId: "mat-class-07", streamId: "mathematics", assignedClasses: [7] },
  { bookId: "eng-class-07", streamId: "english", assignedClasses: [7] },
  { bookId: "mat-class-08", streamId: "mathematics", assignedClasses: [8] },
  { bookId: "ft-book-1", streamId: "technology", assignedClasses: [6, 7, 8] },
];

function ent(partial: Partial<ReconEntitlement>): ReconEntitlement {
  return {
    studentId: "s1",
    studentName: "Asha Verma",
    email: "asha@example.test",
    classLevel: 7,
    studentStreamId: "mathematics",
    bookId: "mat-class-07",
    status: "verified",
    amountInr: 49,
    transactionReference: "UTR111122223333",
    verifiedBy: "owner",
    note: null,
    ...partial,
  };
}

test("a clean verified payment is fully matched", () => {
  const { rows, summary } = reconcilePayments([ent({})], BOOKS);
  assert.equal(rows.length, 0);
  assert.equal(summary.studentsScanned, 1);
  assert.equal(summary.fullyMatched, 1);
});

test("₹98 on one book is a combined-payment policy mismatch, never an inferred grant", () => {
  const { rows, summary } = reconcilePayments([ent({ amountInr: 98 })], BOOKS);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].mismatches.includes("combined_amount"));
  assert.ok(rows[0].mismatches.includes("expected_book_missing") === false);
  assert.equal(rows[0].verifiedAmountInr, 98);
  assert.equal(rows[0].paymentRefMasked, "••••3333");
  assert.equal(summary.needsOwnerConfirmation, 1);
});

test("verified without UTR and legacy OCR approvals are flagged", () => {
  const { rows, summary } = reconcilePayments(
    [ent({ transactionReference: null, verifiedBy: "screenshot-ocr" })],
    BOOKS,
  );
  assert.ok(rows[0].mismatches.includes("verified_without_utr"));
  assert.equal(summary.legacyAutoApproved, 1);
});

test("duplicate UTR and duplicate book allocations are detected", () => {
  const { rows, summary } = reconcilePayments(
    [
      ent({}),
      ent({ bookId: "eng-class-07", transactionReference: "UTR111122223333" }),
      ent({ studentId: "s2", studentName: "Bhanu", email: "b@example.test", bookId: "eng-class-07" }),
      ent({ studentId: "s2", studentName: "Bhanu", email: "b@example.test", bookId: "eng-class-07", transactionReference: "UTR999900001111" }),
    ],
    BOOKS,
  );
  const asha = rows.find((row) => row.studentId === "s1");
  const bhanu = rows.find((row) => row.studentId === "s2");
  assert.ok(asha?.mismatches.includes("duplicate_utr"));
  assert.ok(bhanu?.mismatches.includes("duplicate_book"));
  assert.equal(summary.duplicateAllocation, 2);
});

test("class-ineligible books and a missing registered-stream book are flagged; correction grants are resolved", () => {
  const { rows, summary } = reconcilePayments(
    [
      ent({ bookId: "mat-class-08", transactionReference: "UTRCLASS000001" }),
      ent({
        studentId: "s3",
        studentName: "Charu",
        email: "c@example.test",
        bookId: "eng-class-07",
        transactionReference: "CORR-123e4567e89b12d3a456426614174000",
        note: "Owner stream correction: sourceEntitlementId=123e4567-e89b-12d3-a456-426614174001; covered by the verified payment on mat-class-07. Not a new payment.",
      }),
      ent({ studentId: "s3", studentName: "Charu", email: "c@example.test", bookId: "mat-class-07", transactionReference: "UTRCHARU00001" }),
    ],
    BOOKS,
  );
  const s1 = rows.find((row) => row.studentId === "s1");
  assert.ok(s1?.mismatches.includes("class_ineligible_book"));
  assert.ok(s1?.mismatches.includes("expected_book_missing"));
  // Charu: maths verified + English correction grant = matched, grant counted as resolved.
  assert.equal(rows.some((row) => row.studentId === "s3"), false);
  assert.equal(summary.correctionGrants, 1);
  const csv = reconciliationCsv(rows);
  assert.equal(csv.includes("UTRCLASS000001"), false);
  assert.match(csv, /••••0001/);
});

test("three verified payments but the registered-stream book is missing", () => {
  const { rows } = reconcilePayments(
    [
      ent({ bookId: "eng-class-07", transactionReference: "UTRTHREE00001" }),
      ent({ bookId: "ft-book-1", transactionReference: "UTRTHREE00002" }),
      ent({ bookId: "mat-class-08", transactionReference: "UTRTHREE00003" }),
    ],
    BOOKS,
  );
  // Registered mathematics class 7, yet none of the three verified payments
  // unlocked mat-class-07 — the scan must surface exactly this student.
  assert.equal(rows.length, 1);
  assert.ok(rows[0].mismatches.includes("expected_book_missing"));
  assert.deepEqual(rows[0].expectedBooks, ["mat-class-07"]);
  assert.equal(rows[0].verifiedAmountInr, 147);
  assert.deepEqual([...rows[0].existingBooks].sort(), ["eng-class-07", "ft-book-1", "mat-class-08"]);
  assert.equal(rows[0].needsOwnerConfirmation, true);
});

async function withPortalFile<T>(work: () => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-recon-"));
  const previous = {
    store: process.env.TEJAS_PORTAL_STORE,
    dir: process.env.TEJAS_PORTAL_DATA_DIR,
    vercel: process.env.VERCEL,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  process.env.TEJAS_PORTAL_STORE = "file";
  process.env.TEJAS_PORTAL_DATA_DIR = dir;
  delete process.env.VERCEL;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    assert.equal(portalPersistence(), "file");
    return await work();
  } finally {
    await rm(dir, { recursive: true, force: true });
    if (previous.store === undefined) delete process.env.TEJAS_PORTAL_STORE;
    else process.env.TEJAS_PORTAL_STORE = previous.store;
    if (previous.dir === undefined) delete process.env.TEJAS_PORTAL_DATA_DIR;
    else process.env.TEJAS_PORTAL_DATA_DIR = previous.dir;
    if (previous.vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous.vercel;
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  }
}

test("file store: clean student matches; other-stream-only purchase queues expected_book_missing", async () => {
  await withPortalFile(async () => {
    const clean = await registerStudent({
      fullName: "Clean Student",
      parentName: "Parent",
      mobile: "9812345630",
      email: "clean@example.test",
      schoolName: "Recon School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 7,
    });
    assert.equal(clean.ok, true);
    if (!clean.ok) return;
    assert.equal((await reportPayment(clean.student.id, "UTRRECON00001", ["mathematics"])).ok, true);
    assert.equal((await reviewPayment({ actor: "owner", studentId: clean.student.id, bookId: "mat-class-07", decision: "verified", note: "Credit matched." })).ok, true);

    const other = await registerStudent({
      fullName: "Other Stream",
      parentName: "Parent",
      mobile: "9812345631",
      email: "other@example.test",
      schoolName: "Recon School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 7,
    });
    assert.equal(other.ok, true);
    if (!other.ok) return;
    assert.equal((await reportPayment(other.student.id, "UTRRECON00002", ["english"])).ok, true);
    assert.equal((await reviewPayment({ actor: "owner", studentId: other.student.id, bookId: "eng-class-07", decision: "verified", note: "Credit matched." })).ok, true);

    const { rows, summary } = await staffReconciliation();
    assert.equal(summary.studentsScanned, 2);
    assert.equal(summary.fullyMatched, 1);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].email, "other@example.test");
    assert.ok(rows[0].mismatches.includes("expected_book_missing"));
    assert.deepEqual(rows[0].expectedBooks, ["mat-class-07"]);
  });
});
