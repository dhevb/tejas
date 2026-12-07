import assert from "node:assert/strict";
import { closeSync, mkdtempSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { bookFileResponse } from "@/lib/portal/book-file";
import { loadCatalog } from "@/lib/portal/catalog.server";
import { isBookPaidByStreamEntitlement, isMockTestPaidByStreamEntitlement } from "@/lib/portal/entitlement-access";
import { readStudent, registerStudent, reportPayment, reviewPayment, setPublication } from "@/lib/portal/store";
import {
  canonicalEbookUrl,
  ebookDownloadFilename,
  ebookDownloadRequest,
  ebookSharePayload,
  completePdfBytes,
  printJobForPdf,
  shareLinkGrantsFileAccess,
} from "@/lib/learn/ebook-delivery";

process.env.TEJAS_PORTAL_DATA_DIR = mkdtempSync(path.join(tmpdir(), "tejas-ebook-delivery-"));
process.env.TEJAS_PORTAL_SECRET = "portal-test-secret-value";
process.env.TEJAS_PORTAL_STORE = "file";

const PUBLISHED_EBOOKS = [
  "ft-book-1",
  "ft-book-2",
  "eng-class-03",
  "eng-class-04",
  "eng-class-05",
  "eng-class-06",
  "eng-class-07",
  "eng-class-08",
  "eng-class-09",
  "eng-class-10",
  "mat-class-03",
  "mat-class-04",
  "mat-class-05",
  "mat-class-06",
  "mat-class-07",
  "mat-class-08",
  "mat-class-09",
  "mat-class-10",
] as const;

const RANGE_STREAMED = ["mat-class-06", "mat-class-07", "mat-class-08", "mat-class-09"] as const;

function readerRequest(bookId: string, headers: Record<string, string> = {}) {
  const request = ebookDownloadRequest(bookId);
  return new Request(`http://localhost${request.path}`, {
    method: "GET",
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

async function entitledStudent(bookId: string, email: string, streamId: "english" | "mathematics" | "technology", classLevel: number, mobile: string, utr: string) {
  const created = await registerStudent({
    fullName: "Ebook Tester",
    parentName: "Parent Tester",
    mobile,
    schoolName: "River School",
    password: "river-pass-8",
    email,
    streamId,
    classLevel,
  });
  assert.equal(created.ok, true);
  if (!created.ok) throw new Error("registration failed");
  assert.equal((await reportPayment(created.student.id, utr)).ok, true);
  assert.equal(
    (await reviewPayment({ actor: "staff", studentId: created.student.id, bookId, decision: "verified", note: "Ebook delivery fee check." })).ok,
    true,
  );
  const student = await readStudent(created.student.id);
  assert.ok(student);
  return student;
}

function pdfEdges(filePath: string) {
  const size = statSync(filePath).size;
  const header = Buffer.alloc(5);
  const tail = Buffer.alloc(Math.min(2048, size));
  const fd = openSync(filePath, "r");
  try {
    readSync(fd, header, 0, 5, 0);
    readSync(fd, tail, 0, tail.length, Math.max(0, size - tail.length));
  } finally {
    closeSync(fd);
  }
  return { size, header: header.toString("utf8"), tail: tail.toString("latin1") };
}

test("authorized entitled student can download the full PDF", async () => {
  const student = await entitledStudent("eng-class-03", "ebook-dl@example.test", "english", 3, "9000000001", "UTREBOOKDL01");
  const file = pdfEdges(path.join(process.cwd(), "content/portal/sources/eng-class-03-ebook.pdf"));
  const response = await bookFileResponse(readerRequest("eng-class-03"), student, "eng-class-03");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "application/pdf");
  assert.equal(response.headers.get("content-length"), String(file.size));
  assert.equal(response.headers.get("content-disposition"), "inline");
  const bytes = new Uint8Array(await response.arrayBuffer());
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("utf8"), "%PDF-");
  assert.equal(bytes.length, file.size);
  const request = ebookDownloadRequest("eng-class-03");
  assert.equal(request.range, null);
  assert.equal(request.credentials, "same-origin");
  assert.equal(request.path.includes("token"), false);
});

test("unauthorized student cannot download", async () => {
  const response = await bookFileResponse(readerRequest("eng-class-03"), null, "eng-class-03");
  assert.equal(response.status, 401);
  const body = await response.json() as { error?: string };
  assert.equal(body.error, "Sign in to continue.");
});

test("wrong class and wrong stream are rejected", async () => {
  const english = await entitledStudent("eng-class-03", "ebook-class@example.test", "english", 3, "9000000002", "UTREBOOKCL02");
  const wrongClass = await bookFileResponse(readerRequest("eng-class-10"), english, "eng-class-10");
  assert.equal(wrongClass.status, 403);
  const technology = await entitledStudent("ft-book-1", "ebook-stream@example.test", "technology", 7, "9000000003", "UTREBOOKST03");
  const wrongStream = await bookFileResponse(readerRequest("eng-class-03"), technology, "eng-class-03");
  assert.equal(wrongStream.status, 403);
});

test("unpublished book is rejected", async () => {
  const student = await entitledStudent("eng-class-04", "ebook-closed@example.test", "english", 4, "9000000004", "UTREBOOKUN04");
  assert.equal(
    (await setPublication({ actor: "staff", kind: "book", id: "eng-class-04", status: "awaiting_approval", reason: "Delivery test closes one book." })).ok,
    true,
  );
  try {
    const closed = await bookFileResponse(readerRequest("eng-class-04"), student, "eng-class-04");
    assert.equal(closed.status, 403);
  } finally {
    assert.equal(
      (await setPublication({ actor: "staff", kind: "book", id: "eng-class-04", status: "published", reason: "Delivery test restores one book." })).ok,
      true,
    );
  }
});

test("shared link does not bypass authorization", () => {
  const payload = ebookSharePayload("https://tejas.example", {
    id: "eng-class-03",
    title: "TEJAS English Class 3",
    streamName: "TEJAS English",
  });
  assert.equal(new URL(payload.url).pathname, "/learn/books/eng-class-03");
  assert.equal(new URL(payload.url).search, "");
  assert.equal(shareLinkGrantsFileAccess(payload.url), false);
  assert.equal(shareLinkGrantsFileAccess("https://tejas.example/api/learn/books/eng-class-03/file"), true);
  assert.equal(shareLinkGrantsFileAccess("https://tejas.example/learn/books/eng-class-03?token=abc"), true);
  assert.equal(payload.url.includes("/file"), false);
});

test("shared file URL without a session is still rejected", async () => {
  const shared = new Request("http://localhost/api/learn/books/eng-class-03/file?token=shared", {
    headers: {
      host: "localhost",
      origin: "http://localhost",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-origin",
    },
  });
  const response = await bookFileResponse(shared, null, "eng-class-03");
  assert.equal(response.status, 401);
});

test("print uses the complete PDF and refuses a partial slice", () => {
  const file = pdfEdges(path.join(process.cwd(), "content/portal/sources/math-class-06-ebook.pdf"));
  const job = printJobForPdf(file.size, file.size);
  assert.equal(job.mode, "complete-pdf");
  assert.equal(job.byteLength, file.size);
  assert.equal(job.contentType, "application/pdf");
  assert.throws(() => printJobForPdf(100, file.size), /complete PDF/);
  const sample = new TextEncoder().encode("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
  assert.equal(completePdfBytes(sample, null).byteLength, sample.length);
  assert.equal(completePdfBytes(sample, sample.length).mode, "complete-pdf");
  assert.throws(() => completePdfBytes(sample.subarray(0, 12), null), /complete PDF/);
  assert.throws(() => completePdfBytes(sample, sample.length - 1), /complete PDF/);
  const reader = readFileSync(path.join(process.cwd(), "app/learn/books/[bookId]/reader.tsx"), "utf8");
  assert.equal(reader.includes("completePdfBytes"), true);
  assert.equal(reader.includes("frame.contentWindow?.print()"), true);
  assert.equal(reader.includes(".tejas-ebook-pages { display: none"), false);
});

test("all 18 published books have controls and valid PDF sources", () => {
  const catalog = loadCatalog();
  const published = catalog.books.filter((book) => book.publicationStatus === "published");
  assert.deepEqual(published.map((book) => book.id), [...PUBLISHED_EBOOKS]);
  const reader = readFileSync(path.join(process.cwd(), "app/learn/books/[bookId]/reader.tsx"), "utf8");
  assert.equal(reader.includes("Download and print stay closed."), false);
  assert.equal(reader.includes('data-testid="ebook-download"'), true);
  assert.equal(reader.includes('data-testid="ebook-print"'), true);
  assert.equal(reader.includes('data-testid="ebook-share"'), true);
  assert.equal(reader.includes("disableAutoFetch: true"), true);
  assert.equal(reader.includes("disableStream: true"), true);
  for (const book of published) {
    assert.equal(book.feeInr, 49);
    const filename = ebookDownloadFilename(book);
    if (book.id === "eng-class-03") assert.equal(filename, "TEJAS-English-Class-3-classes-3.pdf");
    if (book.id === "ft-book-1") assert.equal(filename, "TEJAS-Future-Tech-Understanding-IoT-and-IoT-with-Arduino-classes-6-7-8.pdf");
    if (book.id === "mat-class-06") assert.equal(filename, "TEJAS-Mathematics-Class-6-classes-6.pdf");
    assert.match(filename, /^TEJAS-.+\.pdf$/);
    assert.equal(filename.includes("http"), false);
    assert.equal(ebookDownloadRequest(book.id).path, `/api/learn/books/${book.id}/file`);
    const filePath = path.join(process.cwd(), "content/portal/sources", book.sourceFilename);
    const edges = pdfEdges(filePath);
    assert.equal(edges.header, "%PDF-");
    assert.equal(edges.tail.includes("%%EOF"), true);
    assert.equal(edges.size > 1000, true);
  }
  const counts = {
    english: published.filter((book) => book.streamId === "english").length,
    mathematics: published.filter((book) => book.streamId === "mathematics").length,
    technology: published.filter((book) => book.streamId === "technology").length,
  };
  assert.deepEqual(counts, { english: 8, mathematics: 8, technology: 2 });
});

test("Future Tech Book 2 still unlocks Book 1 reading at ₹0 companion rules", () => {
  const catalog = loadCatalog();
  const book1 = catalog.books.find((book) => book.id === "ft-book-1");
  const book2 = catalog.books.find((book) => book.id === "ft-book-2");
  assert.ok(book1 && book2);
  assert.equal(book1.feeInr, 49);
  assert.equal(book2.feeInr, 49);
  const verifiedBook2 = [{ bookId: "ft-book-2", status: "verified" }];
  assert.equal(isBookPaidByStreamEntitlement(catalog, 9, "ft-book-1", verifiedBook2), true);
  assert.equal(isMockTestPaidByStreamEntitlement(catalog, 9, "ft-book-1", verifiedBook2), false);
  assert.equal(isBookPaidByStreamEntitlement(catalog, 7, "ft-book-1", verifiedBook2), false);
  assert.equal(isBookPaidByStreamEntitlement(catalog, 7, "ft-book-1", [{ bookId: "ft-book-1", status: "verified" }]), true);
});

test("Maths classes 6-9 range streaming still returns 206", async () => {
  for (const [index, bookId] of RANGE_STREAMED.entries()) {
    const classLevel = 6 + index;
    const student = await entitledStudent(
      bookId,
      `ebook-range-${classLevel}@example.test`,
      "mathematics",
      classLevel,
      `900000001${classLevel}`,
      `UTREBOOKRG${classLevel}`,
    );
    const file = pdfEdges(path.join(process.cwd(), "content/portal/sources", `math-class-0${classLevel}-ebook.pdf`));
    const response = await bookFileResponse(readerRequest(bookId, { range: "bytes=0-99" }), student, bookId);
    assert.equal(response.status, 206);
    assert.equal(response.headers.get("content-range"), `bytes 0-99/${file.size}`);
    assert.equal(response.headers.get("accept-ranges"), "bytes");
    const body = Buffer.from(await response.arrayBuffer());
    assert.equal(body.length, 100);
    assert.equal(body.subarray(0, 5).toString("utf8"), "%PDF-");
  }
});

test("no public unrestricted PDF access is introduced", async () => {
  const student = await entitledStudent("eng-class-05", "ebook-public@example.test", "english", 5, "9000000005", "UTREBOOKPB05");
  const navigation = new Request("http://localhost/api/learn/books/eng-class-05/file", {
    headers: { host: "localhost", origin: "http://localhost" },
  });
  const blocked = await bookFileResponse(navigation, student, "eng-class-05");
  assert.equal(blocked.status, 403);
  const opened = await bookFileResponse(readerRequest("eng-class-05"), student, "eng-class-05");
  assert.equal(opened.status, 200);
  assert.equal(opened.headers.get("cache-control"), "private, no-store");
  assert.equal(opened.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.equal([...opened.headers.keys()].some((key) => /signature|signed|token/i.test(key)), false);
  const share = canonicalEbookUrl("https://tejas.example", "eng-class-05");
  assert.equal(shareLinkGrantsFileAccess(share), false);
  await opened.body?.cancel();
});
