import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { PortalUnavailable, staffDuplicateCandidates } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-only duplicate student candidates (Phase C). Review-only: this API
 * never merges, deletes, or edits student records.
 */
export async function GET(request: Request) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  try {
    const groups = await staffDuplicateCandidates();
    return noStore({ ok: true, groups });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The duplicate check is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
