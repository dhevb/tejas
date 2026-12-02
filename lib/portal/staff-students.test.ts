import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { duplicateCandidates, retakeAllowedByGrants } from "@/lib/portal/staff-students";
import {
  approveRetake,
  portalPersistence,
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  setPublication,
  staffDuplicateCandidates,
  staffStudentDetail,
  startAttempt,
  submitAttempt,
} from "@/lib/portal/store";

async function withPortalFile<T>(work: () => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-students-"));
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

test("retake grants: first attempt free, each grant permits one more", () => {
  const grant = { testId: "mat-c05-mt01", at: "2026-12-01T00:00:00.000Z", actor: "owner", reason: "Approved for practice." };
  assert.equal(retakeAllowedByGrants({ closedAttempts: 0, grants: [], testId: "mat-c05-mt01" }), true);
  assert.equal(retakeAllowedByGrants({ closedAttempts: 1, grants: [], testId: "mat-c05-mt01" }), false);
  assert.equal(retakeAllowedByGrants({ closedAttempts: 1, grants: [grant], testId: "mat-c05-mt01" }), true);
  assert.equal(retakeAllowedByGrants({ closedAttempts: 2, grants: [grant], testId: "mat-c05-mt01" }), false);
  assert.equal(retakeAllowedByGrants({ closedAttempts: 1, grants: [grant], testId: "mat-c05-mt02" }), false);
});

test("duplicate candidates group by email, mobile and name+class only", () => {
  const students = [
    { id: "a", fullName: "Ravi Kumar", email: "ravi@example.test", mobile: "9812345670", classLevel: 6 },
    { id: "b", fullName: "Ravi Kumar", email: "ravi2@example.test", mobile: "+91 98123 45670", classLevel: 6 },
    { id: "c", fullName: "Sita Devi", email: "sita@example.test", mobile: "9812345671", classLevel: 7 },
    { id: "d", fullName: "Aman Gupta", email: "RAVI@example.test", mobile: "9812345672", classLevel: 8 },
  ];
  const groups = duplicateCandidates(students);
  const byReason = new Map(groups.map((group) => [group.reason, group.studentIds]));
  assert.deepEqual(new Set(byReason.get("same_email")), new Set(["a", "d"]));
  assert.deepEqual(new Set(byReason.get("same_mobile")), new Set(["a", "b"]));
  assert.deepEqual(new Set(byReason.get("same_name_class")), new Set(["a", "b"]));
  assert.equal(groups.some((group) => group.studentIds.includes("c")), false);
});

test("owner retake grant unlocks one more attempt and stays auditable", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Retake Student",
      parentName: "Retake Parent",
      mobile: "9812345680",
      email: "retake@example.test",
      schoolName: "Retake School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 5,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal((await reportPayment(created.student.id, "UTRRETAKE0001")).ok, true);
    assert.equal((await reviewPayment({ actor: "owner", studentId: created.student.id, bookId: "mat-class-05", decision: "verified", note: "Bank credit checked." })).ok, true);
    assert.equal((await setPublication({ actor: "owner", kind: "book", id: "mat-class-05", status: "published", reason: "Publish for retake workflow test." })).ok, true);
    assert.equal((await setPublication({ actor: "owner", kind: "test", id: "mat-c05-mt01", status: "published", reason: "Publish for retake workflow test." })).ok, true);

    const student = await readStudent(created.student.id);
    assert.ok(student);
    if (!student) return;
    const first = await startAttempt(student, "mat-c05-mt01");
    assert.equal(first.ok, true);
    if (!first.ok) return;
    assert.equal((await submitAttempt(student, first.attemptId, {})).ok, true);

    const blocked = await startAttempt(student, "mat-c05-mt01");
    assert.equal(blocked.ok, false);

    const shortReason = await approveRetake({ actor: "owner", studentId: student.id, testId: "mat-c05-mt01", reason: "short" });
    assert.equal(shortReason.ok, false);
    const granted = await approveRetake({ actor: "owner", studentId: student.id, testId: "mat-c05-mt01", reason: "Student reported a power cut during the first attempt." });
    assert.equal(granted.ok, true);

    const second = await startAttempt(student, "mat-c05-mt01");
    assert.equal(second.ok, true);
    if (!second.ok) return;
    assert.notEqual(second.attemptId, first.attemptId);

    const detail = await staffStudentDetail(student.id);
    assert.ok(detail);
    assert.equal(detail?.retakeGrants.length, 1);
    assert.equal(detail?.attempts.length, 2);
    assert.equal(detail?.audit.some((item) => item.action === "approve-retake"), true);
    // The first (submitted) attempt is immutable history.
    assert.equal(detail?.attempts.filter((attempt) => attempt.status === "submitted").length, 1);
  });
});

test("duplicate candidates surface through the store with masked mobile keys", async () => {
  await withPortalFile(async () => {
    const base = {
      parentName: "Dup Parent",
      schoolName: "Dup School",
      password: "password12",
      streamId: "mathematics" as const,
      classLevel: 6,
    };
    const one = await registerStudent({ ...base, fullName: "Dup One", email: "dup1@example.test", mobile: "9812345690" });
    const two = await registerStudent({ ...base, fullName: "Dup Two", email: "dup2@example.test", mobile: "+91 98123 45690" });
    assert.equal(one.ok, true);
    assert.equal(two.ok, true);
    const groups = await staffDuplicateCandidates();
    const mobileGroup = groups.find((group) => group.reason === "same_mobile");
    assert.ok(mobileGroup);
    assert.equal(mobileGroup?.key, "mobile ••••5690");
    assert.equal(mobileGroup?.students.length, 2);
  });
});
