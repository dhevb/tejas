import { createHash, randomBytes } from "node:crypto";

/**
 * Staff-initiated student password reset (Master Audit Req B).
 *
 * Why not email/OTP: the project has **no transactional email provider
 * configured** (no SMTP/Resend/SES integration or credentials anywhere in
 * the codebase), so an emailed reset link cannot be delivered — claiming
 * otherwise would be false. Until the Owner provisions an email provider,
 * the safest supported flow is:
 *
 *  1. An Owner (identity-verifying the parent against masked on-file
 *     details) issues a single-use reset token in Learn Staff.
 *  2. Only the SHA-256 hash of the token is stored — inside the append-only
 *     audit trail, so no new table/migration is needed. The plaintext token
 *     is returned to the Owner exactly once and never logged.
 *  3. The parent opens the reset link within 30 minutes and sets a new
 *     password. Redemption bumps the student's session version, which
 *     invalidates every existing session and preserves the one-device rule.
 *
 * Plaintext passwords and password hashes never appear in the dashboard,
 * exports, logs, or audit records.
 */

export const RESET_TOKEN_TTL_MINUTES = 30;

/**
 * Password reset ships DISABLED. It may only be enabled per environment by
 * setting TEJAS_LEARN_PASSWORD_RESET_ENABLED=1 after that environment's
 * redemption RPC migration is applied and staff-mutation rate limiting is
 * operational there. While disabled, the issuance/redemption routes refuse
 * every request (fail closed) and the reset UI is not exposed; the rest of
 * the credential-support surface (registered login ID, masked mobile) is
 * unaffected.
 */
export function passwordResetEnabled(): boolean {
  return process.env.TEJAS_LEARN_PASSWORD_RESET_ENABLED === "1";
}

export function newResetToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashResetToken(token: string): string {
  return createHash("sha256").update(token.trim()).digest("hex");
}

export type ResetAuditEvent = {
  at: string;
  action: string;
  studentId: string | null;
  after: unknown;
};

function afterState(event: ResetAuditEvent): { tokenHash?: string; expiresAt?: string } {
  if (!event.after || typeof event.after !== "object") return {};
  const state = event.after as { tokenHash?: unknown; expiresAt?: unknown };
  return {
    tokenHash: typeof state.tokenHash === "string" ? state.tokenHash : undefined,
    expiresAt: typeof state.expiresAt === "string" ? state.expiresAt : undefined,
  };
}

/**
 * Find the student for a presented token, or explain why it cannot be used.
 * Events must be in chronological order. Rules: the token must match the
 * latest reset issued to that student (newer issues supersede older ones),
 * must be unexpired, and must not already be redeemed.
 */
export function findRedeemableReset(
  events: ResetAuditEvent[],
  tokenHash: string,
  now: Date,
): { ok: true; studentId: string } | { ok: false; error: string } {
  const relevant = events.filter((event) => event.action === "password-reset-issued" || event.action === "password-reset-completed");
  let issuedIndex = -1;
  let issued: ResetAuditEvent | null = null;
  for (let index = 0; index < relevant.length; index += 1) {
    const event = relevant[index];
    if (event.action === "password-reset-issued" && afterState(event).tokenHash === tokenHash) {
      issuedIndex = index;
      issued = event;
    }
  }
  if (!issued || !issued.studentId) return { ok: false, error: "This reset link is invalid or has expired." };
  // A newer issue for the same student supersedes this token.
  for (let index = issuedIndex + 1; index < relevant.length; index += 1) {
    const later = relevant[index];
    if (later.studentId !== issued.studentId) continue;
    if (later.action === "password-reset-issued") return { ok: false, error: "This reset link is invalid or has expired." };
    if (later.action === "password-reset-completed" && afterState(later).tokenHash === tokenHash) {
      return { ok: false, error: "This reset link is invalid or has expired." };
    }
  }
  const expiresAt = afterState(issued).expiresAt;
  if (!expiresAt || Number.isNaN(Date.parse(expiresAt)) || Date.parse(expiresAt) <= now.getTime()) {
    return { ok: false, error: "This reset link is invalid or has expired." };
  }
  return { ok: true, studentId: issued.studentId };
}

/** Masked mobile for parent identity checks: only the last 4 digits ever leave the server. */
export function maskMobile(mobile: string | null | undefined): string {
  const digits = (mobile ?? "").replace(/\D/g, "");
  if (digits.length < 4) return "••••";
  return `••••${digits.slice(-4)}`;
}
