import { cookies } from "next/headers";
import {
  STAFF_COOKIE,
  STAFF_RECOVERY_SUBJECT,
  openStaffSession,
  type StaffSession,
} from "@/lib/registration/auth";
import { learnStaffRevokeStatus } from "@/lib/registration/learn-staff-revoke-ledger";
import { activeStaffAccount, staffEmail, staffSessionVersion } from "@/lib/registration/staff-directory";

export type LearnStaffRole = "owner" | "reviewer";

export type LearnStaffAuth = {
  subject: string;
  role: LearnStaffRole;
  actorLabel: string;
};

export type LearnStaffAuthFailure = {
  ok: false;
  status: 401 | 403;
  error: string;
};

export type LearnStaffAuthResult = { ok: true; auth: LearnStaffAuth } | LearnStaffAuthFailure;

/** Preview-only activation gate for Reviewer email/password login. Owner recovery is unaffected. */
export function reviewerLoginEnabled(): boolean {
  return process.env.TEJAS_LEARN_STAFF_REVIEWER_LOGIN === "1";
}

export function learnStaffEnvironment(): "preview" | "production" | "development" {
  const vercel = (process.env.VERCEL_ENV ?? "").trim().toLowerCase();
  if (vercel === "production") return "production";
  if (vercel === "preview") return "preview";
  return "development";
}

function cookieValue(request: Request | null, name: string): string | undefined {
  if (!request) return undefined;
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

async function openedCookieSession(): Promise<StaffSession | null> {
  try {
    const jar = await cookies();
    return openStaffSession(jar.get(STAFF_COOKIE)?.value);
  } catch {
    return null;
  }
}

/**
 * Learn staff session gate — fail closed when session-version verification is unavailable.
 * Unlike registration `staff.ts`, recovery is NOT authorized when the session table is down/missing.
 * When Redis revoke ledger is configured, ledger unreadability also fails closed (S1).
 */
export async function learnStaffSessionAllowed(session: StaffSession | null): Promise<boolean> {
  if (!session) return false;
  // Version 0 cookies are not accepted for Learn staff (requires a durable bumped session).
  if (session.version === 0) return false;

  const revoke = await learnStaffRevokeStatus(session.subject, session.version);
  if (revoke === "down" || revoke === "revoked") return false;

  const current = await staffSessionVersion(session.subject);
  if (current === "missing" || current === "down") return false;
  if (typeof current !== "number") return false;
  return current === session.version;
}

/**
 * Resolve Learn staff identity and role from the signed session only.
 * Never trusts browser-supplied role, headers, or body fields.
 */
export async function resolveLearnStaff(session: StaffSession | null): Promise<LearnStaffAuthResult> {
  if (!(await learnStaffSessionAllowed(session)) || !session) {
    return { ok: false, status: 401, error: "Staff sign-in is required." };
  }
  if (session.subject === STAFF_RECOVERY_SUBJECT) {
    return {
      ok: true,
      auth: { subject: STAFF_RECOVERY_SUBJECT, role: "owner", actorLabel: STAFF_RECOVERY_SUBJECT },
    };
  }
  const account = await activeStaffAccount(session.subject);
  if (account === "unavailable") {
    return { ok: false, status: 401, error: "Staff sign-in is required." };
  }
  if (!account || !account.active || account.roleName !== "reviewer") {
    return { ok: false, status: 401, error: "Staff sign-in is required." };
  }
  return {
    ok: true,
    auth: {
      subject: account.id,
      role: "reviewer",
      actorLabel: account.email || (await staffEmail(session.subject)) || session.subject,
    },
  };
}

export async function requireLearnStaff(minRole: LearnStaffRole): Promise<LearnStaffAuthResult> {
  const resolved = await resolveLearnStaff(await openedCookieSession());
  if (!resolved.ok) return resolved;
  if (minRole === "owner" && resolved.auth.role !== "owner") {
    return { ok: false, status: 403, error: "You do not have permission for this action." };
  }
  return resolved;
}

export async function requireLearnStaffRequest(
  request: Request,
  minRole: LearnStaffRole,
): Promise<LearnStaffAuthResult> {
  const resolved = await resolveLearnStaff(openStaffSession(cookieValue(request, STAFF_COOKIE)));
  if (!resolved.ok) return resolved;
  if (minRole === "owner" && resolved.auth.role !== "owner") {
    return { ok: false, status: 403, error: "You do not have permission for this action." };
  }
  return resolved;
}
