/**
 * Preview-only Learn staff RBAC hardening hosted QA (post fail-closed remediation).
 * Reads credentials from .env.preview only. Never prints secret values.
 *
 * Expected on Vercel Preview after hardening:
 * - Owner recovery login (register/admin/session) still works.
 * - Learn staff mutations + Reviewer login return 503 (no durable rate-limit store).
 * - Owner GETs still authorize with fail-closed session version.
 * - Reviewer audit shape verified in unit tests when login is unavailable here.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const BASE =
  process.env.TEJAS_PREVIEW_BASE ||
  "https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app";
const OUT = path.join("docs", "_rbac-hardening-hosted-qa-result.json");
const PREVIEW_SUPABASE_PREFIX = "nbeslngn";

function loadEnvPreview() {
  const raw = readFileSync(".env.preview", "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

function vercelCurl(method, urlPath, { body, cookie, extraHeaders = {} } = {}) {
  const args = [
    "curl",
    urlPath,
    "--deployment",
    BASE,
    "--",
    "--silent",
    "--show-error",
    "--include",
    "--max-redirs",
    "0",
    "--request",
    method,
    "--header",
    `origin: ${BASE}`,
  ];
  for (const [k, v] of Object.entries(extraHeaders)) {
    args.push("--header", `${k}: ${v}`);
  }
  if (cookie) args.push("--header", `cookie: ${cookie}`);
  let input;
  if (body !== undefined) {
    // Stdin body avoids putting TEJAS_ADMIN_TOKEN (or other secrets) into argv.
    args.push("--header", "content-type: application/json", "--data-binary", "@-");
    input = JSON.stringify(body);
  }
  const vcJs = path.join(
    process.env.APPDATA || "",
    "npm",
    "node_modules",
    "vercel",
    "dist",
    "vc.js",
  );
  const run = spawnSync(process.execPath, [vcJs, ...args], {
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
    bodyText: bodyText.slice(0, 400),
    errorHint: typeof json?.error === "string" ? json.error.slice(0, 120) : null,
  };
}

function extractStaffCookie(setCookie) {
  for (const line of setCookie) {
    const m = line.match(/tejas_staff=([^;]+)/);
    if (m) return `tejas_staff=${m[1]}`;
  }
  return null;
}

function redactOverview(json) {
  if (!json || typeof json !== "object") return json;
  const auditSample = Array.isArray(json.audit) && json.audit[0] ? Object.keys(json.audit[0]).sort() : [];
  return {
    ok: json.ok,
    role: json.role,
    environment: json.environment,
    studentCount: Array.isArray(json.students) ? json.students.length : null,
    auditCount: Array.isArray(json.audit) ? json.audit.length : null,
    auditActions: Array.isArray(json.audit) ? [...new Set(json.audit.map((a) => a.action))] : [],
    auditKeysSample: auditSample,
    auditHasReason: Array.isArray(json.audit) ? json.audit.some((a) => Object.prototype.hasOwnProperty.call(a, "reason")) : null,
    auditHasStudentId: Array.isArray(json.audit) ? json.audit.some((a) => Object.prototype.hasOwnProperty.call(a, "studentId") && a.studentId) : null,
    rowCount: Array.isArray(json.rows) ? json.rows.length : null,
    flagCount: Array.isArray(json.flags) ? json.flags.length : null,
    capabilities: json.capabilities || null,
  };
}

async function main() {
  const result = {
    at: new Date().toISOString(),
    base: BASE,
    commitHint: process.env.TEJAS_QA_COMMIT || null,
    checks: [],
    blockers: [],
    notes: [],
    pass: false,
  };
  const push = (name, ok, detail = {}) => {
    result.checks.push({ name, ok, ...detail });
  };

  const env = loadEnvPreview();
  const supabaseUrl = env.PREVIEW_SUPABASE_URL || env.SUPABASE_URL || "";
  let supabaseHost = "";
  try {
    supabaseHost = new URL(supabaseUrl).hostname;
  } catch {
    supabaseHost = "";
  }
  const previewDb = supabaseHost.startsWith(PREVIEW_SUPABASE_PREFIX);
  push("preview_supabase_project", previewDb, { hostPrefix: supabaseHost.slice(0, 8) || null });
  if (!previewDb) {
    result.blockers.push("Preview Supabase project prefix mismatch.");
    writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ wrote: OUT, pass: false, blockers: result.blockers }));
    process.exit(2);
  }

  const ownerToken = env.TEJAS_ADMIN_TOKEN || env.TEJAS_PREVIEW_ADMIN_TOKEN || "";
  if (!ownerToken || ownerToken.length < 16) {
    result.blockers.push("No Preview Owner recovery credential in .env.preview.");
    writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ wrote: OUT, pass: false, blockers: result.blockers }));
    process.exit(2);
  }

  // Owner recovery login (registration path — must remain functional).
  const ownerLogin = vercelCurl("POST", "/api/register/admin/session", { body: { token: ownerToken } });
  const ownerCookie = extractStaffCookie(ownerLogin.setCookie);
  push("owner_recovery_login", ownerLogin.status === 200 && ownerLogin.json?.ok === true && Boolean(ownerCookie), {
    status: ownerLogin.status,
    role: ownerLogin.json?.role || null,
    cookiePresent: Boolean(ownerCookie),
  });
  if (!(ownerLogin.status === 200 && ownerCookie)) {
    result.blockers.push("Owner recovery login failed on Preview.");
    writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ wrote: OUT, pass: false, blockers: result.blockers, ownerLogin: { status: ownerLogin.status, snippet: ownerLogin.bodyText } }));
    process.exit(2);
  }

  const ownerOverview = vercelCurl("GET", "/api/learn/staff/overview", { cookie: ownerCookie });
  const ownerShape = redactOverview(ownerOverview.json);
  push("owner_overview", ownerOverview.status === 200 && ownerOverview.json?.role === "owner", {
    status: ownerOverview.status,
    shape: ownerShape,
  });

  // Mutations must fail closed with 503 when durable rate-limit store is absent on Vercel.
  for (const [name, pathName, body] of [
    [
      "owner_publication_rate_limit_fail_closed",
      "/api/learn/staff/publication",
      {
        kind: "book",
        id: "rbac-qa-nonexistent-book",
        status: "awaiting_approval",
        reason: "Hardening probe; must not mutate catalog.",
      },
    ],
    [
      "owner_payment_rate_limit_fail_closed",
      "/api/learn/staff/payment",
      {
        studentId: "00000000-0000-4000-8000-000000000099",
        bookId: "rbac-qa-book",
        decision: "rejected",
        note: "Hardening probe",
      },
    ],
    [
      "owner_correction_rate_limit_fail_closed",
      "/api/learn/staff/correction",
      {
        studentId: "00000000-0000-4000-8000-000000000099",
        streamId: "english",
        classLevel: 5,
        reason: "Hardening probe",
      },
    ],
    [
      "owner_accounts_rate_limit_fail_closed",
      "/api/learn/staff/accounts",
      { email: "rbac.hardening.probe@example.test", password: "ProbePass1!", role: "owner" },
    ],
  ]) {
    const res = vercelCurl("POST", pathName, { cookie: ownerCookie, body });
    push(name, res.status === 503, {
      status: res.status,
      errorHint: res.errorHint,
    });
  }

  // Owner logout + reuse (session bump available → expect success + 401).
  const ownerLogout = vercelCurl("POST", "/api/learn/staff/logout", { cookie: ownerCookie, body: {} });
  const ownerReuse = vercelCurl("GET", "/api/learn/staff/overview", { cookie: ownerCookie });
  push("owner_logout", ownerLogout.status === 200 && ownerLogout.json?.ok === true, {
    status: ownerLogout.status,
    bodyOk: ownerLogout.json?.ok === true,
  });
  push("owner_session_revoked", ownerReuse.status === 401, { status: ownerReuse.status });

  // Reviewer login must fail closed (503) — no silent memory rate limit on Vercel.
  const reviewerEmail = env.TEJAS_LEARN_STAFF_REVIEWER_EMAIL || "rbac.preview.reviewer@example.test";
  const reviewerPassword = env.TEJAS_LEARN_STAFF_REVIEWER_PASSWORD || "unused-when-503";
  const reviewerLogin = vercelCurl("POST", "/api/learn/staff/session", {
    body: { email: reviewerEmail, password: reviewerPassword, role: "owner" },
  });
  push("reviewer_login_rate_limit_fail_closed", reviewerLogin.status === 503, {
    status: reviewerLogin.status,
    errorHint: reviewerLogin.errorHint,
  });
  result.notes.push(
    "Reviewer hosted DTO/403 checks deferred: Reviewer login intentionally returns 503 on Vercel until a durable rate-limit store is approved. Covered by unit tests.",
  );

  // Bad login attempts should also 503 (fail closed), not silently bucket in memory.
  const badLogin = vercelCurl("POST", "/api/learn/staff/session", {
    body: { email: "unknown@example.test", password: "bad" },
    extraHeaders: { "x-forwarded-for": "198.51.100.77" },
  });
  push("reviewer_login_fail_closed_unauth", badLogin.status === 503, {
    status: badLogin.status,
    errorHint: badLogin.errorHint,
  });

  const unauthGet = vercelCurl("GET", "/api/learn/staff/overview");
  push("unauth_overview_401", unauthGet.status === 401, { status: unauthGet.status });

  const learn = vercelCurl("GET", "/learn");
  const register = vercelCurl("GET", "/schools/register");
  push("learn_catalog_page", [200, 301, 308].includes(learn.status), { status: learn.status });
  push("registration_page_reachable", [200, 301, 308].includes(register.status), {
    status: register.status,
  });

  const failed = result.checks.filter((c) => !c.ok);
  result.pass = failed.length === 0 && result.blockers.length === 0;
  result.failed = failed.map((c) => c.name);
  // Feature release remains blocked: mutations/reviewer login disabled on Vercel by design.
  result.releaseReady = false;
  result.releaseBlockers = [
    "No approved shared durable rate-limit store; Learn mutations and Reviewer login fail closed (503) on Vercel.",
    "Failed logout revocation cannot guarantee old sessions stay invalid after DB recovery without a durable revocation store.",
  ];

  mkdirSync("docs", { recursive: true });
  writeFileSync(OUT, JSON.stringify(result, null, 2));
  console.log(
    JSON.stringify({
      wrote: OUT,
      pass: result.pass,
      checks: result.checks.length,
      failed: result.failed,
      blockers: result.blockers,
      releaseReady: result.releaseReady,
    }),
  );
  process.exit(result.pass ? 0 : 1);
}

main().catch((error) => {
  console.error(
    JSON.stringify({
      fatal: true,
      message: String(error && error.message ? error.message : error),
    }),
  );
  process.exit(1);
});
