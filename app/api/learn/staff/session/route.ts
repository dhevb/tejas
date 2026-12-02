import {
  clearStaffCookieHeader,
  createSessionValue,
  openStaffSession,
  STAFF_COOKIE,
  staffCookieHeader,
} from "@/lib/registration/auth";
import { noStore, sameOrigin } from "@/lib/registration/http";
import { reviewerLoginEnabled } from "@/lib/registration/learn-staff-auth";
import { revokeLearnStaffSessionResponse } from "@/lib/registration/learn-staff-logout";
import { enforceLearnStaffRateLimit } from "@/lib/registration/learn-staff-rate-limit";
import { authenticateStaff, bumpStaffSession } from "@/lib/registration/staff-directory";

export const runtime = "nodejs";

function withCookie(body: unknown, status: number, cookie: string | null) {
  const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "application/json" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

const GENERIC_AUTH_ERROR = "The email or password was not accepted.";

/**
 * Reviewer email/password session for Learn staff only.
 * Owner recovery remains on POST /api/register/admin/session and is not weakened here.
 * Activation is gated by TEJAS_LEARN_STAFF_REVIEWER_LOGIN=1 (Preview after security tests).
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return noStore({ ok: false, error: "Open the staff page on this website." }, 403);
  const limited = await enforceLearnStaffRateLimit(request, "login");
  if (!limited.ok) return noStore({ ok: false, error: limited.error }, limited.status);
  if (!reviewerLoginEnabled()) {
    return noStore({ ok: false, error: "Reviewer sign-in is not enabled." }, 503);
  }
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    password?: unknown;
    role?: unknown;
    token?: unknown;
  } | null;
  // Recovery tokens and browser-supplied roles are ignored on this route.
  const account = await authenticateStaff(body?.email, body?.password);
  if (account === "unavailable") {
    return noStore({ ok: false, error: "Staff sign-in is temporarily unavailable." }, 503);
  }
  if (!account) {
    console.error("learn staff reviewer sign-in rejected");
    return noStore({ ok: false, error: GENERIC_AUTH_ERROR }, 401);
  }
  if (account.roleName !== "reviewer" || !account.active) {
    console.error("learn staff reviewer sign-in rejected");
    return noStore({ ok: false, error: GENERIC_AUTH_ERROR }, 401);
  }
  const version = await bumpStaffSession(account.id);
  if (typeof version !== "number") {
    return noStore({ ok: false, error: "Staff sign-in is temporarily unavailable." }, 503);
  }
  console.info("learn staff reviewer sign-in accepted");
  return withCookie(
    { ok: true, identity: account.email, role: "reviewer" },
    200,
    staffCookieHeader(createSessionValue(account.id, version)),
  );
}

function cookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/** Logout with server-side session revocation for Learn staff (Owner or Reviewer). */
export async function DELETE(request: Request) {
  // Same-origin gate matches POST /api/learn/staff/logout (CSRF defense for cookie auth).
  if (!sameOrigin(request)) return noStore({ ok: false, error: "Open the staff page on this website." }, 403);
  const session = openStaffSession(cookieValue(request, STAFF_COOKIE));
  if (!session || session.version === 0) {
    return withCookie({ ok: true }, 200, clearStaffCookieHeader());
  }
  return revokeLearnStaffSessionResponse(request, session.subject);
}
