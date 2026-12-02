import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { bookFilePath } from "@/lib/portal/catalog.server";
import { accessFor, type PortalStudent } from "@/lib/portal/store";
import { noStore, sameOrigin } from "@/lib/registration/http";

/** A page navigation or iframe would open the browser's own PDF viewer. The in-app reader uses fetch. */
export function readerFetch(request: Request): boolean {
  if (request.headers.get("sec-fetch-dest") !== "empty") return false;
  if (request.headers.get("sec-fetch-mode") !== "cors") return false;
  return sameOrigin(request);
}

export type ByteRange = { start: number; end: number };

/**
 * Parse a single HTTP `Range: bytes=...` header against a file size.
 * Returns `undefined` when no Range header is present (serve the whole file),
 * a `{ start, end }` inclusive range for a satisfiable request, or `null` for
 * a malformed/unsatisfiable one (the caller answers 416).
 */
export function parseRangeHeader(header: string | null, size: number): ByteRange | null | undefined {
  if (header === null) return undefined;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || size <= 0) return null;
  const [, first, last] = match;
  if (first === "" && last === "") return null;
  if (first === "") {
    // Suffix range: the last N bytes of the file.
    const suffix = Number(last);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return null;
    return { start: Math.max(0, size - suffix), end: size - 1 };
  }
  const start = Number(first);
  if (!Number.isSafeInteger(start) || start >= size) return null;
  const end = last === "" ? size - 1 : Math.min(Number(last), size - 1);
  if (!Number.isSafeInteger(end) || end < start) return null;
  return { start, end };
}

export async function bookFileResponse(request: Request, student: PortalStudent | null, bookId: string): Promise<Response> {
  if (!student) return noStore({ ok: false, error: "Sign in to continue." }, 401);
  if (!readerFetch(request)) return noStore({ ok: false, error: "Open this e-book in the TEJAS reader." }, 403);
  const decision = await accessFor(student, bookId);
  if (!decision.ok) {
    return noStore(
      { ok: false, error: "This e-book is not available for this account.", reason: decision.reason },
      decision.reason === "unknown" ? 404 : 403,
    );
  }
  // Authorization is fully resolved before any byte is served, so every range
  // request below has already passed the session and entitlement checks.
  const filePath = bookFilePath(decision.book);
  const { size } = await stat(filePath);
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Accept-Ranges": "bytes",
  });

  if (request.method === "HEAD") {
    headers.set("Content-Length", String(size));
    return new Response(null, { status: 200, headers });
  }

  const range = parseRangeHeader(request.headers.get("range"), size);
  if (range === null) {
    headers.set("Content-Range", `bytes */${size}`);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }
  if (range) {
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    headers.set("Content-Length", String(range.end - range.start + 1));
    const stream = createReadStream(filePath, { start: range.start, end: range.end });
    return new Response(Readable.toWeb(stream) as unknown as BodyInit, { status: 206, headers });
  }
  headers.set("Content-Length", String(size));
  return new Response(Readable.toWeb(createReadStream(filePath)) as unknown as BodyInit, { status: 200, headers });
}
