import { noStore } from "@/lib/registration/http";
import { authorizeLearnStaffMutation } from "@/lib/registration/learn-staff-mutate";
import { issuePasswordReset, PortalUnavailable } from "@/lib/portal/store";
import { passwordResetEnabled } from "@/lib/portal/staff-password-reset";

export const runtime = "nodejs";

/**
 * Owner-only student password reset initiation (Master Audit Req B).
 * Returns the single-use reset path exactly once; only the token hash is
 * stored (in the audit trail). There is no email delivery — the project has
 * no transactional email provider — so the Owner shares this link with the
 * identity-verified parent through their own channel.
 */
export async function POST(request: Request) {
  // Feature gate (fail closed): while password reset is disabled on this
  // deployment, issuance refuses before any auth, rate-limit, or audit write.
  if (!passwordResetEnabled()) {
    return noStore({ ok: false, error: "Password reset is temporarily unavailable." }, 503);
  }
  const gate = await authorizeLearnStaffMutation(request);
  if (!gate.ok) return gate.response;
  let body: { studentId?: unknown; reason?: unknown } | null = null;
  try {
    body = (await request.json()) as { studentId?: unknown; reason?: unknown };
  } catch {
    return noStore({ ok: false, error: "The request could not be read." }, 400);
  }
  if (typeof body?.studentId !== "string" || typeof body?.reason !== "string") {
    return noStore({ ok: false, error: "Choose a student and record the reason." }, 400);
  }
  try {
    const result = await issuePasswordReset({
      actor: gate.auth.actorLabel,
      studentId: body.studentId,
      reason: body.reason,
    });
    if (!result.ok) return noStore({ ok: false, error: result.error }, 400);
    return noStore({ ok: true, resetPath: `/learn/reset#${result.token}`, expiresAt: result.expiresAt });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "Password reset is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
