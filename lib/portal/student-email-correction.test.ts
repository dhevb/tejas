import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

/**
 * Phase 10: owner email correction repairs a malformed login email without
 * touching passwords/entitlements, refuses duplicates and undocumented
 * changes, and writes a masked audit event.
 */
const dir = mkdtempSync(path.join(tmpdir(), "tejas-email-correction-"));
process.env.TEJAS_PORTAL_STORE = "file";
process.env.TEJAS_PORTAL_DATA_DIR = dir;

const student = (id: string, email: string) => ({
  id,
  createdAt: "2026-12-01T09:07:56.645263+00:00",
  fullName: "Test Student",
  parentName: "Parent",
  mobile: "9999999999",
  email,
  schoolName: "Test School",
  passwordHash: "hash",
  passwordSalt: "salt",
  streamId: "english",
  classLevel: 5,
  sessionVersion: 1,
});

mkdirSync(dir, { recursive: true });
writeFileSync(
  path.join(dir, "portal.json"),
  JSON.stringify({
    students: [
      student("11111111-1111-4111-8111-111111111111", "poplineena60@gmail.comil.com"),
      student("22222222-2222-4222-8222-222222222222", "other@example.com"),
    ],
    entitlements: [],
    attempts: [],
    audit: [],
    publication: { books: {}, tests: {} },
  }),
);

const loadStore = () => import("./store");
const readDbFile = () => JSON.parse(readFileSync(path.join(dir, "portal.json"), "utf8"));
const VINAYAK = "11111111-1111-4111-8111-111111111111";
const REASON = "Ownership verified against registered mobile and verified payments.";

test("maskEmailForAudit never exposes a full address", async () => {
  const { maskEmailForAudit } = await loadStore();
  assert.equal(maskEmailForAudit("poplineena60@gmail.com"), "po***@gmail.com");
  assert.equal(maskEmailForAudit("x"), "***");
});

test("malformed registration email can be corrected with a documented reason", async () => {
  const { correctStudentEmail } = await loadStore();
  const result = await correctStudentEmail({
    actor: "recovery",
    studentId: VINAYAK,
    newEmail: "Poplineena60@Gmail.com",
    reason: REASON,
  });
  assert.equal(result.ok, true);
  const db = readDbFile();
  const saved = db.students.find((s: { id: string }) => s.id === VINAYAK);
  assert.equal(saved.email, "poplineena60@gmail.com");
  assert.equal(saved.passwordHash, "hash", "password must be untouched");
  const ev = db.audit.find((a: { action: string }) => a.action === "correct-email");
  assert.ok(ev, "audit event recorded");
  assert.equal(ev.actor, "recovery");
  assert.equal(ev.before.email, "po***@gmail.comil.com");
  assert.equal(ev.after.email, "po***@gmail.com");
  assert.ok(!JSON.stringify(ev).includes("poplineena60"), "full email must not appear in audit");
});

test("duplicate, invalid, unchanged and undocumented corrections are refused", async () => {
  const { correctStudentEmail } = await loadStore();
  const duplicate = await correctStudentEmail({
    actor: "recovery", studentId: VINAYAK, newEmail: "other@example.com", reason: REASON,
  });
  assert.equal(duplicate.ok, false);

  const invalid = await correctStudentEmail({
    actor: "recovery", studentId: VINAYAK, newEmail: "not-an-email", reason: REASON,
  });
  assert.equal(invalid.ok, false);

  const unchanged = await correctStudentEmail({
    actor: "recovery", studentId: VINAYAK, newEmail: "poplineena60@gmail.com", reason: REASON,
  });
  assert.equal(unchanged.ok, false);

  const noReason = await correctStudentEmail({
    actor: "recovery", studentId: VINAYAK, newEmail: "new@example.com", reason: "fixed",
  });
  assert.equal(noReason.ok, false);

  const ghost = await correctStudentEmail({
    actor: "recovery", studentId: "99999999-9999-4999-8999-999999999999", newEmail: "new@example.com", reason: REASON,
  });
  assert.equal(ghost.ok, false);

  const db = readDbFile();
  assert.equal(
    db.audit.filter((a: { action: string }) => a.action === "correct-email").length,
    1,
    "refused corrections must not write audit events",
  );
});
