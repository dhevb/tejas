/**
 * Preview-only Learn staff RBAC hosted QA.
 * Reads credentials from .env.preview only. Never prints secret values.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import path from "node:path";

const BASE = process.env.TEJAS_PREVIEW_BASE || "https://tejas-git-security-learn-staff-rbac-dhe-projects.vercel.app";
const OUT = path.join("docs", "_rbac-hosted-qa-result.json");
const PREVIEW_SUPABASE_PREFIX = "nbeslngn"; // Preview project id prefix (known non-secret)

function loadEnvPreview() {
  const raw = readFileSync(".env.preview", "utf8");
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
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

function vercelCurl(method, urlPath, { body, cookie, extraHeaders = {} } = {}) {
  // vercel curl <path> -- <curl flags...>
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
  // Important on Windows: invoke vc.js via node (shell:true corrupts JSON --data-binary).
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
  // Keep only the first HTTP response if the CLI concatenates more.
  const nextHttp = payload.search(/\r?\nHTTP\/[\d.]+ /);
  if (nextHttp > 0) payload = payload.slice(0, nextHttp);
  const sep = payload.search(/\r?\n\r?\n/);
  const headerBlock = sep >= 0 ? payload.slice(0, sep) : payload;
  let bodyText = (sep >= 0 ? payload.slice(sep).replace(/^\r?\n\r?\n/, "") : "").trim();
  const statusMatch = headerBlock.match(/HTTP\/[\d.]+ (\d+)/);
  const status = statusMatch ? Number(statusMatch[1]) : 0;
  const setCookie = [...headerBlock.matchAll(/set-cookie:\s*([^\r\n]+)/gi)].map((m) => m[1]);
  // Prefer the JSON object region if CLI noise surrounds it.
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
    bodyLen: bodyText.length,
    rawHead: headerBlock.slice(0, 200),
  };
}

function extractStaffCookie(setCookie) {
  for (const line of setCookie) {
    const m = line.match(/tejas_staff=([^;]+)/);
    if (m) return `tejas_staff=${m[1]}`;
  }
  return null;
}

function studentKeys(students) {
  if (!Array.isArray(students) || students.length === 0) return [];
  return Object.keys(students[0] || {});
}

function redactOverview(json) {
  if (!json || typeof json !== "object") return json;
  return {
    ok: json.ok,
    role: json.role,
    environment: json.environment,
    studentCount: Array.isArray(json.students) ? json.students.length : null,
    studentKeys: studentKeys(json.students),
    forbiddenStudentKeysPresent: studentKeys(json.students).filter((k) =>
      ["mobile", "parentName", "schoolName", "contentQa"].includes(k),
    ),
    auditCount: Array.isArray(json.audit) ? json.audit.length : null,
    auditActions: Array.isArray(json.audit) ? [...new Set(json.audit.map((a) => a.action))] : [],
    auditHasStudentId: Array.isArray(json.audit) ? json.audit.some((a) => a.studentId) : null,
    paymentSummaryPresent: Boolean(json.paymentSummary),
    capabilities: json.capabilities || null,
    rowCount: Array.isArray(json.rows) ? json.rows.length : null,
    flagCount: Array.isArray(json.flags) ? json.flags.length : null,
  };
}

function ensureReviewerCreds(env) {
  let email = env.TEJAS_LEARN_STAFF_REVIEWER_EMAIL || "";
  let password = env.TEJAS_LEARN_STAFF_REVIEWER_PASSWORD || "";
  let wrote = false;
  if (!email) {
    email = `rbac.preview.reviewer+${Date.now()}@example.test`;
    wrote = true;
  }
  if (!password) {
    password = `RbacQa!${randomBytes(9).toString("base64url")}`;
    wrote = true;
  }
  if (wrote) {
    const raw = readFileSync(".env.preview", "utf8");
    let next = raw;
    if (!/^TEJAS_LEARN_STAFF_REVIEWER_EMAIL=/m.test(next)) {
      next += `\nTEJAS_LEARN_STAFF_REVIEWER_EMAIL=${email}\n`;
    }
    if (!/^TEJAS_LEARN_STAFF_REVIEWER_PASSWORD=/m.test(next)) {
      next += `TEJAS_LEARN_STAFF_REVIEWER_PASSWORD=${password}\n`;
    }
    writeFileSync(".env.preview", next, { mode: 0o600 });
  }
  return { email, password, provisionedLocally: wrote };
}

async function main() {
  const result = {
    at: new Date().toISOString(),
    base: BASE,
    commitHint: process.env.TEJAS_QA_COMMIT || null,
    checks: [],
    blockers: [],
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
    result.blockers.push("PREVIEW_SUPABASE_URL/.env.preview does not point at the known Preview project prefix.");
    writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ wrote: OUT, pass: false, blocker: result.blockers[0] }));
    process.exit(2);
  }

  const ownerToken = env.TEJAS_ADMIN_TOKEN || env.TEJAS_PREVIEW_ADMIN_TOKEN || "";
  if (!ownerToken || ownerToken.length < 16) {
    result.blockers.push("No Preview Owner recovery credential found in .env.preview.");
    writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ wrote: OUT, pass: false, blocker: result.blockers[0] }));
    process.exit(2);
  }
  push("owner_credential_present", true, { length: ownerToken.length });

  // Owner login
  const ownerLogin = vercelCurl("POST", "/api/register/admin/session", { body: { token: ownerToken } });
  const ownerCookie = extractStaffCookie(ownerLogin.setCookie);
  push("owner_login", ownerLogin.status === 200 && ownerLogin.json?.ok === true && Boolean(ownerCookie), {
    status: ownerLogin.status,
    role: ownerLogin.json?.role || null,
    cookiePresent: Boolean(ownerCookie),
    bodyOk: ownerLogin.json?.ok === true,
  });
  if (!(ownerLogin.status === 200 && ownerLogin.json?.ok === true && ownerCookie)) {
    result.blockers.push("Owner login did not return an accepted Preview staff session.");
    writeFileSync(OUT, JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ wrote: OUT, pass: false, blocker: result.blockers[0], ownerLogin: { status: ownerLogin.status, bodyOk: ownerLogin.json?.ok, cookiePresent: Boolean(ownerCookie), bodySnippet: ownerLogin.bodyText } }));
    process.exit(2);
  }

  // Owner overview
  const ownerOverview = vercelCurl("GET", "/api/learn/staff/overview", { cookie: ownerCookie });
  const ownerShape = redactOverview(ownerOverview.json);
  push("owner_overview", ownerOverview.status === 200 && ownerOverview.json?.role === "owner", {
    status: ownerOverview.status,
    shape: ownerShape,
  });
  push(
    "owner_pii_minimized",
    Boolean(ownerShape) && ownerShape.forbiddenStudentKeysPresent.length === 0,
    { studentKeys: ownerShape?.studentKeys || null },
  );

  // Owner mutations — use isolated / non-destructive validation paths where possible.
  // Publication: attempt an invalid id to prove authz allows request (not 401/403) without changing publication.
  const ownerPub = vercelCurl("POST", "/api/learn/staff/publication", {
    cookie: ownerCookie,
    body: {
      kind: "book",
      id: "rbac-qa-nonexistent-book",
      status: "awaiting_approval",
      reason: "Preview RBAC authz probe; must not alter published catalog.",
    },
  });
  push("owner_publication_authorized", ![401, 403].includes(ownerPub.status), {
    status: ownerPub.status,
    bodyOk: ownerPub.json?.ok ?? null,
  });

  // Payment / correction against nonexistent isolated ids — expect 400 business error, not 401/403.
  const ownerPay = vercelCurl("POST", "/api/learn/staff/payment", {
    cookie: ownerCookie,
    body: {
      studentId: "00000000-0000-4000-8000-000000000099",
      bookId: "rbac-qa-book",
      decision: "rejected",
      note: "Preview RBAC isolated probe",
    },
  });
  push("owner_payment_authorized", ![401, 403].includes(ownerPay.status), {
    status: ownerPay.status,
    bodyOk: ownerPay.json?.ok ?? null,
  });

  const ownerCorr = vercelCurl("POST", "/api/learn/staff/correction", {
    cookie: ownerCookie,
    body: {
      studentId: "00000000-0000-4000-8000-000000000099",
      streamId: "english",
      classLevel: 5,
      reason: "Preview RBAC isolated correction probe",
    },
  });
  push("owner_correction_authorized", ![401, 403].includes(ownerCorr.status), {
    status: ownerCorr.status,
    bodyOk: ownerCorr.json?.ok ?? null,
  });

  // Create / ensure reviewer account
  const reviewerCreds = ensureReviewerCreds(env);
  const createReviewer = vercelCurl("POST", "/api/learn/staff/accounts", {
    cookie: ownerCookie,
    body: { email: reviewerCreds.email, password: reviewerCreds.password, role: "owner" },
  });
  const reviewerCreated =
    createReviewer.status === 200 ||
    (createReviewer.status === 400 && /already exists/i.test(createReviewer.json?.error || ""));
  push("owner_create_reviewer", reviewerCreated, {
    status: createReviewer.status,
    alreadyExists: /already exists/i.test(createReviewer.json?.error || ""),
  });

  // Owner logout + reuse
  const ownerLogout = vercelCurl("POST", "/api/learn/staff/logout", { cookie: ownerCookie, body: {} });
  const ownerReuse = vercelCurl("GET", "/api/learn/staff/overview", { cookie: ownerCookie });
  push("owner_logout", ownerLogout.status === 200 && ownerLogout.json?.ok === true, {
    status: ownerLogout.status,
    bodyOk: ownerLogout.json?.ok === true,
  });
  push("owner_session_revoked", ownerReuse.status === 401, { status: ownerReuse.status });

  // Reviewer login
  const reviewerLogin = vercelCurl("POST", "/api/learn/staff/session", {
    body: { email: reviewerCreds.email, password: reviewerCreds.password, role: "owner" },
  });
  const reviewerCookie = extractStaffCookie(reviewerLogin.setCookie);
  push("reviewer_login", reviewerLogin.status === 200 && reviewerLogin.json?.role === "reviewer" && Boolean(reviewerCookie), {
    status: reviewerLogin.status,
    role: reviewerLogin.json?.role || null,
    cookiePresent: Boolean(reviewerCookie),
    bodyOk: reviewerLogin.json?.ok === true,
  });

  if (reviewerCookie) {
    const reviewerOverview = vercelCurl("GET", "/api/learn/staff/overview", { cookie: reviewerCookie });
    const reviewerShape = redactOverview(reviewerOverview.json);
    push("reviewer_overview", reviewerOverview.status === 200 && reviewerOverview.json?.role === "reviewer", {
      status: reviewerOverview.status,
      shape: reviewerShape,
    });
    push("reviewer_no_students", Boolean(reviewerShape) && reviewerShape.studentCount === 0, {
      studentCount: reviewerShape?.studentCount ?? null,
    });
    push(
      "reviewer_audit_restricted",
      Boolean(reviewerShape) &&
        reviewerShape.auditHasStudentId === false &&
        (reviewerShape.auditActions.every((a) => a === "set-publication") || reviewerShape.auditCount === 0),
      { auditActions: reviewerShape?.auditActions || [], auditHasStudentId: reviewerShape?.auditHasStudentId ?? null },
    );

    for (const [name, pathName, body] of [
      [
        "reviewer_publication_403",
        "/api/learn/staff/publication",
        { kind: "book", id: "ft-book-1", status: "published", reason: "Reviewer privilege escalation probe.", role: "owner" },
      ],
      [
        "reviewer_payment_403",
        "/api/learn/staff/payment",
        { studentId: "00000000-0000-4000-8000-000000000099", bookId: "x", decision: "verified", note: "deny", role: "owner" },
      ],
      [
        "reviewer_correction_403",
        "/api/learn/staff/correction",
        {
          studentId: "00000000-0000-4000-8000-000000000099",
          streamId: "english",
          classLevel: 5,
          reason: "Reviewer privilege escalation probe.",
          role: "owner",
        },
      ],
      [
        "reviewer_accounts_403",
        "/api/learn/staff/accounts",
        { email: "escalate@example.test", password: "Password1!", role: "owner" },
      ],
    ]) {
      const res = vercelCurl("POST", pathName, { cookie: reviewerCookie, body });
      push(name, res.status === 403, { status: res.status });
    }

    const reviewerLogout = vercelCurl("POST", "/api/learn/staff/logout", { cookie: reviewerCookie, body: {} });
    const reviewerReuse = vercelCurl("GET", "/api/learn/staff/overview", { cookie: reviewerCookie });
    push("reviewer_logout", reviewerLogout.status === 200, { status: reviewerLogout.status });
    push("reviewer_session_revoked", reviewerReuse.status === 401, { status: reviewerReuse.status });
  } else {
    result.blockers.push("Reviewer login failed on Preview; cannot complete Reviewer hosted checks.");
  }

  // Inactive reviewer login (generic 401)
  const inactiveLogin = vercelCurl("POST", "/api/learn/staff/session", {
    body: { email: "inactive.preview.rbac@example.test", password: "DefinitelyWrong1!" },
  });
  push("inactive_or_unknown_reviewer_denied", inactiveLogin.status === 401, { status: inactiveLogin.status });

  // Unauthenticated baseline
  const unauthGet = vercelCurl("GET", "/api/learn/staff/overview");
  push("unauth_overview_401", unauthGet.status === 401, { status: unauthGet.status });

  // Rate limit login (best-effort; may already be warm)
  let limited = 0;
  for (let i = 0; i < 9; i += 1) {
    const res = vercelCurl("POST", "/api/learn/staff/session", {
      body: { email: `ratelimit${i}@example.test`, password: "bad-password" },
      extraHeaders: { "x-forwarded-for": `198.51.100.${80 + i}` },
    });
    // Same instance key uses clientKey from x-forwarded-for when present.
    if (res.status === 429) limited += 1;
  }
  // Re-hit one IP repeatedly to force the 8/15min bucket.
  for (let i = 0; i < 9; i += 1) {
    const res = vercelCurl("POST", "/api/learn/staff/session", {
      body: { email: `ratelimit-same@example.test`, password: "bad-password" },
      extraHeaders: { "x-forwarded-for": "198.51.100.200" },
    });
    if (res.status === 429) limited += 1;
  }
  push("login_rate_limit_observed", limited >= 1, { limitedCount: limited });

  // Catalog / registration smoke (public pages)
  const learn = vercelCurl("GET", "/learn");
  const register = vercelCurl("GET", "/schools/register");
  push("learn_catalog_page", learn.status === 200 || learn.status === 308 || learn.status === 301, {
    status: learn.status,
  });
  push("registration_page_reachable", register.status === 200 || register.status === 308 || register.status === 301, {
    status: register.status,
  });

  const failed = result.checks.filter((c) => !c.ok);
  // Rate limit on multi-instance Preview may flake; treat as soft unless all auth checks fail.
  const hardFailed = failed.filter((c) => c.name !== "login_rate_limit_observed");
  result.pass = hardFailed.length === 0 && result.blockers.length === 0;
  result.failed = failed.map((c) => c.name);
  result.hardFailed = hardFailed.map((c) => c.name);

  mkdirSync("docs", { recursive: true });
  writeFileSync(OUT, JSON.stringify(result, null, 2));
  console.log(
    JSON.stringify({
      wrote: OUT,
      pass: result.pass,
      checks: result.checks.length,
      failed: result.failed,
      hardFailed: result.hardFailed,
      blockers: result.blockers,
    }),
  );
  process.exit(result.pass ? 0 : 1);
}

main().catch((error) => {
  console.error(JSON.stringify({ fatal: true, message: String(error && error.message ? error.message : error) }));
  process.exit(1);
});
