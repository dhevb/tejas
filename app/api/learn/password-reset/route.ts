import { clientKey, noStore, rateLimit, sameOrigin } from "@/lib/registration/http";
import { PortalUnavailable, redeemPasswordReset } from "@/lib/portal/store";
import { passwordResetEnabled } from "@/lib/portal/staff-password-reset";

export const runtime = "nodejs";

/**
 * Redeem a staff-issued password reset link (Master Audit Req B).
 * Same-origin, IP rate-limited, generic errors only — a response never
 * reveals whether a token existed, expired, or was already used.
 */
export async function POST(request: Request) {
  // Feature gate (fail closed): while password reset is disabled on this
  // deployment, redemption refuses before any other processing.
  if (!passwordResetEnabled()) {
    return noStore({ ok: false, error: "Password reset is temporarily unavailable." }, 503);
  }
  if (!sameOrigin(request)) {
    return noStore({ ok: false, error: "Open this page on the TEJAS website." }, 403);
  }
  const client = clientKey(request);
  if (!client) return noStore({ ok: false, error: "Request could not be rate-limited safely." }, 503);
  if (!rateLimit(`learn-password-reset:${client}`, 10, 15 * 60 * 1000)) {
    return noStore({ ok: false, error: "Too many attempts. Wait and try again." }, 429);
  }
  let body: { token?: unknown; password?: unknown } | null = null;
  try {
    body = (await request.json()) as { token?: unknown; password?: unknown };
  } catch {
    return noStore({ ok: false, error: "The request could not be read." }, 400);
  }
  if (typeof body?.token !== "string" || typeof body?.password !== "string") {
    return noStore({ ok: false, error: "This reset link is invalid or has expired." }, 400);
  }
  try {
    const result = await redeemPasswordReset({ token: body.token, newPassword: body.password });
    if (!result.ok) return noStore({ ok: false, error: result.error }, 400);
    return noStore({ ok: true });
  } catch (error) {
    if (error instanceof PortalUnavailable) {
      return noStore({ ok: false, error: "Password reset is temporarily unavailable." }, 503);
    }
    throw error;
  }
}
