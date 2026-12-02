import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  assertNoSecretsInArgv,
  buildVercelCurlInvocation,
} from "./_vercel-curl-transport.mjs";

const SENTINEL_COOKIE = "tejas_staff=SENTINEL_COOKIE_VALUE_9f8e7d6c";
const SENTINEL_TOKEN = "SENTINEL_ADMIN_TOKEN_0123456789abcdef";
const SENTINEL_PASSWORD = "SENTINEL_PASSWORD_0123456789";

test("buildVercelCurlInvocation keeps cookie, token, and password out of argv", () => {
  const { args, input } = buildVercelCurlInvocation({
    deployment: "https://preview.example.vercel.app",
    urlPath: "/api/register/admin/session",
    method: "POST",
    cookie: SENTINEL_COOKIE,
    extraHeaders: { "x-tejas-qa-bump-fail": SENTINEL_TOKEN },
    body: { token: SENTINEL_TOKEN, password: SENTINEL_PASSWORD },
  });
  const argvText = args.join("\n");
  assert.ok(!argvText.includes(SENTINEL_COOKIE));
  assert.ok(!argvText.includes("SENTINEL_COOKIE_VALUE"));
  assert.ok(!argvText.includes(SENTINEL_TOKEN));
  assert.ok(!argvText.includes(SENTINEL_PASSWORD));
  assert.ok(!/cookie:/i.test(argvText));
  // Transport still carries them — via stdin curl config only.
  assert.ok(input.includes(SENTINEL_COOKIE));
  assert.ok(input.includes(SENTINEL_TOKEN));
  assert.ok(args.includes("--config"));
  assert.ok(args.includes("-"));
  assert.equal(assertNoSecretsInArgv(args, { cookie: SENTINEL_COOKIE, body: { token: SENTINEL_TOKEN } }), true);
});

test("Preview QA helpers do not construct cookie/body argv (static scan)", () => {
  const helpers = [
    "scripts/_preview_redis_followup_qa.mjs",
    "scripts/_preview_redis_s1_r3_qa.mjs",
    "scripts/_preview_redis_failclosed_qa.mjs",
    "scripts/_preview_rbac_hosted_qa.mjs",
    "scripts/_preview_rbac_hardening_qa.mjs",
    "scripts/_retry_reviewer_accounts_403.mjs",
  ];
  for (const file of helpers) {
    const source = readFileSync(file, "utf8");
    assert.ok(
      source.includes("buildVercelCurlInvocation"),
      `${file} must use the shared stdin transport`,
    );
    assert.ok(
      !/args\.push\("--header",\s*`cookie:/.test(source),
      `${file} must not push a cookie header into argv`,
    );
    assert.ok(
      !/"--data-binary",\s*JSON\.stringify/.test(source),
      `${file} must not put a JSON body into argv`,
    );
    assert.ok(
      !/args\.push\("--header",\s*`cookie:/.test(source),
      `${file} must not build cookie argv`,
    );
  }
});
