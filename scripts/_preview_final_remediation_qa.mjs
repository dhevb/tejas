/**
 * Final pre-merge hosted QA for the exact remediation commit.
 * Preview-only. Secrets/cookies stay in process memory + stdin curl config.
 * Output JSON contains only statuses, x-vercel-id values, role, counts, and
 * structural PII-scan results — never cookies, tokens, passwords, or bodies
 * that could carry identity/PII.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { buildVercelCurlInvocation } from "./_vercel-curl-transport.mjs";

const BASE = (process.env.TEJAS_PREVIEW_BASE || "").trim();
const EXPECT_COMMIT = (process.env.TEJAS_EXPECT_COMMIT || "").trim();
const DEPLOYMENT_ID = (process.env.TEJAS_DEPLOYMENT_ID || "").trim();
const OUT = path.join("docs", "_final-remediation-qa-result.json");

function loadEnvFile(file) {
  if (!existsSync(file)) return {};
  const env = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

function vcJs() {
  return path.join(process.env.APPDATA || "", "npm", "node_modules", "vercel", "dist", "vc.js");
}

function vercelCurl(method, urlPath, { body, cookie, extraHeaders = {} } = {}) {
  const { args, input } = buildVercelCurlInvocation({
    deployment: BASE,
    urlPath,
    method,
    body,
    cookie,
    extraHeaders,
  });
  const run = spawnSync(process.execPath, [vcJs(), ...args], {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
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
    xVercelId: (headerBlock.match(/x-vercel-id:\s*([^\r\n]+)/i) || [])[1] || null,
  };
}

function staffCookieFromSetCookie(setCookie) {
  for (const line of setCookie) {
    const m = line.match(/^(tejas_staff=[^;]+)/i);
    if (m) return m[1];
  }
  return null;
}

const FORBIDDEN_KEYS = new Set([
  "password_hash",
  "password_salt",
  "password",
  "mobile",
  "phone",
  "parentname",
  "parent_name",
  "pan",
  "dateofbirth",
  "dob",
  "address",
]);

function scanForbiddenKeys(value, pathPrefix = "", hits = []) {
  if (Array.isArray(value)) {
    value.forEach((item, i) => scanForbiddenKeys(item, `${pathPrefix}[${i}]`, hits));
    return hits;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      const normalized = key.toLowerCase().replace(/[^a-z_]/g, "");
      if (FORBIDDEN_KEYS.has(normalized) || FORBIDDEN_KEYS.has(key.toLowerCase())) {
        hits.push(`${pathPrefix}${key}`);
      }
      scanForbiddenKeys(child, `${pathPrefix}${key}.`, hits);
    }
  }
  return hits;
}

function main() {
  if (!BASE) throw new Error("TEJAS_PREVIEW_BASE is required.");
  const fileEnv = loadEnvFile(".env.preview");
  const pick = (name) => (process.env[name] || fileEnv[name] || "").trim();
  const adminToken = pick("TEJAS_ADMIN_TOKEN");
  const bumpFailToken = pick("TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN");
  const reviewerEmail = pick("TEJAS_LEARN_STAFF_REVIEWER_EMAIL");
  const reviewerPassword = pick("TEJAS_LEARN_STAFF_REVIEWER_PASSWORD");

  const report = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    expectedCommit: EXPECT_COMMIT || null,
    deploymentId: DEPLOYMENT_ID || null,
    tests: [],
    evidence: {},
  };
  const push = (name, pass, extra = {}) =>
    report.tests.push({ name, pass: Boolean(pass), ...extra });

  // --- Reviewer first (login bucket is per trusted IP; R3 burst runs last) ---
  let rCookie = null;
  if (!reviewerEmail || !reviewerPassword) {
    push("reviewer_login", false, { blocked: true, reason: "Reviewer credentials missing" });
  } else {
    const rLogin = vercelCurl("POST", "/api/learn/staff/session", {
      body: { email: reviewerEmail, password: reviewerPassword },
    });
    rCookie = staffCookieFromSetCookie(rLogin.setCookie || []);
    push("reviewer_login", rLogin.status === 200 && Boolean(rCookie), {
      status: rLogin.status,
      role: rLogin.json?.role ?? null,
      xVercelId: rLogin.xVercelId,
    });
    if (rCookie) {
      const overview = vercelCurl("GET", "/api/learn/staff/overview", { cookie: rCookie });
      const students = overview.json?.students;
      const audit = overview.json?.audit;
      const forbiddenHits = overview.json ? scanForbiddenKeys(overview.json) : ["no-json"];
      const auditKeys = Array.isArray(audit) && audit[0] ? Object.keys(audit[0]).sort() : [];
      push("reviewer_overview", overview.status === 200, {
        status: overview.status,
        role: overview.json?.role ?? null,
        xVercelId: overview.xVercelId,
      });
      push(
        "reviewer_no_student_pii",
        overview.status === 200 &&
          (!Array.isArray(students) || students.length === 0) &&
          forbiddenHits.length === 0 &&
          auditKeys.every((k) => ["action", "at", "id"].includes(k)),
        {
          studentCount: Array.isArray(students) ? students.length : null,
          forbiddenKeyHits: forbiddenHits,
          auditKeysSample: auditKeys,
          auditCount: Array.isArray(audit) ? audit.length : null,
        },
      );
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
        body: { email: "qa-nobody@example.com", password: "x", role: "reviewer" },
      });
      push("reviewer_mutations_denied", [pub, pay, corr, acct].every((r) => r.status === 403), {
        statuses: {
          publication: pub.status,
          payment: pay.status,
          correction: corr.status,
          accounts: acct.status,
        },
      });
      vercelCurl("POST", "/api/learn/staff/logout", { cookie: rCookie, body: {} });
    }
  }

  // --- Owner recovery + S1 (normal bump, then ledger via QA bump-fail) ---
  if (!adminToken || !bumpFailToken) {
    push("s1_ledger_logout", false, {
      blocked: true,
      reason: !adminToken ? "TEJAS_ADMIN_TOKEN missing" : "TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN missing",
    });
  } else {
    const login = vercelCurl("POST", "/api/register/admin/session", { body: { token: adminToken } });
    const cookie = staffCookieFromSetCookie(login.setCookie || []);
    push("owner_recovery_login", login.status === 200 && Boolean(cookie), {
      status: login.status,
      role: login.json?.role ?? null,
      xVercelId: login.xVercelId,
    });
    if (cookie) {
      const before = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      push("owner_overview_before_ledger", before.status === 200, { status: before.status });

      const logout = vercelCurl("POST", "/api/learn/staff/logout", {
        cookie,
        body: {},
        extraHeaders: { "x-tejas-qa-bump-fail": bumpFailToken },
      });
      push("s1_ledger_logout", logout.status === 200 && logout.json?.revokedVia === "ledger", {
        status: logout.status,
        revokedVia: logout.json?.revokedVia ?? null,
        xVercelId: logout.xVercelId,
      });

      const staleStatuses = [];
      const staleIds = [];
      for (let i = 0; i < 8 && new Set(staleIds).size < 2; i += 1) {
        const after = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
        staleStatuses.push(after.status);
        if (after.xVercelId) staleIds.push(after.xVercelId);
      }
      report.evidence.s1StaleSession = {
        statuses: staleStatuses,
        vercelIds: staleIds,
        distinctIds: new Set(staleIds).size,
      };
      push(
        "s1_old_session_401_two_instances",
        staleStatuses.every((s) => s === 401) && new Set(staleIds).size >= 2,
        report.evidence.s1StaleSession,
      );

      const relogin = vercelCurl("POST", "/api/register/admin/session", { body: { token: adminToken } });
      const newCookie = staffCookieFromSetCookie(relogin.setCookie || []);
      const reOverview = newCookie
        ? vercelCurl("GET", "/api/learn/staff/overview", { cookie: newCookie })
        : { status: 0 };
      push("owner_relogin_after_ledger", relogin.status === 200 && reOverview.status === 200, {
        statuses: { login: relogin.status, overview: reOverview.status },
      });
      if (newCookie) {
        vercelCurl("POST", "/api/learn/staff/logout", { cookie: newCookie, body: {} });
      }
    }
  }

  // --- R3 burst last (exhausts the shared login bucket for this trusted IP) ---
  const burst = [];
  for (let i = 0; i < 14; i += 1) {
    burst.push(
      vercelCurl("POST", "/api/learn/staff/session", {
        body: { email: `qa-final-burst-${i}@example.test`, password: "not-a-real-password" },
      }),
    );
  }
  const burstStatuses = burst.map((r) => r.status);
  const burstIds = burst.map((r) => r.xVercelId).filter(Boolean);
  const denyIds = burst.filter((r) => r.status === 429).map((r) => r.xVercelId).filter(Boolean);
  report.evidence.r3Burst = {
    statuses: burstStatuses,
    denyCount: burstStatuses.filter((s) => s === 429).length,
    status503Count: burstStatuses.filter((s) => s === 503).length,
    distinctVercelIds: new Set(burstIds).size,
    distinct429VercelIds: new Set(denyIds).size,
    vercelIdsSample: [...new Set(burstIds)].slice(0, 6),
  };
  push(
    "r3_shared_rate_limit_cross_instance",
    report.evidence.r3Burst.denyCount >= 1 &&
      report.evidence.r3Burst.status503Count === 0 &&
      report.evidence.r3Burst.distinctVercelIds >= 2,
    report.evidence.r3Burst,
  );

  report.summary = {
    total: report.tests.length,
    pass: report.tests.filter((t) => t.pass).length,
    fail: report.tests.filter((t) => !t.pass && !t.blocked).length,
    blocked: report.tests.filter((t) => t.blocked).length,
  };
  writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(JSON.stringify(report.summary));
}

main();
