import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { buildPaidExportRows, buildPaidStudentsWorkbook, paidStudentsCsv } from "@/lib/portal/staff-paid-export";
import { PortalUnavailable, recordStaffExportAudit, staffPaidExportSourceRows, staffUnpaidPaymentsCsv } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-only payment exports. Default: unpaid e-book entitlements CSV
 * (Phase B). `?scope=paid` (Master Audit Req A): complete paid/verified
 * students workbook (xlsx, or `&format=csv`) — one row per entitlement,
 * never paginated, UTRs masked, and every export is audit-logged.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const params = new URL(request.url).searchParams;
  const scope = params.get("scope") ?? "unpaid";
  try {
    if (scope === "paid") {
      const q = (params.get("q") ?? "").trim().toLowerCase();
      const source = await staffPaidExportSourceRows();
      const verified = source.filter((row) => row.status === "verified");
      const filtered = q
        ? verified.filter((row) =>
            `${row.studentName} ${row.email} ${row.bookId} ${row.transactionReference ?? ""} ${row.schoolName}`.toLowerCase().includes(q),
          )
        : verified;
      const rows = buildPaidExportRows(filtered);
      const scopeLabel = q
        ? `Filtered export (search: "${q}") — ${rows.length} of ${verified.length} verified entitlement row(s)`
        : `All verified paid students — ${rows.length} verified entitlement row(s)`;
      const format = params.get("format") === "csv" ? "csv" : "xlsx";
      await recordStaffExportAudit({
        actor: auth.auth.actorLabel,
        scope: q ? `paid-filtered:${q.slice(0, 60)}` : "paid-all",
        rowCount: rows.length,
      });
      if (format === "csv") {
        return new Response(paidStudentsCsv(rows, scopeLabel), {
          status: 200,
          headers: {
            "Cache-Control": "no-store",
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="tejas-paid-students.csv"',
            "X-Content-Type-Options": "nosniff",
            "X-TEJAS-Export-Count": String(rows.length),
            "X-TEJAS-Export-Scope": q ? "paid-filtered" : "paid-all",
          },
        });
      }
      const bytes = buildPaidStudentsWorkbook(rows, scopeLabel, new Date().toISOString());
      return new Response(new Uint8Array(bytes), {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="tejas-paid-students.xlsx"',
          "X-Content-Type-Options": "nosniff",
          "X-TEJAS-Export-Count": String(rows.length),
          "X-TEJAS-Export-Scope": q ? "paid-filtered" : "paid-all",
        },
      });
    }
    if (scope !== "unpaid") {
      return noStore({ ok: false, error: "Choose a valid export scope." }, 400);
    }
    const csv = await staffUnpaidPaymentsCsv();
    return new Response(csv, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tejas-unpaid-ebooks.csv"',
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The export is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
