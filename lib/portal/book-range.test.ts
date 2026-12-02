import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { bookFileResponse, parseRangeHeader } from "@/lib/portal/book-file";
import { loadCatalog } from "@/lib/portal/catalog.server";
import { openSession, sealSession } from "@/lib/portal/session";
import {
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  rotateSession,
  setPublication,
} from "@/lib/portal/store";

process.env.TEJAS_PORTAL_DATA_DIR = mkdtempSync(path.join(tmpdir(), "tejas-portal-range-"));
process.env.TEJAS_PORTAL_SECRET = "portal-test-secret-value";
process.env.TEJAS_PORTAL_STORE = "file";

const baseStudent = {
  fullName: "Range Tester",
  parentName: "Parent Tester",
  mobile: "9876543210",
  schoolName: "River School",
  password: "river-pass-8",
};

function readerRequest(bookId: string, headers: Record<string, string> = {}, method = "GET") {
  return new Request(`http://localhost/api/learn/books/${bookId}/file`, {
    method,
    headers: {
      host: "localhost",
      origin: "http://localhost",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
      ...headers,
    },
  });
}

function bookBytes(bookId: string): Buffer {
  const book = loadCatalog().books.find((entry) => entry.id === bookId);
  assert.ok(book, `catalog book ${bookId}`);
  return readFileSync(path.join(process.cwd(), "content/portal/sources", book.sourceFilename));
}

async function entitledStudent(bookId: string, email: string, streamId: string, classLevel: number, utr: string) {
  const created = await registerStudent({ ...baseStudent, email, streamId, classLevel });
  assert.equal(created.ok, true);
  if (!created.ok) throw new Error("registration failed");
  assert.equal((await reportPayment(created.student.id, utr)).ok, true);
  assert.equal(
    (await reviewPayment({ actor: "staff", studentId: created.student.id, bookId, decision: "verified", note: "Range test fee check." })).ok,
    true,
  );
  const student = await readStudent(created.student.id);
  assert.ok(student);
  return student;
}

test("parseRangeHeader handles the full single-range matrix", () => {
  const size = 1000;
  assert.equal(parseRangeHeader(null, size), undefined);
  assert.deepEqual(parseRangeHeader("bytes=0-99", size), { start: 0, end: 99 });
  assert.deepEqual(parseRangeHeader("bytes=100-", size), { start: 100, end: 999 });
  assert.deepEqual(parseRangeHeader("bytes=-50", size), { start: 950, end: 999 });
  assert.deepEqual(parseRangeHeader("bytes=-5000", size), { start: 0, end: 999 });
  assert.deepEqual(parseRangeHeader("bytes=990-9999", size), { start: 990, end: 999 });
  assert.deepEqual(parseRangeHeader("bytes=999-999", size), { start: 999, end: 999 });
  assert.equal(parseRangeHeader("bytes=1000-", size), null);
  assert.equal(parseRangeHeader("bytes=1000-1001", size), null);
  assert.equal(parseRangeHeader("bytes=500-499", size), null);
  assert.equal(parseRangeHeader("bytes=-0", size), null);
  assert.equal(parseRangeHeader("bytes=", size), null);
  assert.equal(parseRangeHeader("bytes=-", size), null);
  assert.equal(parseRangeHeader("bytes=abc-def", size), null);
  assert.equal(parseRangeHeader("items=0-10", size), null);
  assert.equal(parseRangeHeader("bytes=0-1,5-9", size), null);
  assert.equal(parseRangeHeader("bytes=99999999999999999999-", size), null);
  assert.equal(parseRangeHeader("bytes=0-9", 0), null);
});

test("book file serves 200, single ranges with 206, and 416 for bad ranges", async () => {
  assert.equal(
    (await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "Range test publishes one book." })).ok,
    true,
  );
  const student = await entitledStudent("ft-book-1", "range-one@example.test", "technology", 6, "UTRRANGE001");
  const file = bookBytes("ft-book-1");
  const size = file.length;

  // Plain request keeps the classic 200 behaviour, now with range support.
  const full = await bookFileResponse(readerRequest("ft-book-1"), student, "ft-book-1");
  assert.equal(full.status, 200);
  assert.equal(full.headers.get("accept-ranges"), "bytes");
  assert.equal(full.headers.get("content-length"), String(size));
  assert.match(full.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(full.headers.get("content-disposition"), "inline");
  const fullBody = Buffer.from(await full.arrayBuffer());
  assert.equal(fullBody.length, size);
  assert.equal(fullBody.subarray(0, 5).toString(), "%PDF-");

  // First bytes.
  const first = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=0-99" }), student, "ft-book-1");
  assert.equal(first.status, 206);
  assert.equal(first.headers.get("content-range"), `bytes 0-99/${size}`);
  assert.equal(first.headers.get("content-length"), "100");
  assert.match(first.headers.get("cache-control") ?? "", /no-store/);
  assert.deepEqual(Buffer.from(await first.arrayBuffer()), file.subarray(0, 100));

  // Middle range.
  const mid = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=1000-1999" }), student, "ft-book-1");
  assert.equal(mid.status, 206);
  assert.equal(mid.headers.get("content-range"), `bytes 1000-1999/${size}`);
  assert.deepEqual(Buffer.from(await mid.arrayBuffer()), file.subarray(1000, 2000));

  // Last byte only.
  const last = await bookFileResponse(readerRequest("ft-book-1", { range: `bytes=${size - 1}-` }), student, "ft-book-1");
  assert.equal(last.status, 206);
  assert.equal(last.headers.get("content-length"), "1");
  assert.deepEqual(Buffer.from(await last.arrayBuffer()), file.subarray(size - 1));

  // Suffix range.
  const suffix = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=-64" }), student, "ft-book-1");
  assert.equal(suffix.status, 206);
  assert.equal(suffix.headers.get("content-range"), `bytes ${size - 64}-${size - 1}/${size}`);
  assert.deepEqual(Buffer.from(await suffix.arrayBuffer()), file.subarray(size - 64));

  // End beyond the file clamps to the final byte.
  const clamped = await bookFileResponse(
    readerRequest("ft-book-1", { range: `bytes=${size - 10}-${size + 5000}` }),
    student,
    "ft-book-1",
  );
  assert.equal(clamped.status, 206);
  assert.equal(clamped.headers.get("content-range"), `bytes ${size - 10}-${size - 1}/${size}`);
  assert.equal((await clamped.arrayBuffer()).byteLength, 10);

  // Unsatisfiable and malformed ranges are a clean 416, never bytes.
  for (const bad of [`bytes=${size}-`, `bytes=${size + 5}-${size + 9}`, "bytes=abc-def", "bytes=0-1,5-9", "bytes=50-49"]) {
    const res = await bookFileResponse(readerRequest("ft-book-1", { range: bad }), student, "ft-book-1");
    assert.equal(res.status, 416, bad);
    assert.equal(res.headers.get("content-range"), `bytes */${size}`);
    assert.match(res.headers.get("cache-control") ?? "", /no-store/);
    assert.equal((await res.arrayBuffer()).byteLength, 0);
  }

  // HEAD: headers only, still authorized, no body bytes.
  const head = await bookFileResponse(readerRequest("ft-book-1", {}, "HEAD"), student, "ft-book-1");
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), String(size));
  assert.equal(head.headers.get("accept-ranges"), "bytes");
  assert.equal((await head.arrayBuffer()).byteLength, 0);
});

test("range requests enforce session, entitlement and one-device session rotation", async () => {
  const bookId = "mat-class-06";
  const file = bookBytes(bookId);
  const student = await entitledStudent(bookId, "range-maths@example.test", "mathematics", 6, "UTRRANGE002");

  // Entitled maths student gets real ranges from a real Maths book.
  const ok = await bookFileResponse(readerRequest(bookId, { range: "bytes=0-2047" }), student, bookId);
  assert.equal(ok.status, 206);
  assert.equal(ok.headers.get("content-range"), `bytes 0-2047/${file.length}`);
  assert.deepEqual(Buffer.from(await ok.arrayBuffer()), file.subarray(0, 2048));

  // No session at all.
  const anon = await bookFileResponse(readerRequest(bookId, { range: "bytes=0-99" }), null, bookId);
  assert.equal(anon.status, 401);
  assert.equal((await anon.text()).includes("%PDF"), false);
  const anonHead = await bookFileResponse(readerRequest(bookId, {}, "HEAD"), null, bookId);
  assert.equal(anonHead.status, 401);

  // Entitlement failures stay 403 on range requests too.
  const unpaid = await registerStudent({ ...baseStudent, email: "range-unpaid@example.test", streamId: "mathematics", classLevel: 6 });
  assert.equal(unpaid.ok, true);
  if (unpaid.ok) {
    const unpaidStudent = await readStudent(unpaid.student.id);
    const denied = await bookFileResponse(readerRequest(bookId, { range: "bytes=0-99" }), unpaidStudent, bookId);
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).reason, "unpaid");
    const wrongClass = await bookFileResponse(readerRequest("mat-class-07", { range: "bytes=0-99" }), student, "mat-class-07");
    assert.equal(wrongClass.status, 403);
    assert.equal((await wrongClass.json()).reason, "wrong_class");
  }

  // Non-reader fetches (direct navigation shape) are refused, range or not.
  const direct = await bookFileResponse(
    new Request(`http://localhost/api/learn/books/${bookId}/file`, { headers: { host: "localhost", range: "bytes=0-99" } }),
    student,
    bookId,
  );
  assert.equal(direct.status, 403);

  // One-device rule: rotating the session (second sign-in) kills the old
  // session, so its later range requests resolve to no student -> 401.
  const resolve = async (sealed: string) => {
    const opened = await openSession(sealed);
    if (!opened) return null;
    const current = await readStudent(opened.studentId);
    return current && current.sessionVersion === opened.sessionVersion ? current : null;
  };
  const firstSession = await sealSession(student.id, student.sessionVersion);
  assert.ok(await resolve(firstSession));
  const before = await bookFileResponse(readerRequest(bookId, { range: "bytes=0-99" }), await resolve(firstSession), bookId);
  assert.equal(before.status, 206);
  await rotateSession(student.id);
  assert.equal(await resolve(firstSession), null);
  const after = await bookFileResponse(readerRequest(bookId, { range: "bytes=0-99" }), await resolve(firstSession), bookId);
  assert.equal(after.status, 401);
});
