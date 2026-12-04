import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { reconciliationCsv } from "@/lib/portal/staff-reconciliation";
import { PortalUnavailable, staffReconciliation } from "@/lib/portal/store";

export const runtime = "nodejs";

/** Owner-only CSV of the reconciliation mismatch queue (UTRs masked). */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  try {
    const { rows } = await staffReconciliation();
    return new Response(reconciliationCsv(rows), {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tejas-payment-reconciliation.csv"',
        "X-Content-Type-Options": "nosniff",
        "X-TEJAS-Export-Count": String(rows.length),
      },
    });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The export is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
