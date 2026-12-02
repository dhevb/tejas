import assert from "node:assert/strict";
import test from "node:test";
import { clientKey, trustedClientIp } from "@/lib/registration/http";
import { enforceLearnStaffRateLimit } from "@/lib/registration/learn-staff-rate-limit";
import { setLearnStaffRedisForTests } from "@/lib/registration/learn-staff-redis";
import { createMemoryLearnStaffRedis } from "@/lib/registration/learn-staff-redis-memory";

function withEnv(values: Record<string, string | undefined>): () => void {
  const previous: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(values)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return () => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}

test("trustedClientIp prefers x-vercel-forwarded-for over spoofed x-forwarded-for", () => {
  const restore = withEnv({ VERCEL: "1" });
  try {
    const request = new Request("http://localhost/api/learn/staff/session", {
      headers: {
        "x-forwarded-for": "198.51.100.99, 203.0.113.1",
        "x-vercel-forwarded-for": "203.0.113.50",
      },
    });
    assert.equal(trustedClientIp(request), "203.0.113.50");
    assert.equal(clientKey(request), "203.0.113.50");
  } finally {
    restore();
  }
});

test("on Vercel, forged-only x-forwarded-for is rejected (fail closed)", () => {
  const restore = withEnv({ VERCEL: "1" });
  try {
    const forged = new Request("http://localhost/api/learn/staff/session", {
      headers: { "x-forwarded-for": "198.51.100.1" },
    });
    assert.equal(trustedClientIp(forged), null);
    assert.equal(clientKey(forged), null);

    const missing = new Request("http://localhost/api/learn/staff/session");
    assert.equal(trustedClientIp(missing), null);
  } finally {
    restore();
  }
});

test("changing spoofed x-forwarded-for does not change trusted Vercel IP", () => {
  const restore = withEnv({ VERCEL: "1" });
  try {
    const a = new Request("http://localhost/api/learn/staff/session", {
      headers: {
        "x-vercel-forwarded-for": "203.0.113.10",
        "x-forwarded-for": "198.51.100.1",
      },
    });
    const b = new Request("http://localhost/api/learn/staff/session", {
      headers: {
        "x-vercel-forwarded-for": "203.0.113.10",
        "x-forwarded-for": "198.51.100.2",
      },
    });
    assert.equal(trustedClientIp(a), "203.0.113.10");
    assert.equal(trustedClientIp(b), "203.0.113.10");
  } finally {
    restore();
  }
});

test("Learn staff rate limit fails closed on Vercel when trusted IP is missing", async () => {
  setLearnStaffRedisForTests(createMemoryLearnStaffRedis());
  const restore = withEnv({
    VERCEL: "1",
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "test-token",
  });
  try {
    const outcome = await enforceLearnStaffRateLimit(
      new Request("http://localhost/api/learn/staff/session", {
        headers: { "x-forwarded-for": "198.51.100.77", origin: "http://localhost", host: "localhost" },
      }),
      "login",
    );
    assert.equal(outcome.ok, false);
    if (!outcome.ok) assert.equal(outcome.status, 503);
  } finally {
    restore();
    setLearnStaffRedisForTests(undefined);
  }
});

test("off Vercel, local/dev may use x-forwarded-for or local fallback", () => {
  const restore = withEnv({ VERCEL: undefined });
  try {
    const withXff = new Request("http://localhost/x", {
      headers: { "x-forwarded-for": "203.0.113.8" },
    });
    assert.equal(trustedClientIp(withXff), "203.0.113.8");
    const opaque = new Request("http://localhost/x", {
      headers: { "x-forwarded-for": "fee-rule" },
    });
    assert.equal(trustedClientIp(opaque), "dev:fee-rule");
    const bare = new Request("http://localhost/x");
    assert.equal(trustedClientIp(bare), "local");
  } finally {
    restore();
  }
});
