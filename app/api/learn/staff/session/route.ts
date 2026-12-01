import {
  clearStaffCookieHeader,
  createSessionValue,
  staffCookieHeader,
} from "@/lib/registration/auth";
import { noStore, sameOrigin } from "@/lib/registration/http";
import {
  requireLearnStaffRequest,
  reviewerLoginEnabled,
} from "@/lib/registration/learn-staff-auth";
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
  const limited = enforceLearnStaffRateLimit(request, "login");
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

/** Logout with server-side session revocation for Learn staff (Owner or Reviewer). */
export async function DELETE(request: Request) {
  const auth = await requireLearnStaffRequest(request, "reviewer");
  if (!auth.ok) {
    return withCookie({ ok: true }, 200, clearStaffCookieHeader());
  }
  const version = await bumpStaffSession(auth.auth.subject);
  if (typeof version !== "number") {
    console.error("learn staff session revocation could not reach the database");
    return withCookie(
      { ok: false, error: "Sign-out could not revoke the server session. Try again." },
      503,
      clearStaffCookieHeader(),
    );
  }
  console.info("learn staff logout");
  return withCookie({ ok: true }, 200, clearStaffCookieHeader());
}
