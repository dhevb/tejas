import assert from "node:assert/strict";
import test from "node:test";
import { previewServiceIdentity } from "./preview-service-identity";
import { GET } from "../../app/api/learn/staff/preview-service-identity/route";

function jwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.signature`;
}

test("preview service identity accepts only the preview ref and service role", () => {
  const token = jwt({
    iss: "supabase",
    ref: "nbeslngnrsagarosuaab",
    role: "service_role",
    iat: 1,
    exp: 2,
  });
  const report = previewServiceIdentity(token);
  assert.deepEqual(report, {
    ok: true,
    result: "pass",
    ref: "nbeslngnrsagarosuaab",
    role: "service_role",
  });
  assert.equal(JSON.stringify(report).includes(token), false);
  assert.equal(JSON.stringify(report).includes("iss"), false);
});

test("preview service identity rejects the production ref without extra claims", () => {
  const report = previewServiceIdentity(
    jwt({ ref: "zapccpipwxduzlnvjdmy", role: "service_role", secret: "do-not-return" }),
  );
  assert.deepEqual(report, {
    ok: false,
    result: "mismatch",
    ref: "zapccpipwxduzlnvjdmy",
    role: "service_role",
  });
  assert.equal(JSON.stringify(report).includes("do-not-return"), false);
});

test("preview service identity fails closed for missing, non-jwt, and unexpected claims", () => {
  assert.equal(previewServiceIdentity(null).result, "missing");
  assert.equal(previewServiceIdentity("sb_secret_not_a_jwt").result, "not-jwt");
  assert.equal(previewServiceIdentity("a.b.c").result, "not-jwt");
  const unexpected = previewServiceIdentity(jwt({ ref: "not a ref", role: "owner" }));
  assert.deepEqual(unexpected, { ok: false, result: "mismatch", ref: null, role: null });
});

test("the identity route is absent outside the preview feature branch", async () => {
  const saved = {
    vercel: process.env.VERCEL_ENV,
    branch: process.env.VERCEL_GIT_COMMIT_REF,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  process.env.SUPABASE_SERVICE_ROLE_KEY = jwt({ ref: "nbeslngnrsagarosuaab", role: "service_role" });
  try {
    process.env.VERCEL_ENV = "production";
    process.env.VERCEL_GIT_COMMIT_REF = "phase65-enforce-move-only";
    const production = await GET(new Request("https://tejas.dhe.org.in/api/learn/staff/preview-service-identity"));
    assert.equal(production.status, 404);
    process.env.VERCEL_ENV = "preview";
    process.env.VERCEL_GIT_COMMIT_REF = "main";
    const otherBranch = await GET(new Request("https://preview.example/api/learn/staff/preview-service-identity"));
    assert.equal(otherBranch.status, 404);
    const body = await otherBranch.json();
    assert.equal(JSON.stringify(body).includes(process.env.SUPABASE_SERVICE_ROLE_KEY), false);
  } finally {
    for (const [name, value] of [
      ["VERCEL_ENV", saved.vercel],
      ["VERCEL_GIT_COMMIT_REF", saved.branch],
      ["SUPABASE_SERVICE_ROLE_KEY", saved.key],
    ] as const) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("the identity route requires a staff session on the preview branch", async () => {
  const saved = {
    vercel: process.env.VERCEL_ENV,
    branch: process.env.VERCEL_GIT_COMMIT_REF,
  };
  process.env.VERCEL_ENV = "preview";
  process.env.VERCEL_GIT_COMMIT_REF = "phase65-enforce-move-only";
  try {
    const response = await GET(
      new Request("https://tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app/api/learn/staff/preview-service-identity", {
        headers: { host: "tejas-git-phase65-enforce-move-only-dhe-projects.vercel.app" },
      }),
    );
    assert.equal(response.status, 401);
    const body = await response.json();
    assert.equal(body.ok, false);
    assert.equal(body.ref, undefined);
    assert.equal(body.role, undefined);
  } finally {
    if (saved.vercel === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = saved.vercel;
    if (saved.branch === undefined) delete process.env.VERCEL_GIT_COMMIT_REF;
    else process.env.VERCEL_GIT_COMMIT_REF = saved.branch;
  }
});
