import { clearStaffCookieHeader } from "@/lib/registration/auth";
import { noStore, sameOrigin } from "@/lib/registration/http";
import { requireLearnStaffRequest } from "@/lib/registration/learn-staff-auth";
import { bumpStaffSession } from "@/lib/registration/staff-directory";

export const runtime = "nodejs";

function withCookie(body: unknown, status: number, cookie: string | null) {
  const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "application/json" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

/**
 * Learn staff logout with server-side session revocation.
 * Clears the browser cookie always. Claims success only when the session version bump succeeds
 * (or when there was no authenticated Learn staff session to revoke).
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return noStore({ ok: false, error: "Open the staff page on this website." }, 403);
  const auth = await requireLearnStaffRequest(request, "reviewer");
  if (!auth.ok) {
    // Unauthenticated logout: clear cookie only; nothing to revoke server-side.
    return withCookie({ ok: true }, 200, clearStaffCookieHeader());
  }
  const version = await bumpStaffSession(auth.auth.subject);
  if (typeof version !== "number") {
    console.error("learn staff session revocation could not reach the database");
    // Clear cookie so the browser drops the credential, but do not claim server revocation succeeded.
    // With fail-closed Learn auth, a recovered DB will still accept the old version until bump succeeds.
    return withCookie(
      { ok: false, error: "Sign-out could not revoke the server session. Try again." },
      503,
      clearStaffCookieHeader(),
    );
  }
  console.info("learn staff logout");
  return withCookie({ ok: true }, 200, clearStaffCookieHeader());
}
