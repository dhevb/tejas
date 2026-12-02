/**
 * Shared server-side Upstash Redis client (@upstash/redis).
 *
 * Credentials come only from UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * (server-only env; never NEXT_PUBLIC_*). Never hardcode or log URL/token values.
 * Import this module only from server code (route handlers, server libs, scripts).
 *
 * This is the single Redis client factory for the app: feature modules (for
 * example lib/registration/learn-staff-redis.ts) build on it instead of
 * creating their own transports.
 *
 * Each deployment environment (local .env, Vercel Preview, Vercel Production)
 * supplies its own database credentials; this module reads only env, so one
 * environment can never silently point at another environment's database.
 */
import { Redis } from "@upstash/redis";

let cached: { url: string; token: string; client: Redis } | undefined;

/** True when both Upstash REST credentials are present in the server env. */
export function redisConfigured(): boolean {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  return url.length > 0 && token.length > 0;
}

/**
 * Lazily-created shared Redis client, or null when Redis is not configured.
 * Callers that require Redis must fail closed on null (see learn-staff R1/R3).
 */
export function getRedis(): Redis | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  if (!url || !token) return null;
  if (cached && cached.url === url && cached.token === token) return cached.client;
  const client = new Redis({ url, token });
  cached = { url, token, client };
  return client;
}

export type { Redis };
