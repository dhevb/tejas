/**
 * Student e-book download, print, and share.
 *
 * The PDF stays behind the existing same-origin file route. These helpers
 * never build a storage URL, a signed URL, or an access token. A person who
 * already received the PDF can save it or pass it on; the share link is only
 * the reader page and does not grant that file.
 */

const BOOK_ID = /^[a-z0-9-]{1,64}$/;

export type EbookNameInput = {
  streamName: string;
  title: string;
  assignedClasses: readonly number[];
};

export type EbookPrintJob = {
  mode: "complete-pdf";
  byteLength: number;
  contentType: "application/pdf";
};

export function ebookFilePath(bookId: string): string {
  return `/api/learn/books/${encodeURIComponent(requireBookId(bookId))}/file`;
}

export function canonicalEbookPath(bookId: string): string {
  return `/learn/books/${requireBookId(bookId)}`;
}

/** Full-file request. No Range header, so the route returns the whole PDF. */
export function ebookDownloadRequest(bookId: string): { path: string; credentials: "same-origin"; range: null } {
  return { path: ebookFilePath(bookId), credentials: "same-origin", range: null };
}

export function ebookDownloadFilename(book: EbookNameInput): string {
  const stream = filenamePart(book.streamName).replace(/^TEJAS-/, "") || "stream";
  let title = filenamePart(book.title).replace(/^TEJAS-/, "") || "ebook";
  if (title.toLowerCase().startsWith(`${stream.toLowerCase()}-`)) title = title.slice(stream.length + 1);
  const classes = book.assignedClasses.length > 0 ? `classes-${book.assignedClasses.join("-")}` : "classes";
  return `TEJAS-${stream}-${title}-${classes}.pdf`;
}

export function canonicalEbookUrl(origin: string, bookId: string): string {
  const url = new URL(canonicalEbookPath(bookId), origin);
  url.search = "";
  url.hash = "";
  return url.href;
}

/** True only when the URL points at the file route or carries an access token. */
export function shareLinkGrantsFileAccess(url: string): boolean {
  const parsed = new URL(url);
  if (parsed.pathname.includes("/file")) return true;
  for (const key of parsed.searchParams.keys()) {
    if (/token|signature|sig|expires|credential/i.test(key)) return true;
  }
  return false;
}

export function ebookSharePayload(origin: string, book: { id: string; title: string; streamName: string }) {
  const url = canonicalEbookUrl(origin, book.id);
  if (shareLinkGrantsFileAccess(url)) {
    throw new Error("Share link must not grant file access.");
  }
  return {
    title: book.title,
    text: `${book.streamName}. The recipient must sign in and meet the same access rules.`,
    url,
  };
}

export function printJobForPdf(byteLength: number, sourceLength: number): EbookPrintJob {
  if (!Number.isSafeInteger(byteLength) || !Number.isSafeInteger(sourceLength)) {
    throw new Error("Print must use the complete PDF.");
  }
  if (byteLength !== sourceLength || byteLength < 5) {
    throw new Error("Print must use the complete PDF.");
  }
  return { mode: "complete-pdf", byteLength, contentType: "application/pdf" };
}

/**
 * Accept a downloaded body only when it is a whole PDF.
 * A missing Content-Length is allowed because the fetch already buffered the
 * response; a declared length that disagrees, or a body without the PDF
 * trailer, is rejected.
 */
export function completePdfBytes(bytes: Uint8Array, declaredLength: number | null): EbookPrintJob {
  if (declaredLength !== null && declaredLength !== bytes.length) {
    throw new Error("Print must use the complete PDF.");
  }
  if (bytes.length < 5) throw new Error("Print must use the complete PDF.");
  const head = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4]);
  if (head !== "%PDF-") throw new Error("Print must use the complete PDF.");
  const tail = new TextDecoder("latin1").decode(bytes.subarray(Math.max(0, bytes.length - 2048)));
  if (!tail.includes("%%EOF")) throw new Error("Print must use the complete PDF.");
  return { mode: "complete-pdf", byteLength: bytes.length, contentType: "application/pdf" };
}

function requireBookId(bookId: string): string {
  if (!BOOK_ID.test(bookId)) throw new Error("Invalid book id.");
  return bookId;
}

function filenamePart(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^\w\s.-]+/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}
