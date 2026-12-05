import assert from "node:assert/strict";
import test from "node:test";
import { createSessionValue, STAFF_RECOVERY_SUBJECT } from "@/lib/registration/auth";
import { resetRateLimitBucketsForTests } from "@/lib/registration/http";
import { setLearnStaffRedisForTests } from "@/lib/registration/learn-staff-redis";
import { classifyCredentialAcceptance, verifiedPreviewRestUrl } from "@/lib/portal/preview-credential-acceptance";

const PREVIEW_URL = "https://nbeslngnrsagarosuaab.supabase.co";
const PRODUCTION_URL = "https://zapccpipwxduzlnvjdmy.supabase.co";
const ROLE_KEY = "r".repeat(24);
const SECRET_KEY = "s".repeat(24);

test("classification keeps only the acceptance label and status", () => {
  assert.equal(classifyCredentialAcceptance(200), "accepted 200");
  assert.equal(classifyCredentialAcceptance(401), "rejected 401");
  assert.equal(classifyCredentialAcceptance(403), "rejected 403");
  assert.equal(classifyCredentialAcceptance(500), "inconclusive 500");
  assert.equal(classifyCredentialAcceptance(Number.NaN), "inconclusive");
});

test("only the verified Preview origin can be requested", () => {
  assert.equal(verifiedPreviewRestUrl(PREVIEW_URL), `${PREVIEW_URL}/rest/v1/`);
  assert.equal(verifiedPreviewRestUrl(PRODUCTION_URL), null);
  assert.equal(verifiedPreviewRestUrl("http://nbeslngnrsagarosuaab.supabase.co"), null);
  assert.equal(verifiedPreviewRestUrl(null), null);
});

test("preview credential acceptance route gates and does not read the response body", async () => {
  const previous = {
    url: process.env.SUPABASE_URL,
    role: process.env.SUPABASE_SERVICE_ROLE_KEY,
    secret: process.env.SUPABASE_SECRET_KEY,
    token: process.env.TEJAS_ADMIN_TOKEN,
    vercel: process.env.VERCEL,
    vercelEnv: process.env.VERCEL_ENV,
    ref: process.env.VERCEL_GIT_COMMIT_REF,
    fetch: globalThis.fetch,
  };
  process.env.TEJAS_ADMIN_TOKEN = "local-credential-check-token";
  setLearnStaffRedisForTests(null);
  resetRateLimitBucketsForTests();

  const calls: { url: string; method: string; apikey: string | null; authorization: string | null }[] = [];
  let readBy = "";
  let cancelled = false;

  function installFetch(status = 200, fail: "none" | "network" = "none") {
    readBy = "";
    cancelled = false;
    calls.length = 0;
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      const headers = new Headers(init?.headers);
      calls.push({
        url,
        method,
        apikey: headers.get("apikey"),
        authorization: headers.get("authorization"),
      });
      if (url.includes("/rest/v1/tejas_staff_sessions")) {
        return new Response(JSON.stringify([{ session_version: 3 }]), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (fail === "network") throw new TypeError("network down");
      const response = new Response("do-not-read", { status, headers: { "content-type": "application/openapi+json" } });
      const textBody = response.text.bind(response);
      const jsonBody = response.json.bind(response);
      const bytesBody = response.arrayBuffer.bind(response);
      response.text = async () => {
        readBy = "text";
        return textBody();
      };
      response.json = async () => {
        readBy = "json";
        return jsonBody();
      };
      response.arrayBuffer = async () => {
        readBy = "arrayBuffer";
        return bytesBody();
      };
      if (response.body) {
        const cancelBody = response.body.cancel.bind(response.body);
        response.body.cancel = async (reason) => {
          cancelled = true;
          return cancelBody(reason);
        };
      }
      return response;
    };
  }

  function rootCalls() {
    return calls.filter((call) => new URL(call.url).pathname === "/rest/v1/");
  }

  async function loadGet() {
    const route = await import("@/app/api/learn/staff/preview-credential-acceptance/route");
    return route.GET;
  }

  function ownerRequest(host = "preview.example") {
    return new Request(`https://${host}/api/learn/staff/preview-credential-acceptance`, {
      headers: {
        host,
        origin: `https://${host}`,
        cookie: `tejas_staff=${createSessionValue(STAFF_RECOVERY_SUBJECT, 3)}`,
      },
    });
  }

  try {
    const GET = await loadGet();

    delete process.env.VERCEL;
    process.env.VERCEL_ENV = "production";
    process.env.VERCEL_GIT_COMMIT_REF = "phase65-enforce-move-only";
    process.env.SUPABASE_URL = PREVIEW_URL;
    process.env.SUPABASE_SERVICE_ROLE_KEY = ROLE_KEY;
    delete process.env.SUPABASE_SECRET_KEY;
    installFetch();
    const production = await GET(ownerRequest());
    assert.equal(production.status, 404);
    assert.equal(calls.length, 0);

    process.env.VERCEL_ENV = "preview";
    process.env.VERCEL_GIT_COMMIT_REF = "main";
    installFetch();
    const wrongBranch = await GET(ownerRequest());
    assert.equal(wrongBranch.status, 404);
    assert.equal(calls.length, 0);

    process.env.VERCEL_GIT_COMMIT_REF = "phase65-enforce-move-only";
    installFetch();
    const anonymous = await GET(new Request("https://preview.example/api/learn/staff/preview-credential-acceptance", {
      headers: { host: "preview.example" },
    }));
    assert.equal(anonymous.status, 401);
    assert.equal(rootCalls().length, 0);

    installFetch();
    const crossSite = await GET(new Request("https://preview.example/api/learn/staff/preview-credential-acceptance", {
      headers: {
        host: "preview.example",
        origin: "https://other.example",
        cookie: `tejas_staff=${createSessionValue(STAFF_RECOVERY_SUBJECT, 3)}`,
      },
    }));
    assert.equal(crossSite.status, 403);
    assert.equal(calls.length, 0);

    process.env.VERCEL = "1";
    installFetch();
    const failClosed = await GET(new Request("https://preview.example/api/learn/staff/preview-credential-acceptance", {
      headers: {
        host: "preview.example",
        origin: "https://preview.example",
        "x-vercel-forwarded-for": "203.0.113.10",
        cookie: `tejas_staff=${createSessionValue(STAFF_RECOVERY_SUBJECT, 3)}`,
      },
    }));
    assert.equal(failClosed.status, 503);
    assert.equal(rootCalls().length, 0);
    delete process.env.VERCEL;

    process.env.SUPABASE_URL = PRODUCTION_URL;
    installFetch();
    const wrongProject = await GET(ownerRequest());
    assert.equal(wrongProject.status, 200);
    assert.equal(await wrongProject.text(), "inconclusive");
    assert.equal(rootCalls().length, 0);
    assert.equal(calls.some((call) => call.url.startsWith(`${PRODUCTION_URL}/rest/v1/`)), true);

    process.env.SUPABASE_URL = PREVIEW_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    process.env.SUPABASE_SECRET_KEY = SECRET_KEY;
    installFetch(200);
    const accepted = await GET(ownerRequest());
    assert.equal(accepted.status, 200);
    assert.equal(await accepted.text(), "accepted 200");
    assert.equal(rootCalls().length, 1);
    assert.equal(rootCalls()[0]?.method, "GET");
    assert.equal(rootCalls()[0]?.apikey, SECRET_KEY);
    assert.equal(rootCalls()[0]?.authorization, `Bearer ${SECRET_KEY}`);
    assert.equal(cancelled, true);
    assert.equal(readBy, "");

    process.env.SUPABASE_SERVICE_ROLE_KEY = ROLE_KEY;
    installFetch(200);
    const preferred = await GET(ownerRequest());
    assert.equal(await preferred.text(), "accepted 200");
    assert.equal(rootCalls()[0]?.apikey, ROLE_KEY);
    assert.equal(rootCalls()[0]?.authorization, `Bearer ${ROLE_KEY}`);

    installFetch(401);
    const rejected = await GET(ownerRequest());
    assert.equal(await rejected.text(), "rejected 401");
    assert.equal(readBy, "");

    installFetch(403);
    assert.equal(await (await GET(ownerRequest())).text(), "rejected 403");
    assert.equal(readBy, "");

    installFetch(500);
    assert.equal(await (await GET(ownerRequest())).text(), "inconclusive 500");
    assert.equal(readBy, "");

    installFetch(200, "network");
    assert.equal(await (await GET(ownerRequest())).text(), "inconclusive");

    resetRateLimitBucketsForTests();
    installFetch(200);
    let limited = false;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const response = await GET(ownerRequest());
      if (response.status === 429) {
        limited = true;
        assert.equal(rootCalls().length, 30);
        break;
      }
      assert.equal(await response.text(), "accepted 200");
    }
    assert.equal(limited, true);
    assert.equal(readBy, "");
  } finally {
    globalThis.fetch = previous.fetch;
    setLearnStaffRedisForTests(undefined);
    resetRateLimitBucketsForTests();
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.role === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.role;
    if (previous.secret === undefined) delete process.env.SUPABASE_SECRET_KEY;
    else process.env.SUPABASE_SECRET_KEY = previous.secret;
    if (previous.token === undefined) delete process.env.TEJAS_ADMIN_TOKEN;
    else process.env.TEJAS_ADMIN_TOKEN = previous.token;
    if (previous.vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous.vercel;
    if (previous.vercelEnv === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = previous.vercelEnv;
    if (previous.ref === undefined) delete process.env.VERCEL_GIT_COMMIT_REF;
    else process.env.VERCEL_GIT_COMMIT_REF = previous.ref;
  }
});
