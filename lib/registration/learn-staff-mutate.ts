import { noStore, sameOrigin } from "@/lib/registration/http";
import { requireLearnStaffRequest, type LearnStaffAuth } from "@/lib/registration/learn-staff-auth";
import { enforceLearnStaffRateLimit } from "@/lib/registration/learn-staff-rate-limit";

/**
 * Shared Owner mutation gate: same-origin → requireLearnStaff(owner) → fail-closed rate limit.
 */
export async function authorizeLearnStaffMutation(
  request: Request,
): Promise<{ ok: true; auth: LearnStaffAuth } | { ok: false; response: Response }> {
  if (!sameOrigin(request)) {
    return { ok: false, response: noStore({ ok: false, error: "Open this form on the TEJAS website." }, 403) };
  }
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) {
    return { ok: false, response: noStore({ ok: false, error: auth.error }, auth.status) };
  }
  const limited = await enforceLearnStaffRateLimit(request, "mutation", auth.auth.subject);
  if (!limited.ok) {
    return { ok: false, response: noStore({ ok: false, error: limited.error }, limited.status) };
  }
  return { ok: true, auth: auth.auth };
}
