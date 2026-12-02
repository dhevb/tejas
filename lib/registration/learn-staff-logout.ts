import {
  clearStaffCookieHeader,
  openStaffSession,
  STAFF_COOKIE,
  type StaffSession,
} from "@/lib/registration/auth";
import { clearLearnStaffRevoke, recordLearnStaffRevoke } from "@/lib/registration/learn-staff-revoke-ledger";
import { bumpStaffSession } from "@/lib/registration/staff-directory";

/** Preview-only QA header: simulate Postgres bump failure so Redis ledger path can be hosted-tested. */
export const LEARN_STAFF_QA_BUMP_FAIL_HEADER = "x-tejas-qa-bump-fail";

function cookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

function withCookie(body: unknown, status: number, cookie: string | null) {
  const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "application/json" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(JSON.stringify(body), { status, headers });
}

/**
 * Controlled, reversible Preview-only bump failure.
 * Requires VERCEL_ENV=preview, a Preview secret token, and a matching request header.
 * Never active in Production (missing env and/or non-preview).
 */
export function learnStaffQaForceBumpFail(request: Request): boolean {
  const vercelEnv = (process.env.VERCEL_ENV ?? "").trim().toLowerCase();
  if (vercelEnv !== "preview") return false;
  const expected = (process.env.TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN ?? "").trim();
  if (!expected) return false;
  const provided = (request.headers.get(LEARN_STAFF_QA_BUMP_FAIL_HEADER) ?? "").trim();
  return provided.length > 0 && provided === expected;
}

/**
 * Server-side Learn staff logout / session DELETE.
 * Prefers Postgres version bump; on bump failure writes durable Redis revoke ledger (S1).
 * Never reports success unless bump or ledger write succeeded.
 */
export async function revokeLearnStaffSessionResponse(
  request: Request,
  subject: string,
): Promise<Response> {
  const session: StaffSession | null = openStaffSession(cookieValue(request, STAFF_COOKIE));
  const cookieVersion =
    session && session.subject === subject && Number.isInteger(session.version) ? session.version : null;

  const version = learnStaffQaForceBumpFail(request) ? "down" : await bumpStaffSession(subject);
  if (typeof version === "number") {
    await clearLearnStaffRevoke(subject);
    console.info("learn staff logout");
    return withCookie({ ok: true }, 200, clearStaffCookieHeader());
  }

  console.error("learn staff session revocation could not reach the database");
  if (cookieVersion !== null && cookieVersion > 0) {
    const ledger = await recordLearnStaffRevoke(subject, cookieVersion);
    if (ledger.ok) {
      console.info("learn staff logout via revoke ledger");
      return withCookie({ ok: true, revokedVia: "ledger" }, 200, clearStaffCookieHeader());
    }
  }

  return withCookie(
    { ok: false, error: "Sign-out could not revoke the server session. Try again." },
    503,
    clearStaffCookieHeader(),
  );
}
