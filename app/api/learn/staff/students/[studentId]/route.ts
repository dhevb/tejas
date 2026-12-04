import { noStore } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { PortalUnavailable, staffStudentDetail } from "@/lib/portal/store";
import { passwordResetEnabled } from "@/lib/portal/staff-password-reset";

export const runtime = "nodejs";

/** Owner-only student detail (Phase C): entitlements, payments, attempts, audit. */
export async function GET(request: Request, context: { params: Promise<{ studentId: string }> }) {
  const auth = await requireLearnStaffRequest(request, "owner");
  if (!auth.ok) return noStore({ ok: false, error: auth.error }, auth.status);
  const { studentId } = await context.params;
  try {
    const detail = await staffStudentDetail(studentId);
    if (!detail) return noStore({ ok: false, error: "Unknown student." }, 404);
    return noStore({ ok: true, ...detail, passwordResetEnabled: passwordResetEnabled() });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "The student record is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
