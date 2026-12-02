import assert from "node:assert/strict";
import { test } from "node:test";

import {
  parseStaffAuditQuery,
  queryStaffAudit,
  staffAuditCsv,
  type StaffAuditRowLike,
} from "@/lib/portal/staff-audit";

const OWNER_ROWS: (StaffAuditRowLike & { actor: string; studentId: string | null; reason: string })[] = [
  { id: "3", at: "2026-12-03T00:00:00.000Z", actor: "owner", action: "approve-retake", studentId: "stu-1", reason: "Power cut during attempt" },
  { id: "2", at: "2026-12-02T00:00:00.000Z", actor: "owner", action: "set-publication", studentId: null, reason: "Publish book" },
  { id: "1", at: "2026-12-01T00:00:00.000Z", actor: "owner", action: "review-payment", studentId: "stu-2", reason: "Bank credit checked" },
];

test("audit query filters by action and searches owner-visible fields", () => {
  const byAction = queryStaffAudit(OWNER_ROWS, { page: 1, pageSize: 25, q: "", action: "set-publication" });
  assert.equal(byAction.total, 1);
  assert.equal(byAction.items[0].id, "2");
  const byText = queryStaffAudit(OWNER_ROWS, { page: 1, pageSize: 25, q: "power cut", action: "" });
  assert.equal(byText.total, 1);
  assert.equal(byText.items[0].action, "approve-retake");
  const actions = queryStaffAudit(OWNER_ROWS, { page: 1, pageSize: 25, q: "", action: "" }).actions;
  assert.deepEqual(actions, ["approve-retake", "review-payment", "set-publication"]);
});

test("audit pagination clamps page and pageSize", () => {
  const query = parseStaffAuditQuery(new URLSearchParams("page=99&pageSize=500"));
  assert.equal(query.pageSize, 100);
  const result = queryStaffAudit(OWNER_ROWS, { ...query, q: "", action: "" });
  assert.equal(result.pages, 1);
  assert.equal(result.page, 1);
  const paged = queryStaffAudit(OWNER_ROWS, { page: 2, pageSize: 2, q: "", action: "" });
  assert.equal(paged.items.length, 1);
  assert.equal(paged.items[0].id, "1");
});

test("reviewer-minimised rows can only be searched by visible fields", () => {
  const reviewerRows = OWNER_ROWS.map(({ id, at, action }) => ({ id, at, action }));
  const leak = queryStaffAudit(reviewerRows, { page: 1, pageSize: 25, q: "power cut", action: "" });
  assert.equal(leak.total, 0);
  const visible = queryStaffAudit(reviewerRows, { page: 1, pageSize: 25, q: "publication", action: "" });
  assert.equal(visible.total, 1);
});

test("audit CSV carries ISO and IST timestamps with escaping", () => {
  const csv = staffAuditCsv([{ ...OWNER_ROWS[0], reason: 'Reason, with "quotes"' }]);
  assert.match(csv, /^at_iso,at_ist,actor,action,student_id,reason\n/);
  assert.match(csv, /2026-12-03T00:00:00\.000Z,"03 Dec 2026, 5:30:00 am IST",owner,approve-retake,stu-1,"Reason, with ""quotes"""/);
});
