/**
 * Learn-staff Upstash Redis access.
 *
 * Transport delegates to the shared server-side client in lib/redis.ts
 * (@upstash/redis). Credentials still come only from
 * UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (server-only; never
 * NEXT_PUBLIC_*), and their values must never be logged.
 */
import { getRedis, redisConfigured } from "@/lib/redis";

export const LEARN_STAFF_REDIS_KEY_PREFIX = "tejas:learn-staff:";

/** Staff cookie lifetime (8h) + margin for revoke ledger TTL. */
export const LEARN_STAFF_REVOKE_TTL_SECONDS = 9 * 60 * 60;

export type LearnStaffRedisSetOptions = {
  nx?: boolean;
  ex?: number;
  /** Compare-and-set: only set when current value equals this (Upstash SET IFEQ). */
  ifeq?: string;
};

export type LearnStaffRedis = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, opts?: LearnStaffRedisSetOptions): Promise<"OK" | null>;
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<number>;
  ttl(key: string): Promise<number>;
  del(...keys: string[]): Promise<number>;
};

let testOverride: LearnStaffRedis | null | undefined;

/** Test-only. Pass null to force “unconfigured”; undefined clears override. */
export function setLearnStaffRedisForTests(client: LearnStaffRedis | null | undefined): void {
  testOverride = client;
}

export function learnStaffRedisConfigured(): boolean {
  if (testOverride !== undefined) return testOverride !== null;
  return redisConfigured();
}

/**
 * CAS fallback for SET IFEQ. @upstash/redis v1.41 does not expose IFEQ in its
 * typed SET options, so this runs as one atomic Lua script through the same
 * shared SDK client instead of introducing another Redis transport.
 */
const SET_IFEQ_WITH_EX = [
  "if redis.call('GET', KEYS[1]) == ARGV[1] then",
  "return redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3])",
  "end",
  "return false",
].join(" ");

const SET_IFEQ_WITHOUT_EX = [
  "if redis.call('GET', KEYS[1]) == ARGV[1] then",
  "return redis.call('SET', KEYS[1], ARGV[2])",
  "end",
  "return false",
].join(" ");

function createSdkClient(): LearnStaffRedis {
  const redis = getRedis();
  if (!redis) throw new Error("Learn staff Redis is not configured.");

  return {
    async get(key) {
      const result = await redis.get(key);
      if (result === null || result === undefined) return null;
      return typeof result === "string" ? result : String(result);
    },
    async set(key, value, opts) {
      if (opts?.ifeq !== undefined) {
        const hasExpiry = typeof opts.ex === "number";
        const args: (string | number)[] = hasExpiry
          ? [opts.ifeq, value, opts.ex as number]
          : [opts.ifeq, value];
        const result = await redis.eval(
          hasExpiry ? SET_IFEQ_WITH_EX : SET_IFEQ_WITHOUT_EX,
          [key],
          args,
        );
        return result === "OK" ? "OK" : null;
      }

      let rawResult: unknown;
      if (opts?.nx && typeof opts.ex === "number") {
        rawResult = await redis.set(key, value, { nx: true, ex: opts.ex });
      } else if (opts?.nx) {
        rawResult = await redis.set(key, value, { nx: true });
      } else if (typeof opts?.ex === "number") {
        rawResult = await redis.set(key, value, { ex: opts.ex });
      } else {
        rawResult = await redis.set(key, value);
      }
      return rawResult === "OK" ? "OK" : null;
    },
    async incr(key) {
      return Number(await redis.incr(key));
    },
    async expire(key, seconds) {
      return Number(await redis.expire(key, seconds));
    },
    async ttl(key) {
      return Number(await redis.ttl(key));
    },
    async del(...keys) {
      if (keys.length === 0) return 0;
      return Number(await redis.del(...keys));
    },
  };
}

export function getLearnStaffRedis(): LearnStaffRedis | null {
  if (testOverride !== undefined) return testOverride;
  if (!learnStaffRedisConfigured()) return null;
  return createSdkClient();
}

export function learnStaffRedisKey(suffix: string): string {
  return `${LEARN_STAFF_REDIS_KEY_PREFIX}${suffix}`;
}
