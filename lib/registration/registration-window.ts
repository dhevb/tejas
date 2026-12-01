/**
 * Olympiad school + individual registration acceptance window.
 * Cutoff is absolute IST (Asia/Kolkata); APIs must use this helper — UI alone is not enough.
 *
 * Optional test/ops overrides (never required in Production):
 * - TEJAS_REGISTRATION_WINDOW=open|closed
 */
export const REGISTRATION_CUTOFF_AT_ISO = "2026-12-01T13:00:00+05:30";
export const REGISTRATION_CLOSED_MESSAGE = "Registration is now closed.";

/** Instant when new school/individual Olympiad registrations stop being accepted. */
export function registrationCutoffMs(): number {
  return Date.parse(REGISTRATION_CUTOFF_AT_ISO);
}

export function isOlympiadRegistrationOpen(now: Date | number = new Date()): boolean {
  const override = process.env.TEJAS_REGISTRATION_WINDOW?.trim().toLowerCase();
  if (override === "open") return true;
  if (override === "closed") return false;
  const t = typeof now === "number" ? now : now.getTime();
  return t < registrationCutoffMs();
}
