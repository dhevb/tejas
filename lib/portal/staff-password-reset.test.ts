import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import {
  findRedeemableReset,
  hashResetToken,
  maskMobile,
  passwordResetEnabled,
  type ResetAuditEvent,
} from "@/lib/portal/staff-password-reset";
import {
  authenticate,
  issuePasswordReset,
  portalPersistence,
  readStudent,
  redeemPasswordReset,
  registerStudent,
  staffAuditEvents,
} from "@/lib/portal/store";

const FUTURE = "2999-01-01T00:00:00.000Z";
const PAST = "2000-01-01T00:00:00.000Z";

function issued(studentId: string, tokenHash: string, expiresAt: string): ResetAuditEvent {
  return { at: "2026-12-01T00:00:00.000Z", action: "password-reset-issued", studentId, after: { tokenHash, expiresAt } };
}
function completed(studentId: string, tokenHash: string): ResetAuditEvent {
  return { at: "2026-12-01T00:05:00.000Z", action: "password-reset-completed", studentId, after: { tokenHash } };
}

test("only the latest, unexpired, unused token can be redeemed", () => {
  const now = new Date("2026-12-01T00:10:00.000Z");
  const hashA = hashResetToken("token-a");
  const hashB = hashResetToken("token-b");
  // Happy path.
  assert.deepEqual(findRedeemableReset([issued("s1", hashA, FUTURE)], hashA, now), { ok: true, studentId: "s1" });
  // Expired.
  assert.equal(findRedeemableReset([issued("s1", hashA, PAST)], hashA, now).ok, false);
  // Superseded by a newer issue for the same student.
  const superseded = findRedeemableReset([issued("s1", hashA, FUTURE), issued("s1", hashB, FUTURE)], hashA, now);
  assert.equal(superseded.ok, false);
  // Already redeemed.
  assert.equal(findRedeemableReset([issued("s1", hashA, FUTURE), completed("s1", hashA)], hashA, now).ok, false);
  // Unknown token.
  assert.equal(findRedeemableReset([issued("s1", hashA, FUTURE)], hashResetToken("nope"), now).ok, false);
  // Another student's issue does not supersede.
  assert.deepEqual(findRedeemableReset([issued("s1", hashA, FUTURE), issued("s2", hashB, FUTURE)], hashA, now), { ok: true, studentId: "s1" });
  assert.equal(maskMobile("+91 98123 45670"), "••••5670");
});

async function withPortalFile<T>(work: () => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-reset-"));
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

test("file store: staff-issued reset changes the password once and signs out other sessions", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Reset Student",
      parentName: "Reset Parent",
      mobile: "9812345610",
      email: "reset@example.test",
      schoolName: "Reset School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 5,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    assert.equal((await authenticate("reset@example.test", "password12")).ok, true);
    const before = await readStudent(created.student.id);
    assert.ok(before);

    const shortReason = await issuePasswordReset({ actor: "owner", studentId: created.student.id, reason: "short" });
    assert.equal(shortReason.ok, false);
    const issuedReset = await issuePasswordReset({
      actor: "owner",
      studentId: created.student.id,
      reason: "Parent forgot the password; identity verified on call.",
    });
    assert.equal(issuedReset.ok, true);
    if (!issuedReset.ok || !before) return;

    assert.equal((await redeemPasswordReset({ token: "wrong-token-that-is-long-enough", newPassword: "newpassword1" })).ok, false);
    assert.equal((await redeemPasswordReset({ token: issuedReset.token, newPassword: "short" })).ok, false);
    assert.equal((await redeemPasswordReset({ token: issuedReset.token, newPassword: "newpassword1" })).ok, true);

    assert.equal((await authenticate("reset@example.test", "password12")).ok, false);
    assert.equal((await authenticate("reset@example.test", "newpassword1")).ok, true);
    const after = await readStudent(created.student.id);
    assert.ok(after);
    assert.equal((after?.sessionVersion ?? 0) > before.sessionVersion, true);

    // Single use: the same link cannot be redeemed again.
    assert.equal((await redeemPasswordReset({ token: issuedReset.token, newPassword: "anotherpass1" })).ok, false);

    // Audit holds token hashes only — never the token or any password.
    const audit = await staffAuditEvents();
    const blob = JSON.stringify(audit);
    assert.equal(blob.includes(issuedReset.token), false);
    assert.equal(blob.includes("newpassword1"), false);
    assert.equal(audit.some((item) => item.action === "password-reset-issued"), true);
    assert.equal(audit.some((item) => item.action === "password-reset-completed"), true);
  });
});

test("concurrent redemption: exactly one of two simultaneous requests succeeds (Phase 12 race)", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Race Student",
      parentName: "Race Parent",
      mobile: "9812345611",
      email: "race@example.test",
      schoolName: "Race School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 5,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    const before = await readStudent(created.student.id);
    const issuedReset = await issuePasswordReset({
      actor: "owner",
      studentId: created.student.id,
      reason: "Parent forgot the password; identity verified on call.",
    });
    assert.equal(issuedReset.ok, true);
    if (!issuedReset.ok || !before) return;

    // Fire both redemptions at once, as two simultaneous HTTP requests would.
    const [first, second] = await Promise.all([
      redeemPasswordReset({ token: issuedReset.token, newPassword: "winnerpass1" }),
      redeemPasswordReset({ token: issuedReset.token, newPassword: "loserpass12" }),
    ]);
    const successes = [first, second].filter((r) => r.ok);
    assert.equal(successes.length, 1, "exactly one concurrent redemption may succeed");

    // The winning password is the one that works; session bumped exactly once.
    const winnerWorks =
      (await authenticate("race@example.test", "winnerpass1")).ok ||
      (await authenticate("race@example.test", "loserpass12")).ok;
    assert.equal(winnerWorks, true);
    const after = await readStudent(created.student.id);
    assert.equal(after?.sessionVersion, before.sessionVersion + 1);

    // And the token stays dead afterwards.
    assert.equal((await redeemPasswordReset({ token: issuedReset.token, newPassword: "thirdpass123" })).ok, false);
  });
});

test("password reset feature flag is off unless explicitly enabled per environment", () => {
  const previous = process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED;
  try {
    delete process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED;
    assert.equal(passwordResetEnabled(), false);
    process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED = "1";
    assert.equal(passwordResetEnabled(), true);
    process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED = "true";
    assert.equal(passwordResetEnabled(), false);
    process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED = "0";
    assert.equal(passwordResetEnabled(), false);
    process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED = "";
    assert.equal(passwordResetEnabled(), false);
  } finally {
    if (previous === undefined) delete process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED;
    else process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED = previous;
  }
});
