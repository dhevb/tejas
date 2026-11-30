import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { GET as bookFileGet } from "@/app/api/learn/books/[bookId]/file/route";
import { bookFileResponse } from "@/lib/portal/book-file";
import { POST as loginPost } from "@/app/api/learn/login/route";
import { POST as registerPost } from "@/app/api/learn/register/route";
import { POST as publicationPost } from "@/app/api/learn/staff/publication/route";
import { authResult } from "@/lib/portal/auth-result";
import { loadCatalog } from "@/lib/portal/catalog.server";
import { isContentQaStudent, retakesAllowedFor } from "@/lib/portal/content-qa";
import { booksForLearner, decideAccess, quoteFee, streamAcceptsClass } from "@/lib/portal/model";
import { openSession, sealSession, sessionKey } from "@/lib/portal/session";
import {
  accessFor,
  dashboard,
  readOwnAttempt,
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  rotateSession,
  setPublication,
  publicBookPublication,
  staffOverview,
  startAttempt,
  submitAttempt,
  updateProfile,
  correctRegistration,
} from "@/lib/portal/store";
import { EBOOK_SALE_OPEN } from "@/lib/registration/fee";

process.env.TEJAS_PORTAL_DATA_DIR = mkdtempSync(path.join(tmpdir(), "tejas-portal-"));
process.env.TEJAS_PORTAL_SECRET = "portal-test-secret-value";
process.env.TEJAS_PORTAL_STORE = "file";

/** Next.js types mark NODE_ENV readonly. The property remains writable at runtime. */
function assignNodeEnv(value: string | undefined) {
  if (value === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
  else Reflect.set(process.env, "NODE_ENV", value);
}

const baseStudent = {
  fullName: "Asha Rao",
  parentName: "Meera Rao",
  mobile: "9876543210",
  schoolName: "River School",
  password: "river-pass-8",
};

test("the catalog keeps Future Tech extracts and owner-supplied English/Mathematics packs", () => {
  const catalog = loadCatalog();
  assert.equal(catalog.books.some((book) => book.id === "ft-book-1"), true);
  assert.equal(catalog.books.some((book) => book.id === "ft-book-2"), true);
  assert.equal(catalog.books.some((book) => book.id === "eng-class-05"), true);
  assert.equal(catalog.books.some((book) => book.id === "mat-class-09"), true);
  assert.equal(catalog.books.some((book) => book.id === "mat-class-10" && book.mappingStatus === "extracted"), true);
  assert.equal(catalog.tests.filter((item) => item.bookId === "mat-class-10").length, 5);
  const ftTests = catalog.tests.filter((item) => item.streamId === "technology");
  assert.equal(ftTests.length, 10);
  assert.equal(ftTests.reduce((sum, item) => sum + item.questionCount, 0), 250);
  for (const item of ftTests) {
    assert.equal(item.questionCount, 25);
    assert.equal(item.questions.length, 25);
    assert.equal(item.answerKeyAvailable, true);
    item.questions.forEach((question, index) => {
      assert.equal(question.number, index + 1);
      assert.deepEqual(question.options.map((option) => option.key), ["A", "B", "C", "D"]);
      assert.equal(question.correctCompact, question.correctExplanationRow);
      assert.equal(question.correct, question.correctCompact);
    });
  }
  const first = ftTests[0];
  assert.equal(first.questions.map((question) => question.correct).join(""), "CADCBCABADADABADBCBDBACDC");
  assert.equal(catalog.flags.some((flag) => flag.code === "missing-mocks"), false);
  assert.equal(catalog.flags.some((flag) => flag.code === "english-mathematics-absent"), false);
  assert.equal(catalog.books.filter((book) => book.streamId === "english" || book.streamId === "mathematics").length, 16);
  assert.equal(
    catalog.tests.filter((test) => {
      const book = catalog.books.find((item) => item.id === test.bookId);
      return book?.streamId === "english" || book?.streamId === "mathematics";
    }).length,
    80,
  );
  assert.equal(catalog.flags.some((flag) => flag.code === "class-mapping-conflict"), true);
  assert.equal(catalog.flags.some((flag) => flag.code === "pdf-text-layer"), true);
  assert.equal(EBOOK_SALE_OPEN, true);
});

test("class lists follow the stream and the fee stays with one book", () => {
  const catalog = loadCatalog();
  assert.equal(streamAcceptsClass("english", 3), true);
  assert.equal(streamAcceptsClass("english", 2), false);
  assert.equal(streamAcceptsClass("mathematics", 10), true);
  assert.equal(streamAcceptsClass("technology", 5), false);
  assert.equal(streamAcceptsClass("technology", 6), true);
  assert.deepEqual(booksForLearner(catalog, "technology", 7).map((book) => book.id), ["ft-book-1"]);
  assert.deepEqual(booksForLearner(catalog, "technology", 9).map((book) => book.id), ["ft-book-2"]);
  assert.deepEqual(booksForLearner(catalog, "english", 7).map((book) => book.id), ["eng-class-07"]);
  assert.deepEqual(booksForLearner(catalog, "mathematics", 7).map((book) => book.id), ["mat-class-07"]);
  const class7 = quoteFee(catalog, "technology", 7);
  assert.equal(class7.status, "payable");
  if (class7.status === "payable") {
    assert.equal(class7.bookId, "ft-book-1");
    assert.equal(class7.amountInr, 49);
    assert.equal(class7.includedMockTests, 5);
    assert.equal(class7.mockTestAmountInr, 0);
  }
  const class9 = quoteFee(catalog, "technology", 9);
  assert.equal(class9.status, "payable");
  if (class9.status === "payable") assert.equal(class9.bookId, "ft-book-2");
  assert.equal(quoteFee(catalog, "english", 5).status, "payable");
  assert.equal(quoteFee(catalog, "mathematics", 10).status, "payable");
  if (quoteFee(catalog, "mathematics", 10).status === "payable") {
    assert.equal(quoteFee(catalog, "mathematics", 10).includedMockTests, 5);
  }
  assert.equal(quoteFee(catalog, "mathematics", 5).status, "payable");
  assert.deepEqual(booksForLearner(catalog, "mathematics", 10).map((book) => book.id), ["mat-class-10"]);
  const syllabusCompanion = decideAccess({
    catalog,
    streamId: "technology",
    classLevel: 9,
    bookId: "ft-book-1",
    bookPublished: true,
    testPublished: true,
    paid: true,
  });
  assert.equal(syllabusCompanion.ok, true);
  const deniedOtherStream = decideAccess({
    catalog,
    streamId: "technology",
    classLevel: 9,
    bookId: "eng-class-09",
    bookPublished: true,
    testPublished: true,
    paid: true,
  });
  assert.equal(deniedOtherStream.ok, false);
  if (!deniedOtherStream.ok) assert.equal(deniedOtherStream.reason, "wrong_stream");
});

test("a student keeps the registered stream and class, and content stays closed until payment and publication", async () => {
  const created = await registerStudent({ ...baseStudent, email: "asha@example.test", streamId: "technology", classLevel: 7 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const blocked = await updateProfile(created.student.id, { classLevel: 10, streamId: "english" });
  assert.equal(blocked.ok, false);
  const stored = await readStudent(created.student.id);
  assert.equal(stored?.classLevel, 7);
  assert.equal(stored?.streamId, "technology");
  assert.ok(stored);
  if (!stored) return;

  const otherBook = await accessFor(stored, "ft-book-2", "ft-b2-mt01");
  assert.equal(otherBook.ok, false);
  if (!otherBook.ok) assert.equal(otherBook.reason, "wrong_class");
  const beforePay = await accessFor(stored, "ft-book-1", "ft-b1-mt01");
  assert.equal(beforePay.ok, false);
  if (!beforePay.ok) assert.equal(beforePay.reason, "unpublished");

  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "Approved for this review environment." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b1-mt01", status: "published", reason: "Questions checked against the booklet." })).ok, true);
  const unpaid = await accessFor(stored, "ft-book-1", "ft-b1-mt01");
  assert.equal(unpaid.ok, false);
  if (!unpaid.ok) assert.equal(unpaid.reason, "unpaid");

  assert.equal((await reportPayment(stored.id, "UTR49ASHA01")).ok, true);
  const reported = await accessFor(stored, "ft-book-1");
  assert.equal(reported.ok, false);
  assert.equal((await reviewPayment({ actor: "staff", studentId: stored.id, bookId: "ft-book-1", decision: "verified", note: "Bank credit matched." })).ok, true);

  const open = await accessFor(stored, "ft-book-1", "ft-b1-mt01");
  assert.equal(open.ok, true);
  const started = await startAttempt(stored, "ft-b1-mt01");
  assert.equal(started.ok, true);
  if (!started.ok) return;
  const packed = JSON.stringify(started);
  assert.equal(packed.includes("explanation"), false);
  assert.equal(packed.includes("correctCompact"), false);
  assert.equal(started.questions.length, 25);
  assert.equal("correct" in started.questions[0], false);

  const answers: Record<string, string> = {};
  for (const question of loadCatalog().tests[0].questions) {
    if (question.correct) answers[String(question.number)] = question.correct;
  }
  const submitted = await submitAttempt(stored, started.attemptId, answers);
  assert.equal(submitted.ok, true);
  if (!submitted.ok) return;
  assert.equal(submitted.score, 25);
  const own = await readOwnAttempt(stored.id, submitted.attemptId);
  assert.equal(own?.attempt.score, 25);
  const stranger = await registerStudent({ ...baseStudent, fullName: "Dev Iyer", email: "dev@example.test", streamId: "technology", classLevel: 9 });
  assert.equal(stranger.ok, true);
  if (!stranger.ok) return;
  assert.equal(await readOwnAttempt(stranger.student.id, submitted.attemptId), null);
  const class9 = await readStudent(stranger.student.id);
  assert.ok(class9);
  if (!class9) return;
  const class9View = await dashboard(class9);
  assert.deepEqual(class9View.books.map((book) => book.id), ["ft-book-1", "ft-book-2"]);
  assert.equal(class9View.books.every((book) => book.canRead === false), true);

  const catalogStillClosed = JSON.parse(readFileSync(path.join(process.cwd(), "content/portal/catalog.json"), "utf8")) as { tests: { publicationStatus: string }[] };
  assert.equal(catalogStillClosed.tests.every((item) => item.publicationStatus === "awaiting_approval"), true);

  const corrected = await correctRegistration({
    actor: "staff",
    studentId: stored.id,
    classLevel: 9,
    reason: "School confirmed the class was entered as 7.",
  });
  assert.equal(corrected.ok, true);
  const moved = await readStudent(stored.id);
  assert.equal(moved?.classLevel, 9);
  const oldBook = await accessFor(moved!, "ft-book-1");
  assert.equal(oldBook.ok, false);
  // Class 9 Future Tech syllabus includes Book 1, but payment was superseded by the correction.
  if (!oldBook.ok) assert.equal(oldBook.reason, "unpaid");
  const audit = (await staffOverview()).audit.find((item) => item.action === "correct-registration" && item.studentId === stored.id);
  assert.ok(audit);
  assert.equal(audit?.actor, "staff");
});

test("english registration quotes the approved ₹49 e-book when class content exists", async () => {
  const created = await registerStudent({ ...baseStudent, fullName: "Nia Sen", email: "nia@example.test", streamId: "english", classLevel: 5 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) return;
  const view = await dashboard(student);
  assert.equal(view.books.length, 1);
  assert.equal(view.quote.status, "payable");
  if (view.quote.status === "payable") {
    assert.equal(view.quote.amountInr, 49);
    assert.equal(view.quote.includedMockTests, 5);
  }
  assert.equal((await registerStudent({ ...baseStudent, email: "young@example.test", streamId: "technology", classLevel: 5 })).ok, false);
  assert.equal((await registerStudent({ ...baseStudent, email: "low@example.test", streamId: "english", classLevel: 2 })).ok, false);
});

test("an unsigned publication request is refused and a local publication records the staff identity", async () => {
  const page = readFileSync(path.join(process.cwd(), "app/learn/staff/page.tsx"), "utf8");
  const consoleSource = readFileSync(path.join(process.cwd(), "app/learn/staff/staff-console.tsx"), "utf8");
  assert.equal(page.includes("does not deploy the site or write production data"), false);
  assert.equal(consoleSource.includes("does not change production data"), false);
  assert.equal(page.includes("writes that status to the production database"), true);
  const refused = await publicationPost(new Request("http://localhost/api/learn/staff/publication", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost", host: "localhost" },
    body: JSON.stringify({ kind: "book", id: "ft-book-1", status: "published", reason: "This request has no staff session." }),
  }));
  assert.equal(refused.status, 401);
  const created = await registerStudent({ ...baseStudent, fullName: "Local Student", email: "local-pub@example.test", streamId: "technology", classLevel: 7 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) return;
  const closed = await accessFor(student, "ft-book-1", "ft-b1-mt02");
  assert.equal(closed.ok, false);
  if (!closed.ok) assert.equal(closed.reason, "unpublished");
  const saved = await setPublication({ actor: "reviewer@example.test", kind: "test", id: "ft-b1-mt02", status: "published", reason: "Local check of the audit record only." });
  assert.equal(saved.ok, true);
  const audit = (await staffOverview()).audit.find((item) => item.action === "set-publication" && item.actor === "reviewer@example.test");
  assert.ok(audit);
  assert.equal(audit?.reason, "Local check of the audit record only.");
  const stillClosed = await accessFor(student, "ft-book-1", "ft-b1-mt02");
  assert.equal(stillClosed.ok, false);
});

function readerRequest(bookId: string, headers: Record<string, string> = {}) {
  return new Request(`http://localhost/api/learn/books/${bookId}/file`, {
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

test("the e-book file route refuses an anonymous request", async () => {
  const response = await bookFileGet(new Request("http://localhost/api/learn/books/ft-book-1/file"), { params: Promise.resolve({ bookId: "ft-book-1" }) });
  assert.equal(response.status, 401);
  const body = await response.text();
  assert.equal(body.includes("%PDF"), false);
});

test("the e-book reader renders pages in the app and the file route checks the reader, the class and the fee", async () => {
  const reader = readFileSync(path.join(process.cwd(), "app/learn/books/[bookId]/reader.tsx"), "utf8");
  const page = readFileSync(path.join(process.cwd(), "app/learn/books/[bookId]/page.tsx"), "utf8");
  assert.equal(reader.includes("<iframe"), false);
  assert.equal(reader.includes("createObjectURL"), false);
  assert.equal(reader.includes("drive.google"), false);
  assert.equal(reader.includes("docs.google"), false);
  assert.equal(page.includes("/content/portal"), false);
  assert.equal(reader.includes("pdf.worker.min.mjs"), true);

  const created = await registerStudent({ ...baseStudent, fullName: "Reader One", email: "reader-one@example.test", streamId: "technology", classLevel: 6 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) return;

  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "awaiting_approval", reason: "Local reader check returns one book to review." })).ok, true);
  const closed = await bookFileResponse(readerRequest("ft-book-1"), student, "ft-book-1");
  assert.equal(closed.status, 403);
  assert.equal((await closed.json()).reason, "unpublished");

  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "Local reader check for one book." })).ok, true);
  const unpaid = await bookFileResponse(readerRequest("ft-book-1"), student, "ft-book-1");
  assert.equal(unpaid.status, 403);
  assert.equal((await unpaid.json()).reason, "unpaid");
  const wrongClass = await bookFileResponse(readerRequest("ft-book-2"), student, "ft-book-2");
  assert.equal(wrongClass.status, 403);
  assert.equal((await wrongClass.json()).reason, "wrong_class");

  assert.equal((await reportPayment(student.id, "UTR49READER")).ok, true);
  assert.equal((await reviewPayment({ actor: "staff", studentId: student.id, bookId: "ft-book-1", decision: "verified", note: "Local reader fee check." })).ok, true);
  const direct = await bookFileResponse(new Request("http://localhost/api/learn/books/ft-book-1/file", { headers: { host: "localhost" } }), student, "ft-book-1");
  assert.equal(direct.status, 403);
  assert.equal((await direct.text()).includes("%PDF"), false);
  const foreign = await bookFileResponse(readerRequest("ft-book-1", { origin: "https://evil.test" }), student, "ft-book-1");
  assert.equal(foreign.status, 403);
  assert.equal((await foreign.text()).includes("%PDF"), false);

  const opened = await bookFileResponse(readerRequest("ft-book-1"), student, "ft-book-1");
  assert.equal(opened.status, 200);
  assert.equal(opened.headers.get("content-type"), "application/pdf");
  assert.equal(opened.headers.get("content-disposition"), "inline");
  const bytes = Buffer.from(await opened.arrayBuffer());
  assert.equal(bytes.subarray(0, 5).toString(), "%PDF-");
  assert.equal(opened.headers.get("cache-control"), "private, max-age=86400");
  assert.equal(opened.headers.get("accept-ranges"), "bytes");
  assert.equal(opened.headers.get("content-length"), String(bytes.length));
  const etag = opened.headers.get("etag");
  assert.ok(etag);

  // HTTP Range: 206 with the exact slice, still entitlement-gated and private.
  const partial = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=0-1023" }), student, "ft-book-1");
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get("content-range"), `bytes 0-1023/${bytes.length}`);
  assert.equal(partial.headers.get("content-length"), "1024");
  assert.equal(partial.headers.get("accept-ranges"), "bytes");
  assert.equal(partial.headers.get("cache-control"), "private, max-age=86400");
  assert.deepEqual(Buffer.from(await partial.arrayBuffer()), bytes.subarray(0, 1024));

  const tail = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=-100" }), student, "ft-book-1");
  assert.equal(tail.status, 206);
  assert.equal(tail.headers.get("content-range"), `bytes ${bytes.length - 100}-${bytes.length - 1}/${bytes.length}`);
  assert.deepEqual(Buffer.from(await tail.arrayBuffer()), bytes.subarray(bytes.length - 100));

  const beyond = await bookFileResponse(readerRequest("ft-book-1", { range: `bytes=${bytes.length}-` }), student, "ft-book-1");
  assert.equal(beyond.status, 416);
  assert.equal(beyond.headers.get("content-range"), `bytes */${bytes.length}`);
  await beyond.arrayBuffer();

  const staleIfRange = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=0-9", "if-range": '"stale"' }), student, "ft-book-1");
  assert.equal(staleIfRange.status, 200);
  await staleIfRange.body?.cancel();
  const freshIfRange = await bookFileResponse(readerRequest("ft-book-1", { range: "bytes=0-9", "if-range": etag }), student, "ft-book-1");
  assert.equal(freshIfRange.status, 206);
  await freshIfRange.arrayBuffer();

  const notModified = await bookFileResponse(readerRequest("ft-book-1", { "if-none-match": etag }), student, "ft-book-1");
  assert.equal(notModified.status, 304);

  // A Range header never bypasses entitlement or the reader-only check.
  const rangeWrongClass = await bookFileResponse(readerRequest("ft-book-2", { range: "bytes=0-1023" }), student, "ft-book-2");
  assert.equal(rangeWrongClass.status, 403);
  assert.equal(rangeWrongClass.headers.get("cache-control"), "no-store");
  const rangeDirect = await bookFileResponse(
    new Request("http://localhost/api/learn/books/ft-book-1/file", { headers: { host: "localhost", range: "bytes=0-1023" } }),
    student,
    "ft-book-1",
  );
  assert.equal(rangeDirect.status, 403);
  assert.equal((await rangeDirect.text()).includes("%PDF"), false);

  const missing = await bookFileResponse(readerRequest("not-a-book"), student, "not-a-book");
  assert.equal(missing.status, 404);
  assert.equal((await missing.text()).includes("%PDF"), false);
});

test("a second sign-in replaces the only active session", async () => {
  const created = await registerStudent({ ...baseStudent, fullName: "Om Das", email: "om@example.test", streamId: "mathematics", classLevel: 4 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const first = await sealSession(created.student.id, 1);
  const replacement = await rotateSession(created.student.id);
  assert.equal(replacement, 2);
  const second = await sealSession(created.student.id, replacement ?? 0);
  const stored = await readStudent(created.student.id);
  const openedFirst = await openSession(first);
  const openedSecond = await openSession(second);
  assert.equal(openedFirst?.studentId, created.student.id);
  assert.notEqual(openedFirst?.sessionVersion, stored?.sessionVersion);
  assert.equal(openedSecond?.sessionVersion, stored?.sessionVersion);
  assert.equal(await openSession(`${second}x`), null);
  assert.equal(await openSession(await sealSession(created.student.id, stored?.sessionVersion ?? 1, Date.now() - 1000)), null);
  const loggedOut = await rotateSession(created.student.id);
  const afterLogout = await readStudent(created.student.id);
  assert.equal(afterLogout?.sessionVersion, loggedOut);
  assert.notEqual(openedSecond?.sessionVersion, afterLogout?.sessionVersion);
});

test("payment status cannot be set by the student and a second report does not add an entitlement", async () => {
  const created = await registerStudent({ ...baseStudent, fullName: "Ria Sen", email: "ria@example.test", streamId: "technology", classLevel: 8 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const ignored = await updateProfile(created.student.id, { fullName: "Ria Sen", status: "verified", paid: true } as never);
  assert.equal(ignored.ok, true);
  let student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) return;
  assert.equal((await accessFor(student, "ft-book-1")).ok, false);
  assert.equal((await reportPayment(student.id, "UTR49RIA001")).ok, true);
  // Exact UTR retained; a different UTR cannot overwrite a reported payment.
  assert.equal((await reportPayment(student.id, "UTR49RIA002")).ok, false);
  assert.equal((await reportPayment(student.id, "UTR49RIA001")).ok, true);
  const overview = await staffOverview();
  const row = overview.students.find((item) => item.id === student?.id);
  assert.equal(row?.payment.filter((item) => item.bookId === "ft-book-1" && item.status !== "superseded").length, 1);
  assert.equal(row?.payment.find((item) => item.bookId === "ft-book-1")?.status, "reported");
  assert.equal((await reviewPayment({ actor: "staff", studentId: student.id, bookId: "ft-book-1", decision: "rejected", note: "The credit was not found." })).ok, true);
  student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) return;
  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "Review publication of one book only." })).ok, true);
  const stillUnpaid = await accessFor(student, "ft-book-1");
  assert.equal(stillUnpaid.ok, false);
  if (!stillUnpaid.ok) assert.equal(stillUnpaid.reason, "unpaid");
  const book2 = (await staffOverview()).rows.filter((item) => item.book.startsWith("Book 2"));
  assert.equal(book2.every((item) => item.publicationStatus === "awaiting_approval"), true);
});

test("a submitted score is calculated by the server from the stored key", async () => {
  const created = await registerStudent({ ...baseStudent, fullName: "Kabir Das", email: "kabir@example.test", streamId: "technology", classLevel: 10 });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) return;
  assert.equal((await reportPayment(student.id, "UTR49KABIR1")).ok, true);
  assert.equal((await reviewPayment({ actor: "staff", studentId: student.id, bookId: "ft-book-2", decision: "verified", note: "Matched the test credit." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-2", status: "published", reason: "Review one book for scoring." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b2-mt01", status: "published", reason: "Review one test for scoring." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "Publish Future Tech book 1 for syllabus access." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b1-mt01", status: "published", reason: "Publish Future Tech book 1 mock for syllabus access." })).ok, true);
  assert.equal((await accessFor(student, "ft-book-1")).ok, true);
  const bookOneMocks = await accessFor(student, "ft-book-1", "ft-b1-mt01");
  assert.equal(bookOneMocks.ok, false);
  if (!bookOneMocks.ok) assert.equal(bookOneMocks.reason, "wrong_class");
  const started = await startAttempt(student, "ft-b2-mt01");
  assert.equal(started.ok, true);
  if (!started.ok) return;
  const test = loadCatalog().tests.find((item) => item.id === "ft-b2-mt01");
  assert.ok(test);
  const submitted = await submitAttempt(student, started.attemptId, { "1": "A", score: "25", correct: "A" });
  assert.equal(submitted.ok, true);
  if (!submitted.ok || !test) return;
  assert.equal(submitted.score, test.questions[0].correct === "A" ? 1 : 0);
  assert.notEqual(submitted.score, 25);
  const again = await submitAttempt(student, started.attemptId, { "1": "B" });
  assert.equal(again.ok, false);
  const retake = await startAttempt(student, "ft-b2-mt01");
  assert.equal(retake.ok, false);
});

test("a hosted portal does not store a student in a local file", async () => {
  const previousStore = process.env.TEJAS_PORTAL_STORE;
  const previousVercel = process.env.VERCEL;
  delete process.env.TEJAS_PORTAL_STORE;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  delete process.env.SUPABASE_SECRET_KEY;
  process.env.VERCEL = "1";
  try {
    const created = await registerStudent({ ...baseStudent, fullName: "Una Vail", email: "una@example.test", streamId: "english", classLevel: 4 });
    assert.equal(created.ok, false);
    if (!created.ok) assert.match(created.error, /database is not available/);
  } finally {
    process.env.TEJAS_PORTAL_STORE = previousStore;
    if (previousVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previousVercel;
  }
});

test("a hosted session uses one shared key and does not invent a file secret", async () => {
  const previousSecret = process.env.TEJAS_PORTAL_SECRET;
  const previousAdmin = process.env.TEJAS_ADMIN_TOKEN;
  const previousNode = process.env.NODE_ENV;
  const previousVercel = process.env.VERCEL;
  const studentId = "11111111-1111-4111-8111-111111111111";
  try {
    delete process.env.TEJAS_PORTAL_SECRET;
    process.env.TEJAS_ADMIN_TOKEN = "staff-token-value-16";
    const sealed = await sealSession(studentId, 1);
    assert.equal((await openSession(sealed))?.studentId, studentId);
    process.env.TEJAS_ADMIN_TOKEN = "another-staff-token-16";
    assert.equal(await openSession(sealed), null);
    delete process.env.TEJAS_ADMIN_TOKEN;
    assignNodeEnv("production");
    process.env.VERCEL = "1";
    assert.equal(sessionKey(), null);
    await assert.rejects(() => sealSession(studentId, 1), /Student session secret is not configured/);
  } finally {
    process.env.TEJAS_PORTAL_SECRET = previousSecret;
    if (previousAdmin === undefined) delete process.env.TEJAS_ADMIN_TOKEN;
    else process.env.TEJAS_ADMIN_TOKEN = previousAdmin;
    assignNodeEnv(previousNode);
    if (previousVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previousVercel;
  }
});

function learnRequest(path: string, body: unknown) {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: "http://localhost", host: "localhost" },
    body: JSON.stringify(body),
  });
}

test("sign-up and sign-in set one session and surface failures", async () => {
  const broken = new Response("<html>no</html>", { status: 500, headers: { "content-type": "text/html" } });
  assert.deepEqual(await authResult(broken, "Sign-in failed."), { ok: false, error: "Sign-in failed." });
  const invalid = await registerPost(learnRequest("/api/learn/register", { ...baseStudent, email: "not-an-email", streamId: "technology", classLevel: 6 }));
  assert.equal(invalid.status, 400);
  assert.match((await invalid.json()).error, /email/i);
  const weak = await registerPost(learnRequest("/api/learn/register", { ...baseStudent, email: "weak@example.test", password: "short", streamId: "technology", classLevel: 6 }));
  assert.equal(weak.status, 400);
  assert.match((await weak.json()).error, /password/i);
  const created = await registerPost(learnRequest("/api/learn/register", { ...baseStudent, fullName: "Nila Rao", email: "nila@example.test", streamId: "technology", classLevel: 6 }));
  assert.equal(created.status, 200);
  const createdBody = await created.json();
  assert.equal(createdBody.ok, true);
  const cookie = created.headers.get("set-cookie") ?? "";
  const opened = await openSession(cookie.replace(/^tejas_learn=([^;]+).*$/, "$1"));
  assert.equal(opened?.studentId, createdBody.student.id);
  assert.equal(opened?.sessionVersion, 1);
  const duplicate = await registerPost(learnRequest("/api/learn/register", { ...baseStudent, email: "nila@example.test", streamId: "technology", classLevel: 6 }));
  assert.equal(duplicate.status, 400);
  assert.match((await duplicate.json()).error, /already exists/);
  const rejected = await loginPost(learnRequest("/api/learn/login", { email: "nila@example.test", password: "wrong-password" }));
  assert.equal(rejected.status, 401);
  const signedIn = await loginPost(learnRequest("/api/learn/login", { email: "nila@example.test", password: baseStudent.password }));
  assert.equal(signedIn.status, 200);
  const signedCookie = (signedIn.headers.get("set-cookie") ?? "").replace(/^tejas_learn=([^;]+).*$/, "$1");
  const current = await openSession(signedCookie);
  assert.equal(current?.sessionVersion, 2);
  assert.equal((await openSession(cookie.replace(/^tejas_learn=([^;]+).*$/, "$1")))?.sessionVersion, 1);
  const previousSecret = process.env.TEJAS_PORTAL_SECRET;
  const previousAdmin = process.env.TEJAS_ADMIN_TOKEN;
  const previousNode = process.env.NODE_ENV;
  delete process.env.TEJAS_PORTAL_SECRET;
  delete process.env.TEJAS_ADMIN_TOKEN;
  assignNodeEnv("production");
  try {
    const failed = await loginPost(learnRequest("/api/learn/login", { email: "nila@example.test", password: baseStudent.password }));
    assert.equal(failed.status, 503);
    const failedBody = await failed.json();
    assert.equal(failedBody.ok, false);
    assert.match(failedBody.error, /could not be completed/);
  } finally {
    process.env.TEJAS_PORTAL_SECRET = previousSecret;
    if (previousAdmin === undefined) delete process.env.TEJAS_ADMIN_TOKEN;
    else process.env.TEJAS_ADMIN_TOKEN = previousAdmin;
    assignNodeEnv(previousNode);
  }
});

test("the public e-book summary follows publication status and does not include student records", async () => {
  const closed = await publicBookPublication();
  assert.equal(closed.ok, true);
  if (!closed.ok) return;
  assert.equal(closed.books.length >= 2, true);
  assert.equal(closed.books.some((book) => book.id === "ft-book-1"), true);
  assert.equal(closed.books.some((book) => book.id === "eng-class-05"), true);
  assert.equal(JSON.stringify(closed).includes("@"), false);
  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "Public summary check." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b1-mt01", status: "published", reason: "Public summary check." })).ok, true);
  const open = await publicBookPublication();
  assert.equal(open.ok, true);
  if (!open.ok) return;
  const book = open.books.find((item) => item.id === "ft-book-1");
  assert.equal(book?.published, true);
  assert.equal((book?.publishedTests ?? 0) >= 1, true);
  assert.equal(book?.classes.join(","), "6,7,8");
  assert.equal(book?.streamName, "TEJAS Future Tech");
  const eng = open.books.find((item) => item.id === "eng-class-05");
  assert.equal(eng?.streamName, "TEJAS English");
  assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "awaiting_approval", reason: "Restore after the public summary check." })).ok, true);
  assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b1-mt01", status: "awaiting_approval", reason: "Restore after the public summary check." })).ok, true);
});

test("the student library and staff inventory use TEJAS Olympiad branding", () => {
  const brandedPages = [
    "app/learn/dashboard/page.tsx",
    "app/learn/staff/page.tsx",
  ];
  const noLegacyBrand = [
    ...brandedPages,
    "app/learn/staff/staff-console.tsx",
    "app/layout.tsx",
    "components/layout/TejasNavbar.tsx",
    "components/layout/TejasFooter.tsx",
    "components/shared/FloatingCTA.tsx",
    "components/brand/TejasEmblem.tsx",
  ];
  for (const file of brandedPages) {
    const source = readFileSync(path.join(process.cwd(), file), "utf8");
    assert.equal(source.includes("TEJAS Olympiad"), true, file);
  }
  for (const file of noLegacyBrand) {
    const source = readFileSync(path.join(process.cwd(), file), "utf8");
    assert.equal(source.includes("DHE English Olympiad"), false, file);
  }
  const footer = readFileSync(path.join(process.cwd(), "components/layout/TejasFooter.tsx"), "utf8");
  assert.equal(footer.includes("brand.parentOrg"), true);
  assert.equal(footer.includes("DHE Ecosystem"), true);
});

test("QA-account-only retake: QA may retake, ordinary student cannot, scores isolated", async () => {
  const previousRetakes = process.env.TEJAS_PORTAL_RETAKES;
  const previousQaEmail = process.env.TEJAS_CONTENT_QA_EMAIL;
  const previousQaId = process.env.TEJAS_CONTENT_QA_STUDENT_ID;
  delete process.env.TEJAS_PORTAL_RETAKES;
  process.env.TEJAS_CONTENT_QA_EMAIL = "tejas-content-qa@dhe.org.in";
  delete process.env.TEJAS_CONTENT_QA_STUDENT_ID;

  try {
    assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-2", status: "published", reason: "QA-only retake book." })).ok, true);
    assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b2-mt01", status: "published", reason: "QA-only retake test." })).ok, true);

    const qaReg = await registerStudent({
      ...baseStudent,
      fullName: "TEJAS Content QA",
      email: "tejas-content-qa@dhe.org.in",
      streamId: "technology",
      classLevel: 7,
    });
    assert.equal(qaReg.ok, true);
    if (!qaReg.ok) return;
    const ordinaryReg = await registerStudent({
      ...baseStudent,
      fullName: "Ordinary Retake Learner",
      email: "ordinary-retake@example.test",
      mobile: "9876543211",
      streamId: "technology",
      classLevel: 10,
    });
    assert.equal(ordinaryReg.ok, true);
    if (!ordinaryReg.ok) return;

    const qa = await readStudent(qaReg.student.id);
    const ordinary = await readStudent(ordinaryReg.student.id);
    assert.ok(qa && ordinary);
    if (!qa || !ordinary) return;

    // Bind privilege to authenticated account UUID (preferred Production setting).
    process.env.TEJAS_CONTENT_QA_STUDENT_ID = qa.id;
    assert.equal(isContentQaStudent(qa), true);
    assert.equal(isContentQaStudent({ id: ordinary.id, email: "tejas-content-qa@dhe.org.in" }), false);
    assert.equal(retakesAllowedFor(qa), true);
    assert.equal(retakesAllowedFor(ordinary), false);

    // Profile updates cannot change email to impersonate QA.
    assert.equal((await updateProfile(ordinary.id, { fullName: "Ordinary Retake Learner" })).ok, true);
    assert.equal((await readStudent(ordinary.id))?.email, "ordinary-retake@example.test");

    assert.equal((await reportPayment(ordinary.id, "UTR49RETAKE1")).ok, true);
    assert.equal(
      (await reviewPayment({ actor: "staff", studentId: ordinary.id, bookId: "ft-book-2", decision: "verified", note: "Matched test credit." })).ok,
      true,
    );

    const ordinaryStart = await startAttempt(ordinary, "ft-b2-mt01");
    assert.equal(ordinaryStart.ok, true);
    if (!ordinaryStart.ok) return;
    const ordinarySubmit = await submitAttempt(ordinary, ordinaryStart.attemptId, { "1": "A" });
    assert.equal(ordinarySubmit.ok, true);
    if (!ordinarySubmit.ok) return;
    const ordinaryScore = ordinarySubmit.score;
    assert.equal((await startAttempt(ordinary, "ft-b2-mt01")).ok, false);
    assert.equal((await submitAttempt(ordinary, ordinaryStart.attemptId, { "1": "B" })).ok, false);
    assert.equal((await readOwnAttempt(ordinary.id, ordinaryStart.attemptId))?.attempt.score, ordinaryScore);

    const qaStart = await startAttempt(qa, "ft-b2-mt01");
    assert.equal(qaStart.ok, true);
    if (!qaStart.ok) return;
    const qaSubmit = await submitAttempt(qa, qaStart.attemptId, { "1": "A" });
    assert.equal(qaSubmit.ok, true);
    if (!qaSubmit.ok) return;

    const qaRetake = await startAttempt(qa, "ft-b2-mt01");
    assert.equal(qaRetake.ok, true);
    if (!qaRetake.ok) return;
    assert.notEqual(qaRetake.attemptId, qaStart.attemptId);
    assert.equal((await submitAttempt(qa, qaRetake.attemptId, { "1": "A" })).ok, true);
    assert.equal((await readOwnAttempt(qa.id, qaStart.attemptId))?.attempt.score, qaSubmit.score);

    assert.equal(await readOwnAttempt(ordinary.id, qaStart.attemptId), null);
    assert.equal(await readOwnAttempt(qa.id, ordinaryStart.attemptId), null);
    assert.equal((await startAttempt(ordinary, "ft-b2-mt01")).ok, false);
    assert.equal(process.env.TEJAS_PORTAL_RETAKES, undefined);

    const qaDash = await dashboard(qa);
    const ordinaryDash = await dashboard(ordinary);
    assert.equal(qaDash.student.contentQa, true);
    assert.equal(ordinaryDash.student.contentQa, false);
    assert.equal(ordinaryDash.history.some((item) => item.id === qaStart.attemptId), false);

    // Future Tech Book 2 payment unlocks Book 1 on the same stream; unrelated streams stay closed.
    assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-1", status: "published", reason: "QA syllabus companion book." })).ok, true);
    assert.equal((await accessFor(ordinary, "ft-book-1")).ok, true);
    const wrongStream = await accessFor(ordinary, "eng-class-10");
    assert.equal(wrongStream.ok, false);
    if (!wrongStream.ok) assert.equal(wrongStream.reason, "wrong_stream");

    // Staff overview remains a separate staff path; QA flag does not expand payment powers in student APIs.
    const overview = await staffOverview();
    assert.ok(Array.isArray(overview.students));
  } finally {
    if (previousRetakes === undefined) delete process.env.TEJAS_PORTAL_RETAKES;
    else process.env.TEJAS_PORTAL_RETAKES = previousRetakes;
    if (previousQaEmail === undefined) delete process.env.TEJAS_CONTENT_QA_EMAIL;
    else process.env.TEJAS_CONTENT_QA_EMAIL = previousQaEmail;
    if (previousQaId === undefined) delete process.env.TEJAS_CONTENT_QA_STUDENT_ID;
    else process.env.TEJAS_CONTENT_QA_STUDENT_ID = previousQaId;
  }
});

test("file-store concurrent QA starts collapse to one open attempt under withLock", async () => {
  const previousRetakes = process.env.TEJAS_PORTAL_RETAKES;
  const previousQaEmail = process.env.TEJAS_CONTENT_QA_EMAIL;
  const previousQaId = process.env.TEJAS_CONTENT_QA_STUDENT_ID;
  delete process.env.TEJAS_PORTAL_RETAKES;
  process.env.TEJAS_CONTENT_QA_EMAIL = "tejas-content-qa-concurrent@dhe.org.in";
  delete process.env.TEJAS_CONTENT_QA_STUDENT_ID;

  try {
    assert.equal((await setPublication({ actor: "staff", kind: "book", id: "ft-book-2", status: "published", reason: "Concurrent start book." })).ok, true);
    assert.equal((await setPublication({ actor: "staff", kind: "test", id: "ft-b2-mt02", status: "published", reason: "Concurrent start test." })).ok, true);

    const qaReg = await registerStudent({
      ...baseStudent,
      fullName: "TEJAS Content QA Concurrent",
      email: "tejas-content-qa-concurrent@dhe.org.in",
      mobile: "9876543299",
      streamId: "technology",
      classLevel: 7,
    });
    assert.equal(qaReg.ok, true);
    if (!qaReg.ok) return;
    const qa = await readStudent(qaReg.student.id);
    assert.ok(qa);
    if (!qa) return;
    process.env.TEJAS_CONTENT_QA_STUDENT_ID = qa.id;

    const ordinaryReg = await registerStudent({
      ...baseStudent,
      fullName: "Ordinary Concurrent",
      email: "ordinary-concurrent@example.test",
      mobile: "9876543298",
      streamId: "technology",
      classLevel: 10,
    });
    assert.equal(ordinaryReg.ok, true);
    if (!ordinaryReg.ok) return;
    const ordinary = await readStudent(ordinaryReg.student.id);
    assert.ok(ordinary);
    if (!ordinary) return;
    assert.equal((await reportPayment(ordinary.id, "UTR49CONCUR1")).ok, true);
    assert.equal(
      (await reviewPayment({ actor: "staff", studentId: ordinary.id, bookId: "ft-book-2", decision: "verified", note: "Concurrent credit." })).ok,
      true,
    );

    const ordinaryFirst = await startAttempt(ordinary, "ft-b2-mt02");
    assert.equal(ordinaryFirst.ok, true);
    if (!ordinaryFirst.ok) return;
    const ordinarySubmit = await submitAttempt(ordinary, ordinaryFirst.attemptId, { "1": "A" });
    assert.equal(ordinarySubmit.ok, true);
    if (!ordinarySubmit.ok) return;
    const preservedScore = ordinarySubmit.score;

    const concurrentOrdinary = await Promise.all([startAttempt(ordinary, "ft-b2-mt02"), startAttempt(ordinary, "ft-b2-mt02"), startAttempt(ordinary, "ft-b2-mt02")]);
    assert.equal(concurrentOrdinary.every((item) => item.ok === false), true);
    assert.equal((await readOwnAttempt(ordinary.id, ordinaryFirst.attemptId))?.attempt.score, preservedScore);

    const qaStarts = await Promise.all([startAttempt(qa, "ft-b2-mt02"), startAttempt(qa, "ft-b2-mt02"), startAttempt(qa, "ft-b2-mt02"), startAttempt(qa, "ft-b2-mt02")]);
    assert.equal(qaStarts.every((item) => item.ok), true);
    if (!qaStarts.every((item) => item.ok)) return;
    const openIds = new Set(qaStarts.map((item) => (item.ok ? item.attemptId : "")));
    assert.equal(openIds.size, 1);

    const attemptId = qaStarts[0].ok ? qaStarts[0].attemptId : "";
    const submitted = await submitAttempt(qa, attemptId, { "1": "A" });
    assert.equal(submitted.ok, true);
    if (!submitted.ok) return;
    const replay = await Promise.all([submitAttempt(qa, attemptId, { "1": "B" }), submitAttempt(qa, attemptId, { "1": "C" })]);
    assert.equal(replay.every((item) => item.ok === false), true);
    assert.equal((await readOwnAttempt(qa.id, attemptId))?.attempt.score, submitted.score);

    // Spoof: ordinary student object with QA email but wrong id remains denied.
    assert.equal(retakesAllowedFor({ id: ordinary.id, email: "tejas-content-qa-concurrent@dhe.org.in" }), false);
    assert.equal(await readOwnAttempt(ordinary.id, attemptId), null);
    assert.equal(await readOwnAttempt(qa.id, ordinaryFirst.attemptId), null);
  } finally {
    if (previousRetakes === undefined) delete process.env.TEJAS_PORTAL_RETAKES;
    else process.env.TEJAS_PORTAL_RETAKES = previousRetakes;
    if (previousQaEmail === undefined) delete process.env.TEJAS_CONTENT_QA_EMAIL;
    else process.env.TEJAS_CONTENT_QA_EMAIL = previousQaEmail;
    if (previousQaId === undefined) delete process.env.TEJAS_CONTENT_QA_STUDENT_ID;
    else process.env.TEJAS_CONTENT_QA_STUDENT_ID = previousQaId;
  }
});
