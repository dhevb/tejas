import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { PortalUnavailable, staffReconciliation } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-only payment↔entitlement reconciliation queue (Master Audit Req D).
 * Read-only: lists verified payments whose book access does not match —
 * combined ₹98-type amounts, missing UTRs, duplicate allocations, class
 * ineligible books, and registered-stream books that never unlocked.
 * Resolution happens only through the audited Owner workflows.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  try {
    const { rows, summary } = await staffReconciliation();
    return noStore({ ok: true, summary, rows: rows.slice(0, 500), generatedAt: new Date().toISOString() });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "Reconciliation is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
