import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { planStreamCorrection, type CorrectionEntitlement } from "@/lib/portal/staff-stream-correction";
import {
  accessFor,
  applyStreamCorrection,
  correctRegistration,
  portalPersistence,
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  setPublication,
  staffStudentDetail,
  startAttempt,
  submitAttempt,
} from "@/lib/portal/store";

function ent(partial: Partial<CorrectionEntitlement>): CorrectionEntitlement {
  return { bookId: "mat-class-07", status: "verified", amountInr: 49, transactionReference: "UTR111122223333", ...partial };
}

test("planner refuses unsafe or duplicate grants", () => {
  assert.equal(planStreamCorrection({ targetBookId: null, entitlements: [ent({})] }).ok, false);
  const already = planStreamCorrection({ targetBookId: "mat-class-07", entitlements: [ent({})] });
  assert.equal(already.ok, false);
  const pending = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [ent({}), ent({ bookId: "eng-class-07", status: "reported", transactionReference: "UTR2" })],
  });
  assert.equal(pending.ok, false);
  const broke = planStreamCorrection({ targetBookId: "eng-class-07", entitlements: [ent({ status: "unpaid", transactionReference: null })] });
  assert.equal(broke.ok, false);
});

test("planner prefers a combined ₹98 payment as the allocation source", () => {
  const plan = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [ent({}), ent({ bookId: "ft-book-1", amountInr: 98, transactionReference: "UTR98COMBINED" })],
  });
  assert.equal(plan.ok, true);
  if (plan.ok) {
    assert.equal(plan.source.bookId, "ft-book-1");
    assert.equal(plan.sourceIsCombined, true);
  }
});

async function withPortalFile<T>(work: () => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-correction-"));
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

async function paidStudent(email: string, mobile: string) {
  const created = await registerStudent({
    fullName: "Correction Student",
    parentName: "Correction Parent",
    mobile,
    email,
    schoolName: "Correction School",
    password: "password12",
    streamId: "mathematics",
    classLevel: 7,
  });
  assert.equal(created.ok, true);
  if (!created.ok) throw new Error("register failed");
  assert.equal((await reportPayment(created.student.id, `UTR${mobile}`, ["mathematics"])).ok, true);
  assert.equal(
    (await reviewPayment({ actor: "owner", studentId: created.student.id, bookId: "mat-class-07", decision: "verified", note: "Credit matched." })).ok,
    true,
  );
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "mat-class-07", status: "published", reason: "Correction test setup." })).ok, true);
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "eng-class-07", status: "published", reason: "Correction test setup." })).ok, true);
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) throw new Error("student missing");
  return student;
}

test("retain mode: new stream granted, original payment, book and attempts preserved", async () => {
  await withPortalFile(async () => {
    const student = await paidStudent("retain@example.test", "9812345620");
    assert.equal((await setPublication({ actor: "owner", kind: "test", id: "mat-c07-mt01", status: "published", reason: "Correction test setup." })).ok, true);
    const attempt = await startAttempt(student, "mat-c07-mt01");
    assert.equal(attempt.ok, true);
    if (attempt.ok) assert.equal((await submitAttempt(student, attempt.attemptId, {})).ok, true);

    const fixed = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      newStreamId: "english",
      keepOriginal: true,
      reason: "Parent confirmed English was intended at admission.",
    });
    assert.equal(fixed.ok, true);
    const refreshed = await readStudent(student.id);
    assert.ok(refreshed);
    if (!refreshed) return;
    assert.equal(refreshed.streamId, "english");
    assert.equal((await accessFor(refreshed, "eng-class-07")).ok, true);
    assert.equal((await accessFor(refreshed, "mat-class-07")).ok, true);

    const detail = await staffStudentDetail(student.id);
    assert.equal(detail?.attempts.length, 1);
    assert.equal(detail?.entitlements.filter((item) => item.status === "verified").length, 2);
    assert.equal(detail?.audit.some((item) => item.action === "correct-stream"), true);
    const source = detail?.entitlements.find((item) => item.bookId === "mat-class-07");
    assert.equal(source?.transactionReference, "UTR9812345620");
    // The original payment record itself is never edited by a correction.
    assert.equal(source?.amountInr, 49);
    assert.equal(source?.status, "verified");

    // Duplicate grant is refused.
    const again = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      newStreamId: "english",
      keepOriginal: true,
      reason: "Trying to grant the same book twice.",
    });
    assert.equal(again.ok, false);
  });
});

test("move mode: only the source book is superseded; history stays auditable", async () => {
  await withPortalFile(async () => {
    const student = await paidStudent("move@example.test", "9812345621");
    const fixed = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      newStreamId: "english",
      keepOriginal: false,
      reason: "Owner confirmed the payment should move to English.",
    });
    assert.equal(fixed.ok, true);
    const refreshed = await readStudent(student.id);
    assert.ok(refreshed);
    if (!refreshed) return;
    assert.equal((await accessFor(refreshed, "eng-class-07")).ok, true);
    assert.equal((await accessFor(refreshed, "mat-class-07")).ok, false);
    const detail = await staffStudentDetail(student.id);
    assert.deepEqual(
      detail?.entitlements.map((item) => item.bookId),
      ["eng-class-07"],
    );
    assert.equal(detail?.audit.some((item) => item.action === "correct-stream"), true);
  });
});

test("unpaid students cannot receive a correction grant, and the legacy path is guarded for paid stream changes", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Unpaid Student",
      parentName: "Unpaid Parent",
      mobile: "9812345622",
      email: "unpaid2@example.test",
      schoolName: "Correction School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 7,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    const grant = await applyStreamCorrection({
      actor: "owner",
      studentId: created.student.id,
      newStreamId: "english",
      keepOriginal: true,
      reason: "No payment exists to allocate here.",
    });
    assert.equal(grant.ok, false);

    // Legacy correction still works for unpaid accounts…
    const legacy = await correctRegistration({
      actor: "owner",
      studentId: created.student.id,
      streamId: "english",
      reason: "Fixing an unpaid account stream.",
    });
    assert.equal(legacy.ok, true);

    // …but a paid stream change through the legacy path is refused.
    const paid = await paidStudent("guard@example.test", "9812345623");
    const blocked = await correctRegistration({
      actor: "owner",
      studentId: paid.id,
      streamId: "english",
      reason: "Trying the legacy path on a paid account.",
    });
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.match(blocked.error, /payment-safe stream correction/);
  });
});
