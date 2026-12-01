import { clientKey, rateLimit } from "@/lib/registration/http";

export type LearnStaffRateLimitResult =
  | { ok: true; backend: "memory" }
  | { ok: false; status: 429 | 503; error: string };

/**
 * Learn staff login/mutation rate limiting.
 *
 * There is no approved shared durable rate-limit store in this repository
 * (no Redis/Upstash/KV; SQL migrations are not authorized for this phase).
 *
 * Behavior:
 * - On Vercel (`VERCEL=1`): fail closed with 503 — never silently use per-instance memory.
 * - Off Vercel (local/dev/tests): use process-local memory buckets (single instance).
 */
export function learnStaffDistributedRateLimitAvailable(): boolean {
  // No durable shared store is provisioned. Vercel multi-instance cannot use memory safely.
  return process.env.VERCEL !== "1";
}

export function enforceLearnStaffRateLimit(
  request: Request,
  kind: "login" | "mutation",
  subject?: string,
): LearnStaffRateLimitResult {
  if (!learnStaffDistributedRateLimitAvailable()) {
    return {
      ok: false,
      status: 503,
      error: "Rate limiting is unavailable for this deployment.",
    };
  }
  if (kind === "login") {
    if (!rateLimit(`learn-staff-login:${clientKey(request)}`, 8, 15 * 60 * 1000)) {
      return { ok: false, status: 429, error: "Too many attempts." };
    }
    return { ok: true, backend: "memory" };
  }
  const who = subject && subject.length > 0 ? subject : "unknown";
  if (!rateLimit(`learn-staff-mut:${who}`, 30, 15 * 60 * 1000)) {
    return { ok: false, status: 429, error: "Too many attempts. Wait and try again." };
  }
  if (!rateLimit(`learn-staff-mut-ip:${clientKey(request)}`, 60, 15 * 60 * 1000)) {
    return { ok: false, status: 429, error: "Too many attempts. Wait and try again." };
  }
  return { ok: true, backend: "memory" };
}
