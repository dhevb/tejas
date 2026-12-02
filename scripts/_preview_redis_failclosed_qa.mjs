/**
 * Preview-only Redis outage/invalid-cred fail-closed probe.
 * Does not touch Owner recovery / Owner mutations. Isolated Reviewer + bogus login only.
 */
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const BASE =
  process.env.TEJAS_PREVIEW_BASE ||
  "https://tejas-8bie49hi8-dhe-projects.vercel.app";
const OUT = path.join("docs", "_redis-failclosed-qa-result.json");

function loadEnvFile(file) {
  if (!existsSync(file)) return {};
  const env = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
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

function vcJs() {
  return path.join(process.env.APPDATA || "", "npm", "node_modules", "vercel", "dist", "vc.js");
}

function vercelCurl(method, urlPath, { body, extraHeaders = {} } = {}) {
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
  let input;
  if (body !== undefined) {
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
    json,
    bodyText: bodyText.slice(0, 240),
    xVercelId: (headerBlock.match(/x-vercel-id:\s*([^\r\n]+)/i) || [])[1] || null,
  };
}

function main() {
  const fileEnv = loadEnvFile(".env.preview");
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
    mode: "one-off Preview deploy with invalid UPSTASH_REDIS_REST_* via vercel -e (project Preview secrets untouched)",
    tests: [],
  };

  const reviewerLogin = vercelCurl("POST", "/api/learn/staff/session", {
    body: { email: reviewerEmail || "missing@example.test", password: reviewerPassword || "x" },
    extraHeaders: { "x-forwarded-for": "203.0.113.230" },
  });
  report.tests.push({
    name: "reviewer_login_fail_closed",
    pass: reviewerLogin.status === 503,
    status: reviewerLogin.status,
    bodyText: reviewerLogin.bodyText,
    xVercelId: reviewerLogin.xVercelId,
    expect: "503 (rate-limit/redis fail-closed; no in-memory allow)",
  });

  const badLogin = vercelCurl("POST", "/api/learn/staff/session", {
    body: { email: "qa-failclosed-nobody@example.test", password: "not-a-real-password" },
    extraHeaders: { "x-forwarded-for": "203.0.113.231" },
  });
  report.tests.push({
    name: "bogus_login_fail_closed",
    pass: badLogin.status === 503,
    status: badLogin.status,
    bodyText: badLogin.bodyText,
    xVercelId: badLogin.xVercelId,
    expect: "503 before auth success path; no memory RL bypass",
  });

  // Unauthenticated mutation must not succeed; on Redis-down Vercel expect 401/403 OR 503 —
  // never 200. Prefer 503 when rate-limit gate runs before authz.
  const pub = vercelCurl("POST", "/api/learn/staff/publication", {
    body: { published: false },
    extraHeaders: { "x-forwarded-for": "203.0.113.232" },
  });
  report.tests.push({
    name: "unauth_mutation_not_success",
    pass: pub.status !== 200 && pub.status !== 204,
    status: pub.status,
    bodyText: pub.bodyText,
    xVercelId: pub.xVercelId,
    expect: "not 200/204 (fail closed or auth deny; never silent allow)",
  });

  report.summary = {
    total: report.tests.length,
    pass: report.tests.filter((t) => t.pass).length,
    fail: report.tests.filter((t) => !t.pass).length,
    noInMemorySuccess:
      reviewerLogin.status !== 200 && badLogin.status !== 200 && pub.status !== 200,
  };

  writeFileSync(OUT, JSON.stringify(report, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(JSON.stringify(report.summary));
}

main();
