import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { filterStaffAudit, parseStaffAuditQuery, staffAuditCsv } from "@/lib/portal/staff-audit";
import { presentStaffAudit } from "@/lib/portal/staff-dto";
import { PortalUnavailable, staffAuditEvents } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-only audit CSV export (Phase E). Bulk export stays Owner-only even
 * though the on-screen log is shared: reviewers never receive a downloadable
 * copy. IST timestamps are included next to the ISO values.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const query = parseStaffAuditQuery(new URL(request.url).searchParams);
  try {
    const events = await staffAuditEvents();
    const presented = presentStaffAudit(events, "owner") as {
      id: string;
      at: string;
      actor: string;
      action: string;
      studentId: string | null;
      reason: string;
    }[];
    const filtered = filterStaffAudit(presented, query);
    return new Response(staffAuditCsv(filtered), {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="tejas-staff-audit.csv"',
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
