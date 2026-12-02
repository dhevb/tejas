/**
 * Preview follow-up QA: S1 ledger fallback, Reviewer RBAC, Redis fail-closed probes.
 * Never prints secret values. Uses vercel curl against TEJAS_PREVIEW_BASE.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const BASE =
  process.env.TEJAS_PREVIEW_BASE ||
  "https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app";
const OUT = path.join("docs", "_redis-followup-qa-result.json");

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
    // Pass JSON body via stdin (@-) so secrets (e.g. recovery token) are never in argv.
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
  return { status, setCookie, json, bodyText: bodyText.slice(0, 240), instanceHints };
}

function staffCookieFromSetCookie(setCookie) {
  for (const line of setCookie) {
    const m = line.match(/^(tejas_staff=[^;]+)/i);
    if (m) return m[1];
  }
  return null;
}

function main() {
  const fileEnv = loadEnvFile(".env.preview");
  const adminToken = (process.env.TEJAS_ADMIN_TOKEN || fileEnv.TEJAS_ADMIN_TOKEN || "").trim();
  const bumpFailToken = (
    process.env.TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN ||
    fileEnv.TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN ||
    ""
  ).trim();
  const reviewerEmail = (
    process.env.TEJAS_LEARN_STAFF_REVIEWER_EMAIL ||
    fileEnv.TEJAS_LEARN_STAFF_REVIEWER_EMAIL ||
    ""
  ).trim();
  const reviewerPassword = (
    process.env.TEJAS_LEARN_STAFF_REVIEWER_PASSWORD ||
    fileEnv.TEJAS_LEARN_STAFF_REVIEWER_PASSWORD ||
    ""
  ).trim();

  const report = {
    generatedAt: new Date().toISOString(),
    base: BASE,
    tests: [],
    evidence: {},
  };

  // --- S1 ledger fallback via Preview QA bump-fail header ---
  if (!adminToken) {
    report.tests.push({ name: "s1_ledger_logout", pass: false, blocked: true, reason: "TEJAS_ADMIN_TOKEN missing" });
  } else if (!bumpFailToken) {
    report.tests.push({
      name: "s1_ledger_logout",
      pass: false,
      blocked: true,
      reason: "TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN missing",
    });
  } else {
    const login = vercelCurl("POST", "/api/register/admin/session", { body: { token: adminToken } });
    const cookie = staffCookieFromSetCookie(login.setCookie || []);
    report.tests.push({
      name: "s1_owner_login_before_ledger",
      pass: login.status === 200 && Boolean(cookie),
      status: login.status,
    });
    if (cookie) {
      const before = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      report.tests.push({
        name: "s1_overview_before_ledger_logout",
        pass: before.status === 200,
        status: before.status,
      });

      const logout = vercelCurl("POST", "/api/learn/staff/logout", {
        cookie,
        body: {},
        extraHeaders: { "x-tejas-qa-bump-fail": bumpFailToken },
      });
      report.tests.push({
        name: "s1_ledger_logout",
        pass: logout.status === 200 && logout.json?.ok === true && logout.json?.revokedVia === "ledger",
        status: logout.status,
        revokedVia: logout.json?.revokedVia ?? null,
        bodyText: logout.bodyText,
      });

      const after1 = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      const after2 = vercelCurl("GET", "/api/learn/staff/overview", { cookie });
      const ids = [after1.instanceHints?.xVercelId, after2.instanceHints?.xVercelId].filter(Boolean);
      report.evidence.s1PostLedgerRejection = {
        statuses: [after1.status, after2.status],
        vercelIds: ids,
        distinctIds: new Set(ids).size,
      };
      report.tests.push({
        name: "s1_old_session_401_two_instances",
        pass: after1.status === 401 && after2.status === 401 && new Set(ids).size >= 2,
        statuses: [after1.status, after2.status],
        vercelIds: ids,
        distinctIds: new Set(ids).size,
      });

      // Re-login Owner so Preview Owner path is healthy again (new bump version > ledger minInvalid).
      const relogin = vercelCurl("POST", "/api/register/admin/session", { body: { token: adminToken } });
      const newCookie = staffCookieFromSetCookie(relogin.setCookie || []);
      const reOverview = newCookie
        ? vercelCurl("GET", "/api/learn/staff/overview", { cookie: newCookie })
        : { status: 0 };
      report.tests.push({
        name: "s1_owner_relogin_after_ledger",
        pass: relogin.status === 200 && reOverview.status === 200,
        statuses: { login: relogin.status, overview: reOverview.status },
      });
      if (newCookie) {
        vercelCurl("POST", "/api/learn/staff/logout", { cookie: newCookie, body: {} });
      }
    }
  }

  // --- Reviewer hosted RBAC (fresh client IP) ---
  if (!reviewerEmail || !reviewerPassword) {
    report.tests.push({
      name: "reviewer_hosted",
      pass: false,
      blocked: true,
      reason: "Reviewer email/password missing in env",
    });
  } else {
    const rLogin = vercelCurl("POST", "/api/learn/staff/session", {
      body: { email: reviewerEmail, password: reviewerPassword },
      extraHeaders: { "x-forwarded-for": "203.0.113.220" },
    });
    const rCookie = staffCookieFromSetCookie(rLogin.setCookie || []);
    report.tests.push({
      name: "reviewer_login",
      pass: rLogin.status === 200 && Boolean(rCookie),
      status: rLogin.status,
      bodyText: rLogin.bodyText,
    });
    if (rCookie) {
      const overview = vercelCurl("GET", "/api/learn/staff/overview", { cookie: rCookie });
      report.tests.push({
        name: "reviewer_overview_readonly",
        pass: overview.status === 200,
        status: overview.status,
      });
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
      report.tests.push({
        name: "reviewer_mutations_denied",
        pass: pub.status === 403 && pay.status === 403 && corr.status === 403 && acct.status === 403,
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
