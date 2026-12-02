import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { buildVercelCurlInvocation } from "./_vercel-curl-transport.mjs";

const BASE = process.env.TEJAS_PREVIEW_BASE || "https://tejas-grce1u2md-dhe-projects.vercel.app";
const envRaw = readFileSync(".env.preview", "utf8");
function get(k) {
  const m = envRaw.match(new RegExp(`^${k}=(.*)$`, "m"));
  if (!m) return "";
  let v = m[1].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  return v;
}
const email = get("TEJAS_LEARN_STAFF_REVIEWER_EMAIL");
const password = get("TEJAS_LEARN_STAFF_REVIEWER_PASSWORD");

function vercelCurl(method, urlPath, { body, cookie, extraHeaders = {} } = {}) {
  const { args, input } = buildVercelCurlInvocation({
    deployment: BASE,
    urlPath,
    method,
    body,
    cookie,
    extraHeaders,
  });
  const vcJs = path.join(process.env.APPDATA || "", "npm", "node_modules", "vercel", "dist", "vc.js");
  const run = spawnSync(process.execPath, [vcJs, ...args], {
    encoding: "utf8",
    maxBuffer: 4 * 1024 * 1024,
    shell: false,
    input,
  });
  const text = `${run.stdout || ""}${run.stderr || ""}`;
  const httpAt = text.search(/HTTP\/[\d.]+ /);
  let payload = httpAt >= 0 ? text.slice(httpAt) : text;
  const nextHttp = payload.search(/\r?\nHTTP\/[\d.]+ /);
  if (nextHttp > 0) payload = payload.slice(0, nextHttp);
  const sep = payload.search(/\r?\n\r?\n/);
  const headerBlock = sep >= 0 ? payload.slice(0, sep) : payload;
  let bodyText = (sep >= 0 ? payload.slice(sep).replace(/^\r?\n\r?\n/, "") : "").trim();
  const status = Number((headerBlock.match(/HTTP\/[\d.]+ (\d+)/) || [])[1] || 0);
  const setCookie = [...headerBlock.matchAll(/set-cookie:\s*([^\r\n]+)/gi)].map((m) => m[1]);
  const jsonStart = bodyText.indexOf("{");
  const jsonEnd = bodyText.lastIndexOf("}");
  if (jsonStart >= 0 && jsonEnd > jsonStart) bodyText = bodyText.slice(jsonStart, jsonEnd + 1);
  let json = null;
  try { json = JSON.parse(bodyText); } catch { json = null; }
  return { status, setCookie, json };
}

const login = vercelCurl("POST", "/api/learn/staff/session", { body: { email, password, role: "owner" } });
let cookie = null;
for (const line of login.setCookie) {
  const m = line.match(/tejas_staff=([^;]+)/);
  if (m) cookie = `tejas_staff=${m[1]}`;
}
const denied = vercelCurl("POST", "/api/learn/staff/accounts", {
  cookie,
  body: { email: "escalate-retry@example.test", password: "Password1!", role: "owner" },
});
const out = {
  loginStatus: login.status,
  loginRole: login.json?.role || null,
  cookiePresent: Boolean(cookie),
  accountsStatus: denied.status,
  accountsErrorSafe: typeof denied.json?.error === "string",
  pass: login.status === 200 && denied.status === 403,
};
writeFileSync("docs/_rbac-accounts-403-retry.json", JSON.stringify(out, null, 2));
console.log(JSON.stringify(out));
process.exit(out.pass ? 0 : 1);
