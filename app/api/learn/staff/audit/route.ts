import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { parseStaffAuditQuery, queryStaffAudit } from "@/lib/portal/staff-audit";
import { presentStaffAudit } from "@/lib/portal/staff-dto";
import { PortalUnavailable, staffAuditEvents } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Staff audit log (Phase E): pagination, text search and action filter over
 * the role-minimised audit DTO. Reviewers only ever see the restricted
 * publication events they already receive in the overview — search matches
 * only fields present in their DTO.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "reviewer");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const query = parseStaffAuditQuery(new URL(request.url).searchParams);
  try {
    const events = await staffAuditEvents();
    const presented = presentStaffAudit(events, auth.auth.role);
    const result = queryStaffAudit(presented as { id: string; at: string; action: string }[], query);
    return noStore({ ok: true, role: auth.auth.role, ...result });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The audit log is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
