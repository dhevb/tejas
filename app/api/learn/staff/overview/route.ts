import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { presentStaffOverview } from "@/lib/portal/staff-dto";
import { staffOverview } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "reviewer");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const overview = await staffOverview();
  return noStore({ ok: true, ...presentStaffOverview(overview, auth.auth.role) });
}
