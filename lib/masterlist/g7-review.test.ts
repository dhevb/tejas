import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseOwnerFileDownloadPath } from "../registration/owner-file-download";

const read = (path: string) => readFileSync(path, "utf8");
const dashboard = read("app/schools/register/review/review-dashboard.tsx");

test("N1: headline student figures are confirmed-only, with an OMR sheet count", () => {
  assert.match(dashboard, /Confirmed unique students/);
  assert.match(dashboard, /OMR sheets \(student × stream\)/);
  assert.match(dashboard, /row\.paymentStatus === "confirmed"/);
  assert.match(dashboard, /Unique students \(all statuses\)/);
});

test("N2: rejected card shows counts only, never money as received", () => {
  assert.match(dashboard, /Rejected registrations \(not payable\)/);
  assert.match(dashboard, /Rejected and refund amounts are not counted as received/);
  assert.equal(dashboard.includes("Rejected TEJAS (not received)"), false);
  assert.equal(dashboard.includes("Rejected gross"), false);
});

test("N3/N4: payment decisions need an on-screen confirmation; Back to pending exists", () => {
  assert.match(dashboard, /aria-label="Confirm payment decision"/);
  assert.match(dashboard, /Back to pending/);
  assert.match(dashboard, /UTR \/ reference:/);
  assert.match(dashboard, /requestStatus\("awaiting_payment"\)/);
  // Reason is mandatory for reject / refund / back-to-pending.
  assert.match(dashboard, /status === "awaiting_payment"\) &&\s*\n?\s*note\.trim\(\)\.length < 5/);
});

test("N5: owner file downloads accept any four-digit reference year", () => {
  const suffix = "ABCDEFGHJKLMNPQRSTUV";
  assert.equal(
    parseOwnerFileDownloadPath(`/api/register/admin/registrations/TEJAS-2026-${suffix}/file`),
    `/api/register/admin/registrations/TEJAS-2026-${suffix}/file`,
  );
  assert.equal(
    parseOwnerFileDownloadPath(`/api/register/admin/registrations/TEJAS-2027-${suffix}/file?kind=receipt`),
    `/api/register/admin/registrations/TEJAS-2027-${suffix}/file?kind=receipt`,
  );
  assert.equal(parseOwnerFileDownloadPath(`/api/register/admin/registrations/TEJAS-202-${suffix}/file`), null);
  assert.equal(parseOwnerFileDownloadPath("/schools/register/review"), null);
});

test("N6: neutral owner login wording and no public link to the review page", () => {
  assert.match(dashboard, /Enter the owner password to continue\./);
  assert.equal(dashboard.includes("owner access token configured on the server"), false);
  const registerPage = read("app/schools/register/page.tsx");
  assert.equal(registerPage.includes("/schools/register/review"), false);
});
