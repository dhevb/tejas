import { clearStaffCookieHeader, openStaffSession, STAFF_COOKIE } from "@/lib/registration/auth";
import { noStore, sameOrigin } from "@/lib/registration/http";
import { revokeLearnStaffSessionResponse } from "@/lib/registration/learn-staff-logout";

export const runtime = "nodejs";

function withCookie(body: unknown, status: number, cookie: string | null) {
  const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "application/json" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

function cookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/**
 * Learn staff logout with server-side session revocation.
 * Uses the signed cookie subject (not Redis-gated auth) so Postgres bump can still run when the
 * revoke ledger is temporarily unreachable. Success requires bump or ledger write.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return noStore({ ok: false, error: "Open the staff page on this website." }, 403);
  const session = openStaffSession(cookieValue(request, STAFF_COOKIE));
  if (!session || session.version === 0) {
    return withCookie({ ok: true }, 200, clearStaffCookieHeader());
  }
  return revokeLearnStaffSessionResponse(request, session.subject);
}
