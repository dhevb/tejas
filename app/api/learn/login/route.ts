import { createHash } from "node:crypto";
import { learnCookieHeader } from "@/lib/portal/current";
import { clientKey, noStore, rateLimit, recordFailedAttempt, sameOrigin } from "@/lib/registration/http";
import { sealSession } from "@/lib/portal/session";
import { authenticate, rotateSession } from "@/lib/portal/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return noStore({ ok: false, error: "Open this form on the TEJAS website." }, 403);
  const client = clientKey(request);
  if (!client) return noStore({ ok: false, error: "Request could not be rate-limited safely." }, 503);
  if (!rateLimit(`learn-login:${client}`, 10, 15 * 60 * 1000)) return noStore({ ok: false, error: "Too many attempts. Wait and try again." }, 429);
  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const result = body ? await authenticate(body.email, body.password) : { ok: false as const, error: "The email or password was not accepted." };
  if (!result.ok) {
    const unavailable = "unavailable" in result && result.unavailable === true;
    if (!unavailable) {
      // Per-account failure throttle (on top of the per-IP limit above):
      // 5 failed attempts for the same account from the same client within
      // 15 minutes pauses further attempts. The email is hashed into the
      // bucket key; it is never stored or logged in clear.
      const emailKey = createHash("sha256")
        .update(String(body?.email ?? "").trim().toLowerCase())
        .digest("hex")
        .slice(0, 32);
      if (recordFailedAttempt(`learn-login-fail:${client}:${emailKey}`, 5, 15 * 60 * 1000)) {
        return noStore({ ok: false, error: "Too many failed attempts for this account. Wait and try again, or ask your school coordinator for help." }, 429);
      }
    }
    return noStore({ ok: false, error: result.error }, unavailable ? 503 : 401);
  }
  let sessionVersion: number | null;
  try {
    sessionVersion = await rotateSession(result.student.id);
  } catch {
    return noStore({ ok: false, error: "The student portal database is not available." }, 503);
  }
  if (sessionVersion == null) return noStore({ ok: false, error: "The email or password was not accepted." }, 401);
  try {
    const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "application/json" });
    headers.set("Set-Cookie", learnCookieHeader(await sealSession(result.student.id, sessionVersion)));
    return new Response(JSON.stringify({ ok: true, student: result.student }), { status: 200, headers });
  } catch {
    return noStore({ ok: false, error: "Sign-in could not be completed. Try again." }, 503);
  }
}
