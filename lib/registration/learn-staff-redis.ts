/**
 * Learn-staff Upstash Redis access.
 * Credentials: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (server-only; never NEXT_PUBLIC_*).
 * Never log URL/token values.
 */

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
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  return url.length > 0 && token.length > 0;
}

type UpstashResult = { result?: unknown; error?: string };

async function upstashCommand(command: (string | number)[]): Promise<unknown> {
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();
  if (!url || !token) throw new Error("Learn staff Redis is not configured.");
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  const payload = (await response.json().catch(() => null)) as UpstashResult | null;
  if (!response.ok || !payload || payload.error) {
    throw new Error("Learn staff Redis command failed.");
  }
  return payload.result;
}

function createRestClient(): LearnStaffRedis {
  return {
    async get(key) {
      const result = await upstashCommand(["GET", key]);
      if (result === null || result === undefined) return null;
      return String(result);
    },
    async set(key, value, opts) {
      const command: (string | number)[] = ["SET", key, value];
      if (opts?.ifeq !== undefined) {
        command.push("IFEQ", opts.ifeq);
      } else if (opts?.nx) {
        command.push("NX");
      }
      if (typeof opts?.ex === "number") {
        command.push("EX", opts.ex);
      }
      const result = await upstashCommand(command);
      return result === "OK" ? "OK" : null;
    },
    async incr(key) {
      const result = await upstashCommand(["INCR", key]);
      return Number(result);
    },
    async expire(key, seconds) {
      const result = await upstashCommand(["EXPIRE", key, seconds]);
      return Number(result);
    },
    async ttl(key) {
      const result = await upstashCommand(["TTL", key]);
      return Number(result);
    },
    async del(...keys) {
      if (keys.length === 0) return 0;
      const result = await upstashCommand(["DEL", ...keys]);
      return Number(result);
    },
  };
}

export function getLearnStaffRedis(): LearnStaffRedis | null {
  if (testOverride !== undefined) return testOverride;
  if (!learnStaffRedisConfigured()) return null;
  return createRestClient();
}

export function learnStaffRedisKey(suffix: string): string {
  return `${LEARN_STAFF_REDIS_KEY_PREFIX}${suffix}`;
}
