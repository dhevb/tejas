import assert from "node:assert/strict";
import test from "node:test";
import { rateLimit, recordFailedAttempt, resetRateLimitBucketsForTests } from "@/lib/registration/http";

test.beforeEach(() => resetRateLimitBucketsForTests());

test("failed attempts are limited only after the configured number of failures", () => {
  const key = "learn-login-fail:ip:acct";
  assert.equal(recordFailedAttempt(key, 5, 60_000), false);
  assert.equal(recordFailedAttempt(key, 5, 60_000), false);
  assert.equal(recordFailedAttempt(key, 5, 60_000), false);
  assert.equal(recordFailedAttempt(key, 5, 60_000), false);
  assert.equal(recordFailedAttempt(key, 5, 60_000), true, "5th failure trips the limit");
  assert.equal(recordFailedAttempt(key, 5, 60_000), true, "stays limited inside the window");
});

test("failure buckets are isolated per account/client key", () => {
  for (let i = 0; i < 5; i += 1) recordFailedAttempt("learn-login-fail:ip:a", 5, 60_000);
  assert.equal(recordFailedAttempt("learn-login-fail:ip:b", 5, 60_000), false);
  assert.equal(recordFailedAttempt("learn-login-fail:other-ip:a", 5, 60_000), false);
});

test("failure counting does not consume the general request rate-limit bucket", () => {
  for (let i = 0; i < 5; i += 1) recordFailedAttempt("learn-login-fail:ip:a", 5, 60_000);
  assert.equal(rateLimit("learn-login:ip", 10, 60_000), true);
});

test("an expired failure window resets the count", () => {
  const key = "learn-login-fail:ip:expiry";
  assert.equal(recordFailedAttempt(key, 1, -1), true, "limit of 1 trips immediately");
  assert.equal(recordFailedAttempt(key, 5, 60_000), false, "new window starts a fresh count");
});
