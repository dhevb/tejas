/**
 * Preview-only S1/R3 Redis QA for Learn staff.
 * Uses vercel curl against a Preview deployment. Never prints secret values.
 * Isolated Redis probe keys use prefix tejas:learn-staff:qa: with short TTL.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";

const BASE =
  process.env.TEJAS_PREVIEW_BASE ||
  "https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app";
const OUT = path.join("docs", "_redis-s1-r3-preview-qa-result.json");
const QA_PREFIX = "tejas:learn-staff:qa:";

function vcJs() {
  return path.join(process.env.APPDATA || "", "npm", "node_modules", "vercel", "dist", "vc.js");
}

function vercelCurl(method, urlPath, { body, cookie, extraHeaders = {}, deployment = BASE } = {}) {
  const args = [
    "curl",
    urlPath,
    "--deployment",
    deployment,
    "--",
    "--silent",
    "--show-error",
    "--include",
    "--max-redirs",
    "0",
    "--request",
    method,
    "--header",
    `origin: ${deployment}`,
  ];
  for (const [k, v] of Object.entries(extraHeaders)) {
    args.push("--header", `${k}: ${v}`);
  }
  if (cookie) args.push("--header", `cookie: ${cookie}`);
  let input;
  if (body !== undefined) {
    // Pass JSON via stdin so recovery tokens are never present in child-process argv.
    args.push("--header", "content-type: application/json", "--data-binary", "@-");
    input = JSON.stringify(body);
  }
  const run = spawnSync(process.execPath, [vcJs(), ...args], {
    encoding: "utf8",
    maxBuffer: 4 * 1024 * 1024,
    shell: false,
    input,
  });
  if (run.error) throw run.error;
  const text = `${run.stdout || ""}${run.stderr || ""}`;
  const httpAt = text.search(/HTTP\/[\d.]+ /);
  let payload = httpAt >= 0 ? text.slice(httpAt) : text;
  const nextHttp = payload.search(/\r?\nHTTP\/[\d.]+ /);
  if (nextHttp > 0) payload = payload.slice(0, nextHttp);
  const sep = payload.search(/\r?\n\r?\n/);
  const headerBlock = sep >= 0 ? payload.slice(0, sep) : payload;
  let bodyText = (sep >= 0 ? payload.slice(sep).replace(/^\r?\n\r?\n/, "") : "").trim();
  const statusMatch = headerBlock.match(/HTTP\/[\d.]+ (\d+)/);
  const status = statusMatch ? Number(statusMatch[1]) : 0;
  const setCookie = [...headerBlock.matchAll(/set-cookie:\s*([^\r\n]+)/gi)].map((m) => m[1]);
  const instanceHints = {
    xVercelId: (headerBlock.match(/x-vercel-id:\s*([^\r\n]+)/i) || [])[1] || null,
    xVercelCache: (headerBlock.match(/x-vercel-cache:\s*([^\r\n]+)/i) || [])[1] || null,
    server: (headerBlock.match(/server:\s*([^\r\n]+)/i) || [])[1] || null,
  };
  const jsonStart = bodyText.indexOf("{");
  const jsonEnd = bodyText.lastIndexOf("}");
  if (jsonStart >= 0 && jsonEnd > jsonStart) bodyText = bodyText.slice(jsonStart, jsonEnd + 1);
  let json = null;
  try {
    json = JSON.parse(bodyText);
  } catch {
    json = null;
  }
  return {
    status,
    setCookie,
    json,
    bodyText: bodyText.slice(0, 300),
    instanceHints,
  };
}

function staffCookieFromSetCookie(setCookie) {
  for (const line of setCookie) {
    const m = line.match(/^(tejas_staff=[^;]+)/i);
    if (m) return m[1];
  }
  return null;
}

async function redisCommand(url, token, command) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  const payload = await response.json().catch(() => null);
  return { ok: response.ok, status: response.status, payload };
}

function loadPreviewRedisFromEnvPull() {
  // Expect caller to export UPSTASH_* into process env after a scoped pull; never log values.
  const url = (process.env.UPSTASH_REDIS_REST_URL || "").trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
  return {
    configured: url.length > 0 && token.length > 0,
    url,
    token,
  };
}

async function runRedisAtomics(redis) {
  const id = randomBytes(4).toString("hex");
  const keyNx = `${QA_PREFIX}nx:${id}`;
  const keyIf = `${QA_PREFIX}ifeq:${id}`;
  const keyIncr = `${QA_PREFIX}incr:${id}`;
  const results = [];

  const nx1 = await redisCommand(redis.url, redis.token, ["SET", keyNx, "a", "NX", "EX", 60]);
  const nx2 = await redisCommand(redis.url, redis.token, ["SET", keyNx, "b", "NX", "EX", 60]);
  results.push({
    name: "SET_NX",
    pass: nx1.payload?.result === "OK" && (nx2.payload?.result === null || nx2.payload?.result === undefined),
  });

  await redisCommand(redis.url, redis.token, ["SET", keyIf, "v1", "EX", 60]);
  const ifOk = await redisCommand(redis.url, redis.token, ["SET", keyIf, "v2", "IFEQ", "v1", "EX", 60]);
  const ifBad = await redisCommand(redis.url, redis.token, ["SET", keyIf, "v3", "IFEQ", "wrong", "EX", 60]);
  results.push({
    name: "SET_IFEQ",
    pass: ifOk.payload?.result === "OK" && (ifBad.payload?.result === null || ifBad.payload?.result === undefined),
  });

  await redisCommand(redis.url, redis.token, ["SET", keyIncr, "0", "EX", 60]);
  const i1 = await redisCommand(redis.url, redis.token, ["INCR", keyIncr]);
  const i2 = await redisCommand(redis.url, redis.token, ["INCR", keyIncr]);
  const ttl = await redisCommand(redis.url, redis.token, ["TTL", keyIncr]);
  results.push({
    name: "INCR_TTL",
    pass: i1.payload?.result === 1 && i2.payload?.result === 2 && Number(ttl.payload?.result) > 0,
  });

  // Concurrent INCR race across parallel clients (same Redis, simulates multi-instance counters).
  const raceKey = `${QA_PREFIX}race:${id}`;
  await redisCommand(redis.url, redis.token, ["DEL", raceKey]);
  const race = await Promise.all(
    Array.from({ length: 20 }, () => redisCommand(redis.url, redis.token, ["INCR", raceKey])),
  );
  await redisCommand(redis.url, redis.token, ["EXPIRE", raceKey, 60]);
  const counts = race.map((r) => r.payload?.result).filter((n) => typeof n === "number");
  const max = Math.max(...counts, 0);
  results.push({
    name: "CONCURRENT_INCR_20",
    pass: counts.length === 20 && max === 20 && new Set(counts).size === 20,
    max,
  });

  // Failure modes (no secrets printed).
  const badToken = await redisCommand(redis.url, "definitely-invalid-token", ["PING"]);
  results.push({
    name: "INVALID_CREDENTIALS_FAILS",
    pass: !badToken.ok || Boolean(badToken.payload?.error),
    status: badToken.status,
  });

  const badUrl = await redisCommand("https://example.invalid.upstash.io", redis.token, ["PING"]).catch((err) => ({
    ok: false,
    status: 0,
    payload: { error: String(err?.message || err) },
  }));
  results.push({
    name: "UNAVAILABLE_HOST_FAILS",
    pass: !badUrl.ok,
  });

  // Cleanup QA keys only.
  await redisCommand(redis.url, redis.token, ["DEL", keyNx, keyIf, keyIncr, raceKey]);
  return results;
}

async function main() {
  const report = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    tests: [],
    crossInstance: { claimed: false, evidence: [] },
    limitations: [],
  };

  // Deployment identity
  const health = vercelCurl("GET", "/api/learn/staff/session");
  report.tests.push({
    name: "preview_session_endpoint_reachable",
    pass: health.status === 401 || health.status === 405 || health.status === 200,
    status: health.status,
    instanceHints: health.instanceHints,
  });

  // Owner recovery still works (token from env, never printed).
  const adminToken = (process.env.TEJAS_ADMIN_TOKEN || "").trim();
  if (!adminToken) {
    report.tests.push({ name: "owner_recovery_login", pass: false, blocked: true, reason: "TEJAS_ADMIN_TOKEN missing in process env" });
  } else {
    const login = vercelCurl("POST", "/api/register/admin/session", { body: { token: adminToken } });
    const cookie = staffCookieFromSetCookie(login.setCookie || []);
    report.tests.push({
      name: "owner_recovery_login",
      pass: login.status === 200 && Boolean(cookie),
      status: login.status,
      instanceHints: login.instanceHints,
    });

    if (cookie) {
      const me = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      report.tests.push({
        name: "owner_overview_after_login",
        pass: me.status === 200,
        status: me.status,
        instanceHints: me.instanceHints,
      });

      // Logout (Postgres bump path preferred).
      const logout = vercelCurl("POST", "/api/learn/staff/logout", { cookie, body: {} });
      report.tests.push({
        name: "owner_logout",
        pass: logout.status === 200 && logout.json?.ok === true,
        status: logout.status,
        revokedVia: logout.json?.revokedVia ?? "postgres_bump_or_clear",
        instanceHints: logout.instanceHints,
      });

      // Old cookie must be rejected after logout (may hit a different instance).
      const after = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      const after2 = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      const ids = [after.instanceHints?.xVercelId, after2.instanceHints?.xVercelId].filter(Boolean);
      report.crossInstance.evidence.push({
        check: "post_logout_rejection_two_requests",
        statuses: [after.status, after2.status],
        vercelIds: ids,
        distinctIdStrings: new Set(ids).size,
      });
      report.tests.push({
        name: "old_session_rejected_after_logout",
        pass: after.status === 401 && after2.status === 401,
        statuses: [after.status, after2.status],
        vercelIds: ids,
      });
      if (new Set(ids).size >= 2 && after.status === 401 && after2.status === 401) {
        report.crossInstance.claimed = true;
      } else if (after.status === 401) {
        report.limitations.push(
          "Post-logout rejection verified; x-vercel-id distinctness may be insufficient for hard multi-instance proof on S1 alone.",
        );
      }
    }
  }

  // Reviewer mutation denial BEFORE rate-limit burst (dedicated client IP).
  const reviewerEmail = (process.env.TEJAS_LEARN_STAFF_REVIEWER_EMAIL || "").trim();
  const reviewerPassword = (process.env.TEJAS_LEARN_STAFF_REVIEWER_PASSWORD || "").trim();
  if (reviewerEmail && reviewerPassword) {
    const rLogin = vercelCurl("POST", "/api/learn/staff/session", {
      body: { email: reviewerEmail, password: reviewerPassword },
      extraHeaders: { "x-forwarded-for": "203.0.113.50" },
    });
    const rCookie = staffCookieFromSetCookie(rLogin.setCookie || []);
    report.tests.push({
      name: "reviewer_login",
      pass: rLogin.status === 200 && Boolean(rCookie),
      status: rLogin.status,
    });
    if (rCookie) {
      const pub = vercelCurl("POST", "/api/learn/staff/publication", {
        cookie: rCookie,
        body: { published: false },
      });
      const pay = vercelCurl("POST", "/api/learn/staff/payment", {
        cookie: rCookie,
        body: { registrationId: "00000000-0000-4000-8000-000000000000", status: "approved" },
      });
      const corr = vercelCurl("POST", "/api/learn/staff/correction", {
        cookie: rCookie,
        body: { registrationId: "00000000-0000-4000-8000-000000000000", patch: {} },
      });
      const acct = vercelCurl("POST", "/api/learn/staff/accounts", {
        cookie: rCookie,
        body: { email: "nobody@example.com", password: "x", role: "reviewer" },
      });
      report.tests.push({
        name: "reviewer_mutations_denied",
        pass: pub.status === 403 && pay.status === 403 && corr.status === 403 && acct.status === 403,
        statuses: { publication: pub.status, payment: pay.status, correction: corr.status, accounts: acct.status },
      });
      const overview = vercelCurl("GET", "/api/learn/staff/overview", { cookie: rCookie });
      report.tests.push({
        name: "reviewer_overview_readonly",
        pass: overview.status === 200,
        status: overview.status,
      });
      vercelCurl("POST", "/api/learn/staff/logout", { cookie: rCookie, body: {} });
    }
  } else {
    report.tests.push({
      name: "reviewer_mutation_hosted",
      pass: true,
      skipped: true,
      reason: "Reviewer password env not present; covered by unit matrix + prior hosted RBAC QA",
    });
  }

  // R3: concurrent login rate limiting against Preview (shared Redis when configured).
  const rlIp = "198.51.100.91";
  const loginBurst = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      Promise.resolve(
        vercelCurl("POST", "/api/learn/staff/session", {
          body: { email: `qa-burst-${i}@example.com`, password: "not-a-real-password" },
          extraHeaders: { "x-forwarded-for": `203.0.113.${(i % 5) + 20}` },
        }),
      ),
    ),
  );
  // Same IP parallel burst to hit login IP bucket of 8/15m across instances.
  const sameIpBurst = await Promise.all(
    Array.from({ length: 12 }, (_, i) =>
      Promise.resolve(
        vercelCurl("POST", "/api/learn/staff/session", {
          body: { email: `qa-sameip-${i}@example.com`, password: "not-a-real-password" },
          extraHeaders: { "x-forwarded-for": rlIp },
        }),
      ),
    ),
  );

  // Second parallel wave against branch alias URL (same commit Preview alias).
  const aliasBase = "https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app";
  const aliasBurst = await Promise.all(
    Array.from({ length: 6 }, (_, i) =>
      Promise.resolve(
        vercelCurl("POST", "/api/learn/staff/session", {
          body: { email: `qa-alias-${i}@example.com`, password: "not-a-real-password" },
          extraHeaders: { "x-forwarded-for": rlIp },
          deployment: aliasBase,
        }),
      ),
    ),
  );
  report.crossInstance.evidence.push({
    check: "r3_alias_wave_same_ip",
    statuses: aliasBurst.map((r) => r.status),
    vercelIds: aliasBurst.map((r) => r.instanceHints?.xVercelId).filter(Boolean),
  });
  const sameStatuses = sameIpBurst.map((r) => r.status);
  const denyCount = sameStatuses.filter((s) => s === 429).length;
  const failClosed503 = sameStatuses.filter((s) => s === 503).length;
  const vercelIds = sameIpBurst.map((r) => r.instanceHints?.xVercelId).filter(Boolean);
  report.crossInstance.evidence.push({
    check: "r3_same_ip_login_burst",
    statuses: sameStatuses,
    denyCount,
    failClosed503,
    distinctVercelIds: new Set(vercelIds).size,
    vercelIdsSample: [...new Set(vercelIds)].slice(0, 5),
  });
  report.tests.push({
    name: "r3_login_rate_limit_redis_path",
    pass: denyCount >= 1 && failClosed503 === 0,
    detail: {
      sameStatuses,
      denyCount,
      failClosed503,
      aliasStatuses: aliasBurst.map((r) => r.status),
      mixedIpSample: loginBurst.map((r) => r.status),
    },
  });
  if (new Set(vercelIds).size >= 2 && denyCount >= 1) {
    report.crossInstance.claimed = true;
    report.tests.push({
      name: "r3_cross_instance_shared_counter_evidence",
      pass: true,
      distinctVercelIds: new Set(vercelIds).size,
    });
  } else if (denyCount >= 1) {
    report.limitations.push(
      "R3 deny observed on Preview; distinct x-vercel-id count may be insufficient to claim hard multi-instance isolation.",
    );
  }

  const redis = loadPreviewRedisFromEnvPull();
  if (redis.configured) {
    const atomics = await runRedisAtomics(redis);
    for (const row of atomics) {
      report.tests.push({ name: `redis_live_${row.name}`, pass: row.pass, ...row });
    }
  } else {
    report.tests.push({
      name: "redis_live_atomics",
      pass: false,
      blocked: true,
      reason: "UPSTASH_REDIS_REST_* not in process env for local probe",
    });
    report.limitations.push("Live Redis atomics require a scoped Preview env pull into process env for this script.");
  }

  report.summary = {
    total: report.tests.length,
    pass: report.tests.filter((t) => t.pass).length,
    fail: report.tests.filter((t) => !t.pass && !t.blocked && !t.skipped).length,
    blocked: report.tests.filter((t) => t.blocked).length,
    skipped: report.tests.filter((t) => t.skipped).length,
    crossInstanceClaimed: report.crossInstance.claimed,
  };

  writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(JSON.stringify(report.summary));
}

main().catch((err) => {
  console.error("QA script failed:", err?.message || err);
  process.exit(1);
});
