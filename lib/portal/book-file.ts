import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { bookFilePath } from "@/lib/portal/catalog.server";
import { accessFor, type PortalStudent } from "@/lib/portal/store";
import { noStore, sameOrigin } from "@/lib/registration/http";

/**
 * The PDF is entitlement-gated, so it may only sit in the signed-in browser's own
 * cache (private). One day lets a reader reopen a book without downloading it again.
 * Entitlement is still checked on every request that reaches the server.
 */
export const BOOK_CACHE_CONTROL = "private, max-age=86400";

/** A page navigation or iframe would open the browser's own PDF viewer. The in-app reader uses fetch. */
export function readerFetch(request: Request): boolean {
  if (request.headers.get("sec-fetch-dest") !== "empty") return false;
  if (request.headers.get("sec-fetch-mode") !== "cors") return false;
  return sameOrigin(request);
}

export type ByteRange = { start: number; end: number };
export type RangeResult =
  | { kind: "none" }
  | { kind: "unsatisfiable" }
  | { kind: "range"; range: ByteRange };

/**
 * Parse a single `Range: bytes=…` header (RFC 9110 §14).
 * - No header, a different unit, a multi-range request or malformed syntax: serve the whole file.
 * - A range that starts beyond the end of the file: 416.
 */
export function parseByteRange(header: string | null, size: number): RangeResult {
  if (!header) return { kind: "none" };
  const unit = /^\s*bytes\s*=\s*(.*)$/i.exec(header);
  if (!unit) return { kind: "none" };
  const spec = unit[1].trim();
  if (spec.includes(",")) return { kind: "none" };
  const parts = /^(\d*)-(\d*)$/.exec(spec);
  if (!parts || (parts[1] === "" && parts[2] === "")) return { kind: "none" };

  if (parts[1] === "") {
    // Suffix range: the last N bytes.
    const suffix = Number(parts[2]);
    if (!Number.isSafeInteger(suffix)) return { kind: "none" };
    if (suffix === 0 || size === 0) return { kind: "unsatisfiable" };
    return { kind: "range", range: { start: Math.max(0, size - suffix), end: size - 1 } };
  }

  const start = Number(parts[1]);
  if (!Number.isSafeInteger(start)) return { kind: "none" };
  let end = size - 1;
  if (parts[2] !== "") {
    const requested = Number(parts[2]);
    if (!Number.isSafeInteger(requested) || requested < start) return { kind: "none" };
    end = Math.min(requested, size - 1);
  }
  if (start >= size) return { kind: "unsatisfiable" };
  return { kind: "range", range: { start, end } };
}

function etagMatches(header: string | null, etag: string): boolean {
  if (!header) return false;
  return header
    .split(",")
    .map((item) => item.trim().replace(/^W\//, ""))
    .some((item) => item === "*" || item === etag);
}

function baseHeaders(etag: string, lastModified: string): Record<string, string> {
  return {
    "Content-Type": "application/pdf",
    "Content-Disposition": "inline",
    "Cache-Control": BOOK_CACHE_CONTROL,
    "Accept-Ranges": "bytes",
    ETag: etag,
    "Last-Modified": lastModified,
    Vary: "Cookie",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow",
    "Cross-Origin-Resource-Policy": "same-origin",
  };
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

  const filePath = bookFilePath(decision.book);
  let info;
  try {
    info = await stat(filePath);
  } catch {
    return noStore({ ok: false, error: "This e-book file is not available right now. Contact TEJAS support." }, 404);
  }
  const size = info.size;
  const etag = `"${size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
  const lastModified = info.mtime.toUTCString();
  const headers = baseHeaders(etag, lastModified);

  if (etagMatches(request.headers.get("if-none-match"), etag)) {
    return new Response(null, { status: 304, headers });
  }

  // If-Range: only honour the byte range when the caller's copy is still the current file.
  const ifRange = request.headers.get("if-range");
  const rangeAllowed = !ifRange || ifRange.trim() === etag || ifRange.trim() === lastModified;
  const parsed = rangeAllowed ? parseByteRange(request.headers.get("range"), size) : ({ kind: "none" } as const);

  if (parsed.kind === "unsatisfiable") {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}`, "Cache-Control": "no-store", "Accept-Ranges": "bytes" },
    });
  }

  const { start, end } = parsed.kind === "range" ? parsed.range : { start: 0, end: size - 1 };
  const length = size === 0 ? 0 : end - start + 1;
  // Stream from disk; never hold a whole book in memory.
  const body =
    length === 0
      ? null
      : (Readable.toWeb(createReadStream(filePath, { start, end })) as unknown as ReadableStream<Uint8Array>);

  if (parsed.kind === "range") {
    return new Response(body, {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(length) },
    });
  }
  return new Response(body, { status: 200, headers: { ...headers, "Content-Length": String(size) } });
}
