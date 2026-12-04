import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { correctStudentEmail } from "@/lib/portal/store";

export const runtime = "nodejs";

/**
 * Owner-only student login-email correction (Phase 10).
 * Fixes a malformed registration email so the student can sign in and use the
 * secure password-reset flow. Never changes passwords, payments or access.
 */
export async function POST(request: Request) {
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    newEmail?: string;
    reason?: string;
    role?: unknown;
  } | null;
  if (!body?.studentId || !body.newEmail || !body.reason) {
    return noStore({ ok: false, error: "The email correction could not be read." }, 400);
  }
  const result = await correctStudentEmail({
    actor: gate.auth.actorLabel,
    studentId: body.studentId,
    newEmail: body.newEmail,
    reason: body.reason,
  });
  return noStore(result, result.ok ? 200 : 400);
}
