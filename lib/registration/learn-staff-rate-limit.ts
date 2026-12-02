import { clientKey, rateLimit } from "@/lib/registration/http";
import {
  getLearnStaffRedis,
  learnStaffRedisConfigured,
  learnStaffRedisKey,
} from "@/lib/registration/learn-staff-redis";

export type LearnStaffRateLimitResult =
  | { ok: true; backend: "redis" | "memory" }
  | { ok: false; status: 429 | 503; error: string };

const LOGIN_LIMIT = 8;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MUTATION_SUBJECT_LIMIT = 30;
const MUTATION_IP_LIMIT = 60;
const MUTATION_WINDOW_MS = 15 * 60 * 1000;

/**
 * Shared durable rate limiting is available when Upstash Redis is configured.
 * On Vercel without Redis: fail closed (R1). Never silently use per-instance memory on Vercel.
 */
export function learnStaffDistributedRateLimitAvailable(): boolean {
  if (learnStaffRedisConfigured()) return true;
  return process.env.VERCEL !== "1";
}

async function redisFixedWindow(
  bucketKey: string,
  limit: number,
  windowMs: number,
): Promise<"allow" | "deny" | "down"> {
  const redis = getLearnStaffRedis();
  if (!redis) return "down";
  const key = learnStaffRedisKey(`rl:${bucketKey}`);
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  try {
    const count = await redis.incr(key);
    if (!Number.isFinite(count) || count < 1) return "down";
    if (count === 1) {
      const expired = await redis.expire(key, windowSec);
      if (expired !== 1) {
        // Key exists without TTL — force window so counters cannot stick forever.
        await redis.expire(key, windowSec);
      }
    } else {
      const ttl = await redis.ttl(key);
      if (ttl === -1) {
        await redis.expire(key, windowSec);
      }
    }
    return count > limit ? "deny" : "allow";
  } catch {
    console.error("learn staff redis rate limit failed");
    return "down";
  }
}

function memoryLimit(key: string, limit: number, windowMs: number): LearnStaffRateLimitResult {
  if (!rateLimit(key, limit, windowMs)) {
    return { ok: false, status: 429, error: key.startsWith("learn-staff-login:") ? "Too many attempts." : "Too many attempts. Wait and try again." };
  }
  return { ok: true, backend: "memory" };
}

/**
 * Learn staff login/mutation rate limiting (async for Redis INCR + expiry).
 *
 * - Redis configured: shared atomic counters (R3); errors → 503 fail closed.
 * - Vercel without Redis: 503 (R1); no memory fallback.
 * - Local/dev without Redis: process-local memory (single instance).
 */
export async function enforceLearnStaffRateLimit(
  request: Request,
  kind: "login" | "mutation",
  subject?: string,
): Promise<LearnStaffRateLimitResult> {
  const ipKey = clientKey(request);
  if (!ipKey) {
    return {
      ok: false,
      status: 503,
      error: "Rate limiting is unavailable for this deployment.",
    };
  }

  if (learnStaffRedisConfigured()) {
    if (kind === "login") {
      const outcome = await redisFixedWindow(`login:${ipKey}`, LOGIN_LIMIT, LOGIN_WINDOW_MS);
      if (outcome === "down") {
        return { ok: false, status: 503, error: "Rate limiting is unavailable for this deployment." };
      }
      if (outcome === "deny") return { ok: false, status: 429, error: "Too many attempts." };
      return { ok: true, backend: "redis" };
    }
    const who = subject && subject.length > 0 ? subject : "unknown";
    const subjectOutcome = await redisFixedWindow(`mut:${who}`, MUTATION_SUBJECT_LIMIT, MUTATION_WINDOW_MS);
    if (subjectOutcome === "down") {
      return { ok: false, status: 503, error: "Rate limiting is unavailable for this deployment." };
    }
    if (subjectOutcome === "deny") {
      return { ok: false, status: 429, error: "Too many attempts. Wait and try again." };
    }
    const ipOutcome = await redisFixedWindow(`mut-ip:${ipKey}`, MUTATION_IP_LIMIT, MUTATION_WINDOW_MS);
    if (ipOutcome === "down") {
      return { ok: false, status: 503, error: "Rate limiting is unavailable for this deployment." };
    }
    if (ipOutcome === "deny") {
      return { ok: false, status: 429, error: "Too many attempts. Wait and try again." };
    }
    return { ok: true, backend: "redis" };
  }

  if (process.env.VERCEL === "1") {
    return {
      ok: false,
      status: 503,
      error: "Rate limiting is unavailable for this deployment.",
    };
  }

  if (kind === "login") {
    return memoryLimit(`learn-staff-login:${ipKey}`, LOGIN_LIMIT, LOGIN_WINDOW_MS);
  }
  const who = subject && subject.length > 0 ? subject : "unknown";
  const subjectLimit = memoryLimit(`learn-staff-mut:${who}`, MUTATION_SUBJECT_LIMIT, MUTATION_WINDOW_MS);
  if (!subjectLimit.ok) return subjectLimit;
  return memoryLimit(`learn-staff-mut-ip:${ipKey}`, MUTATION_IP_LIMIT, MUTATION_WINDOW_MS);
}
