import { filterReconRows, parseFilters } from "@/lib/reconciliation/payment-rows";
import { loadPaymentRows } from "@/lib/reconciliation/load-payment-rows";
import { paymentsToReconciliationCsv, paymentsToReconciliationXlsx } from "@/lib/reconciliation/export";
import { registrationOwnerAuthorised } from "@/lib/registration/staff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Owner-only, read-only export: "Payments for bank reconciliation".
 * GET ?format=csv|xlsx&from=YYYY-MM-DD&to=YYYY-MM-DD&channel=all|school|individual|ebook
 * Never changes payment status. Never includes PAN, proof files or bank account numbers.
 */
export async function GET(request: Request) {
  if (!(await registrationOwnerAuthorised())) {
    return Response.json({ ok: false }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const url = new URL(request.url);
  const format = (url.searchParams.get("format") ?? "csv").toLowerCase();
  if (format !== "csv" && format !== "xlsx") {
    return Response.json({ ok: false, error: "Format must be csv or xlsx." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }
  const parsed = parseFilters({
    from: url.searchParams.get("from"),
    to: url.searchParams.get("to"),
    channel: url.searchParams.get("channel"),
  });
  if (!parsed.ok) {
    return Response.json({ ok: false, error: parsed.error }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  let loaded;
  try {
    loaded = await loadPaymentRows();
  } catch {
    return Response.json({ ok: false, error: "Payments could not be read." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const rows = filterReconRows(loaded.rows, parsed.filters);
  const stamp = new Date().toISOString().slice(0, 10);
  const common = {
    "Cache-Control": "no-store",
    "X-TEJAS-Export-Count": String(rows.length),
    "X-TEJAS-Export-Scope": "bank-reconciliation",
    "X-TEJAS-Export-Warnings": String(loaded.warnings.length),
  };

  if (format === "xlsx") {
    const bytes = paymentsToReconciliationXlsx(rows, parsed.filters);
    return new Response(new Uint8Array(bytes), {
      headers: {
        ...common,
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="tejas-payments-for-bank-reconciliation-${stamp}.xlsx"`,
      },
    });
  }
  return new Response(paymentsToReconciliationCsv(rows), {
    headers: {
      ...common,
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tejas-payments-for-bank-reconciliation-${stamp}.csv"`,
    },
  });
}
