import assert from "node:assert/strict";
import { test } from "node:test";

import {
  parseStaffPaymentsQuery,
  queryStaffPayments,
  staffUnpaidCsv,
  type StaffPaymentRow,
  type UtrRegistryClaim,
} from "@/lib/portal/staff-payments";

function row(partial: Partial<StaffPaymentRow>): StaffPaymentRow {
  return {
    studentId: "s1",
    studentName: "Asha Verma",
    email: "asha@example.test",
    streamId: "mathematics",
    classLevel: 6,
    bookId: "mat-class-06",
    status: "reported",
    amountInr: 49,
    transactionReference: "UTR000000001",
    reportedAt: "2026-11-20T05:00:00.000Z",
    verifiedAt: null,
    verifiedBy: null,
    note: "Screenshot OCR matched the entered UTR.",
    ...partial,
  };
}

const rows: StaffPaymentRow[] = [
  row({}),
  row({
    studentId: "s2",
    studentName: "Bhanu Pratap",
    email: "bhanu@example.test",
    bookId: "mat-class-07",
    transactionReference: "UTR000000002",
    reportedAt: "2026-11-18T05:00:00.000Z",
  }),
  row({
    studentId: "s3",
    studentName: "Charu Lata",
    email: "charu@example.test",
    status: "verified",
    bookId: "eng-class-05",
    streamId: "english",
    transactionReference: "UTR000000003",
    reportedAt: "2026-11-10T05:00:00.000Z",
    verifiedAt: "2026-11-11T05:00:00.000Z",
    verifiedBy: "screenshot-ocr",
    note: "Screenshot OCR matched.",
  }),
  row({
    studentId: "s4",
    studentName: "Dev Shah",
    email: "dev@example.test",
    status: "verified",
    bookId: "eng-class-06",
    streamId: "english",
    transactionReference: null,
    reportedAt: null,
    verifiedAt: "2026-11-01T05:00:00.000Z",
    verifiedBy: "recovery",
    note: null,
  }),
  row({
    studentId: "s5",
    studentName: "Esha Rao",
    email: "esha@example.test",
    status: "unpaid",
    bookId: "ft-book-2",
    streamId: "technology",
    transactionReference: null,
    reportedAt: null,
    note: null,
  }),
  // Duplicate of the first row's UTR on another student/book.
  row({
    studentId: "s6",
    studentName: "Farhan Ali",
    email: "farhan@example.test",
    bookId: "mat-class-08",
    transactionReference: "utr000000001",
    reportedAt: "2026-11-21T05:00:00.000Z",
  }),
];

test("reported queue is oldest-first with counts and pagination", () => {
  const query = parseStaffPaymentsQuery(new URLSearchParams("status=reported&pageSize=2&page=1"));
  const result = queryStaffPayments(rows, [], query);
  assert.equal(result.counts.reported, 3);
  assert.equal(result.counts.verified, 2);
  assert.equal(result.counts.unpaid, 1);
  assert.equal(result.total, 3);
  assert.equal(result.items.length, 2);
  assert.equal(result.items[0].studentName, "Bhanu Pratap");
  assert.equal(result.items[1].studentName, "Asha Verma");
  const page2 = queryStaffPayments(rows, [], parseStaffPaymentsQuery(new URLSearchParams("status=reported&pageSize=2&page=2")));
  assert.equal(page2.items.length, 1);
  assert.equal(page2.items[0].studentName, "Farhan Ali");
});

test("duplicate UTR is flagged both ways and search finds UTR case-insensitively", () => {
  const result = queryStaffPayments(rows, [], parseStaffPaymentsQuery(new URLSearchParams("status=all&q=utr000000001")));
  assert.equal(result.total, 2);
  for (const item of result.items) {
    assert.ok(item.duplicateUtr);
    assert.equal(item.duplicateUtr?.others.length, 1);
  }
});

test("legacy OCR auto-approved and evidence-missing verified rows are identified", () => {
  const result = queryStaffPayments(rows, [], parseStaffPaymentsQuery(new URLSearchParams("status=verified&evidence=missing")));
  assert.equal(result.counts.evidenceMissing, 1);
  assert.equal(result.total, 1);
  assert.equal(result.items[0].studentName, "Dev Shah");
  const verified = queryStaffPayments(rows, [], parseStaffPaymentsQuery(new URLSearchParams("status=verified")));
  const legacy = verified.items.find((item) => item.studentName === "Charu Lata");
  assert.equal(legacy?.legacyAutoApproved, true);
  assert.equal(legacy?.evidenceMissing, false);
});

test("registry cross-claim flags a UTR also claimed for school fees", () => {
  const claims: UtrRegistryClaim[] = [
    { utrKey: "UTR000000002", category: "school-registration", ownerReference: "TEJAS-2026-0001" },
  ];
  const result = queryStaffPayments(rows, claims, parseStaffPaymentsQuery(new URLSearchParams("status=reported&q=bhanu")));
  assert.equal(result.total, 1);
  assert.equal(result.items[0].registryCrossClaim?.category, "school-registration");
});

test("unpaid CSV contains only unpaid rows with a header", () => {
  const csv = staffUnpaidCsv(rows);
  const lines = csv.trim().split("\n");
  assert.equal(lines[0], "Student,Email,Stream,Class,Book,Amount INR,Status");
  assert.equal(lines.length, 2);
  assert.ok(lines[1].startsWith("Esha Rao,esha@example.test,technology"));
});

test("query parsing defaults to the reported queue and clamps page size", () => {
  const query = parseStaffPaymentsQuery(new URLSearchParams("pageSize=9999&page=-3"));
  assert.equal(query.status, "reported");
  assert.equal(query.page, 1);
  assert.equal(query.pageSize, 100);
});
