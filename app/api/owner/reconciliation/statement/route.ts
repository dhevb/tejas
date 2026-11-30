import { BodyTooLargeError, readRequestBodyBounded } from "@/lib/reconciliation/body-limit";
import { loadPaymentRows } from "@/lib/reconciliation/load-payment-rows";
import { reconcile } from "@/lib/reconciliation/match";
import { filterReconRows, parseFilters } from "@/lib/reconciliation/payment-rows";
import { reconciliationToCsv, reconciliationToXlsx } from "@/lib/reconciliation/report";
import { MAX_STATEMENT_BYTES, StatementError, parseStatementFile } from "@/lib/reconciliation/statement";
import { registrationOwnerAuthorised } from "@/lib/registration/staff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
/** Multipart overhead allowance on top of the 5 MB file limit. */
const MAX_REQUEST_BYTES = MAX_STATEMENT_BYTES + 256 * 1024;

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Owner-only, read-only bank statement comparison.
 * POST multipart: file (.csv/.xlsx, <= 5 MB), optional from/to/channel, format=json|csv|xlsx.
 * The statement is parsed in memory only. It is not stored, logged or committed.
 * Matching is by UTR + amount. Payment statuses are never changed.
 * Raw bank narration is never returned or exported.
 */
export async function POST(request: Request) {
  if (!(await registrationOwnerAuthorised())) {
    return Response.json({ ok: false }, { status: 401, headers: NO_STORE });
  }
  if (!sameOrigin(request)) {
    return Response.json({ ok: false, error: "Cross-origin upload refused." }, { status: 403, headers: NO_STORE });
  }

  let body: Uint8Array;
  try {
    body = await readRequestBodyBounded(request, MAX_REQUEST_BYTES);
  } catch (error) {
    if (error instanceof BodyTooLargeError) {
      return Response.json({ ok: false, error: error.message }, { status: 413, headers: NO_STORE });
    }
    return Response.json({ ok: false, error: "Upload the statement as a form file." }, { status: 400, headers: NO_STORE });
  }

  let form: FormData;
  try {
    const rebuilt = new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body: body as BodyInit,
    });
    form = await rebuilt.formData();
  } catch {
    return Response.json({ ok: false, error: "Upload the statement as a form file." }, { status: 400, headers: NO_STORE });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return Response.json({ ok: false, error: "Choose a .csv or .xlsx bank statement." }, { status: 400, headers: NO_STORE });
  }
  if (typeof file.size === "number" && file.size > MAX_STATEMENT_BYTES) {
    return Response.json({ ok: false, error: "The statement file is larger than 5 MB." }, { status: 413, headers: NO_STORE });
  }
  const formatValue = String(form.get("format") ?? "json").toLowerCase();
  if (formatValue !== "json" && formatValue !== "csv" && formatValue !== "xlsx") {
    return Response.json({ ok: false, error: "Format must be json, csv or xlsx." }, { status: 400, headers: NO_STORE });
  }
  const parsedFilters = parseFilters({
    from: typeof form.get("from") === "string" ? String(form.get("from")) : null,
    to: typeof form.get("to") === "string" ? String(form.get("to")) : null,
    channel: typeof form.get("channel") === "string" ? String(form.get("channel")) : null,
  });
  if (!parsedFilters.ok) {
    return Response.json({ ok: false, error: parsedFilters.error }, { status: 400, headers: NO_STORE });
  }

  let statement;
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length > MAX_STATEMENT_BYTES) {
      return Response.json({ ok: false, error: "The statement file is larger than 5 MB." }, { status: 413, headers: NO_STORE });
    }
    statement = parseStatementFile(bytes, file.name);
  } catch (error) {
    const message = error instanceof StatementError ? error.message : "The statement file could not be read.";
    return Response.json({ ok: false, error: message }, { status: 400, headers: NO_STORE });
  }

  let loaded;
  try {
    loaded = await loadPaymentRows();
  } catch {
    return Response.json({ ok: false, error: "Payments could not be read." }, { status: 503, headers: NO_STORE });
  }
  const result = reconcile(filterReconRows(loaded.rows, parsedFilters.filters), statement, parsedFilters.filters);
  const stamp = new Date().toISOString().slice(0, 10);

  if (formatValue === "xlsx") {
    return new Response(new Uint8Array(reconciliationToXlsx(result)), {
      headers: {
        ...NO_STORE,
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="tejas-bank-reconciliation-${stamp}.xlsx"`,
      },
    });
  }
  if (formatValue === "csv") {
    return new Response(reconciliationToCsv(result), {
      headers: {
        ...NO_STORE,
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="tejas-bank-reconciliation-${stamp}.csv"`,
      },
    });
  }
  return Response.json(
    { ok: true, ...result, warnings: [...loaded.warnings, ...statement.warnings], headerRow: statement.headerRow },
    { headers: NO_STORE },
  );
}
