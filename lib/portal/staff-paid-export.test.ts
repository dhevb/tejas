import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import * as XLSX from "xlsx";

import {
  buildPaidExportRows,
  buildPaidStudentsWorkbook,
  collectAllPages,
  maskUtr,
  paidStudentsCsv,
  summarisePaidExport,
  type PaidExportSourceRow,
} from "@/lib/portal/staff-paid-export";
import {
  portalPersistence,
  recordStaffExportAudit,
  registerStudent,
  reportPayment,
  reviewPayment,
  staffAuditEvents,
  staffPaidExportSourceRows,
} from "@/lib/portal/store";

function source(partial: Partial<PaidExportSourceRow>): PaidExportSourceRow {
  return {
    studentId: "s1",
    studentName: "Asha Verma",
    email: "asha@example.test",
    parentName: "Ravi Verma",
    mobile: "9812345600",
    schoolName: "Demo School",
    streamId: "mathematics",
    classLevel: 7,
    registeredAt: "2026-11-20T05:00:00.000Z",
    bookId: "mat-class-07",
    status: "verified",
    amountInr: 49,
    transactionReference: "UTR1234567890",
    reportedAt: "2026-12-01T04:30:00.000Z",
    verifiedAt: "2026-12-01T06:00:00.000Z",
    verifiedBy: "owner",
    ...partial,
  };
}

test("one student, one stream produces exactly one paid row", () => {
  const rows = buildPaidExportRows([source({})]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].loginEmail, "asha@example.test");
  assert.equal(rows[0].bookAccess, "active");
  assert.equal(rows[0].utrMasked, "••••7890");
  assert.match(rows[0].verifiedAtIst, /IST$/);
});

test("all non-secret registration fields are exported; unpublished books are not claimed active", () => {
  const rows = buildPaidExportRows([source({})]);
  assert.equal(rows[0].parentName, "Ravi Verma");
  assert.equal(rows[0].mobile, "9812345600");
  assert.match(rows[0].registeredAtIst, /IST$/);
  const csv = paidStudentsCsv(rows, "scope");
  assert.match(csv, /Parent\/guardian,Mobile,School,Registered at \(IST\)/);
  assert.ok(csv.includes("Ravi Verma"));
  assert.ok(csv.includes("9812345600"));
  // A verified payment on an unpublished book must not be reported as access.
  const unpublished = buildPaidExportRows([source({ bookPublished: false })]);
  assert.equal(unpublished[0].bookAccess, "not-active");
  const published = buildPaidExportRows([source({ bookPublished: true })]);
  assert.equal(published[0].bookAccess, "active");
});

test("a multi-stream student appears once per stream and is counted once", () => {
  const rows = buildPaidExportRows([
    source({}),
    source({ streamId: "english", bookId: "eng-class-07", transactionReference: "UTR999988887777" }),
    source({ streamId: "technology", bookId: "ft-book-1", transactionReference: "UTR555544443333" }),
  ]);
  assert.equal(rows.length, 3);
  const summary = summarisePaidExport(rows);
  assert.equal(summary.uniqueStudents, 1);
  assert.equal(summary.entitlementRows, 3);
  assert.equal(summary.totalVerifiedInr, 147);
});

test("collectAllPages walks every batch and stops at the first short page", async () => {
  const data = Array.from({ length: 2500 }, (_, i) => i);
  const offsets: number[] = [];
  const out = await collectAllPages(async (offset, pageSize) => {
    offsets.push(offset);
    return data.slice(offset, offset + pageSize);
  }, 1000);
  assert.equal(out.length, 2500);
  assert.deepEqual(offsets, [0, 1000, 2000]);
  assert.equal(out[2499], 2499);
});

test("collectAllPages handles an exact page boundary without losing or duplicating rows", async () => {
  const data = Array.from({ length: 2000 }, (_, i) => i);
  const out = await collectAllPages(async (offset, pageSize) => data.slice(offset, offset + pageSize), 1000);
  assert.equal(out.length, 2000);
  assert.equal(new Set(out).size, 2000);
  assert.deepEqual(await collectAllPages(async () => [] as number[], 1000), []);
});

test("collectAllPages refuses an unbounded dataset instead of truncating silently", async () => {
  await assert.rejects(
    collectAllPages(async (offset, pageSize) => Array.from({ length: pageSize }, (_, i) => offset + i), 1000, 2500),
    /refusing to produce a truncated export/,
  );
});

test("more than 10,000 verified rows all reach the export (no fetch-cap loss)", () => {
  const many = Array.from({ length: 10_001 }, (_, i) =>
    source({ studentId: `s${i}`, studentName: `Student ${i}`, email: `s${i}@example.test` }),
  );
  const rows = buildPaidExportRows(many);
  assert.equal(rows.length, 10_001);
  const summary = summarisePaidExport(rows);
  assert.equal(summary.uniqueStudents, 10_001);
  assert.equal(summary.totalVerifiedInr, 49 * 10_001);
});

test("export is not paginated: every verified row is present", () => {
  const many = Array.from({ length: 75 }, (_, i) =>
    source({ studentId: `s${i}`, studentName: `Student ${i}`, email: `s${i}@example.test`, bookId: "mat-class-07" }),
  );
  assert.equal(buildPaidExportRows(many).length, 75);
});

test("pending, reported, unpaid and rejected records are never exported as paid", () => {
  const rows = buildPaidExportRows([
    source({ status: "verified" }),
    source({ studentId: "s2", status: "reported" }),
    source({ studentId: "s3", status: "unpaid" }),
    source({ studentId: "s4", status: "rejected" }),
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].paymentStatus, "verified");
});

test("empty result still yields a valid workbook and labelled CSV", () => {
  const bytes = buildPaidStudentsWorkbook([], "All verified paid students — 0 verified entitlement row(s)", "2026-12-03T00:00:00.000Z");
  const book = XLSX.read(bytes, { type: "buffer" });
  assert.deepEqual(book.SheetNames, ["Paid students", "Summary"]);
  const csv = paidStudentsCsv([], "Filtered export (search: \"nobody\") — 0 of 4 verified entitlement row(s)");
  assert.match(csv, /^# Filtered export/);
  assert.match(csv, /Student name,Class,Login email/);
});

test("workbook contains masked UTRs only and no secret field names or values", () => {
  const bytes = buildPaidStudentsWorkbook(buildPaidExportRows([source({})]), "scope", "2026-12-03T00:00:00.000Z");
  const book = XLSX.read(bytes, { type: "buffer" });
  const text = book.SheetNames.map((name) => XLSX.utils.sheet_to_csv(book.Sheets[name])).join("\n");
  assert.equal(text.includes("UTR1234567890"), false);
  assert.ok(text.includes("••••7890"));
  assert.equal(/password_hash|password_salt|passwordHash|passwordSalt|session_version|reset_token/i.test(text), false);
});

test("UTR masking never reveals more than the last four characters", () => {
  assert.equal(maskUtr("123456789012"), "••••9012");
  assert.equal(maskUtr("ab"), "••••");
  assert.equal(maskUtr(null), "");
  const csv = paidStudentsCsv(buildPaidExportRows([source({})]), "scope");
  assert.equal(csv.includes("UTR1234567890"), false);
  assert.equal(/password|hash|token/i.test(csv), false);
});

async function withPortalFile<T>(work: () => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-paid-export-"));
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

test("file store: multi-stream verified student exports both rows and the export is audited", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Multi Stream",
      parentName: "Parent",
      mobile: "9812345601",
      email: "multi@example.test",
      schoolName: "Export School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 7,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal((await reportPayment(created.student.id, "UTREXPORT0001", ["mathematics"])).ok, true);
    assert.equal((await reportPayment(created.student.id, "UTREXPORT0002", ["english"])).ok, true);
    assert.equal((await reviewPayment({ actor: "owner", studentId: created.student.id, bookId: "mat-class-07", decision: "verified", note: "Credit matched." })).ok, true);
    // English stays reported: it must not appear in the paid export yet.
    const sourceRows = await staffPaidExportSourceRows();
    const paid = buildPaidExportRows(sourceRows);
    assert.equal(paid.length, 1);
    assert.equal(paid[0].schoolName, "Export School");
    assert.equal(paid[0].parentName, "Parent");
    assert.equal(paid[0].mobile, "9812345601");
    assert.match(paid[0].registeredAtIst, /IST$/);
    assert.equal((await reviewPayment({ actor: "owner", studentId: created.student.id, bookId: "eng-class-07", decision: "verified", note: "Credit matched." })).ok, true);
    assert.equal(buildPaidExportRows(await staffPaidExportSourceRows()).length, 2);

    await recordStaffExportAudit({ actor: "owner", scope: "paid-all", rowCount: 2 });
    const audit = await staffAuditEvents();
    assert.equal(audit.some((item) => item.action === "export-paid-students"), true);
  });
});
