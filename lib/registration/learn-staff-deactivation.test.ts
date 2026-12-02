import assert from "node:assert/strict";
import test from "node:test";
import { createSessionValue, STAFF_RECOVERY_SUBJECT } from "@/lib/registration/auth";
import { resetRateLimitBucketsForTests } from "@/lib/registration/http";
import { hashPassword } from "@/lib/portal/session";

const TARGET_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";
const OTHER_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";
const GHOST_ID = "ffffffff-ffff-4fff-8fff-ffffffffffff";
const TARGET_EMAIL = "deactivate-target@example.test";
const OTHER_EMAIL = "bystander-reviewer@example.test";
const PASSWORD = "Password1!";

type StaffRow = {
  id: string;
  email: string;
  role_name: string;
  active: boolean;
  password_hash: string;
  password_salt: string;
};

type MockState = {
  accounts: Map<string, StaffRow>;
  sessionVersions: Map<string, number>;
  patches: { id: string; body: Record<string, unknown> }[];
  audits: Record<string, unknown>[];
  auditAttempts: number;
  staffGetFails?: boolean;
  auditStatus?: number;
  auditThrows?: boolean;
  failReactivationPatch?: boolean;
  patchAppliesThenFails?: boolean;
};

function seedState(): MockState {
  const hashed = hashPassword(PASSWORD);
  const credentials = { password_hash: hashed.hash, password_salt: hashed.salt };
  return {
    accounts: new Map([
      [TARGET_ID, { id: TARGET_ID, email: TARGET_EMAIL, role_name: "reviewer", active: true, ...credentials }],
      [OTHER_ID, { id: OTHER_ID, email: OTHER_EMAIL, role_name: "reviewer", active: true, ...credentials }],
    ]),
    sessionVersions: new Map([
      [STAFF_RECOVERY_SUBJECT, 3],
      [TARGET_ID, 5],
      [OTHER_ID, 7],
    ]),
    patches: [],
    audits: [],
    auditAttempts: 0,
  };
}

function installFetchMock(state: MockState): () => void {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    const json = (value: unknown, status = 200) =>
      new Response(JSON.stringify(value), { status, headers: { "content-type": "application/json" } });
    if (url.includes("/rest/v1/rpc/tejas_staff_bump_session")) {
      const body = JSON.parse(String(init?.body ?? "{}")) as { p_subject?: string };
      const subject = body.p_subject ?? "";
      const next = (state.sessionVersions.get(subject) ?? 0) + 1;
      state.sessionVersions.set(subject, next);
      return json(next);
    }
    if (url.includes("/rest/v1/tejas_staff_sessions")) {
      const match = url.match(/subject=eq\.([^&]+)/);
      const subject = match ? decodeURIComponent(match[1]) : "";
      const version = state.sessionVersions.get(subject);
      return json(typeof version === "number" ? [{ session_version: version }] : []);
    }
    if (url.includes("/rest/v1/tejas_learn_staff")) {
      if (method === "GET") {
        if (state.staffGetFails) return json({ error: "down" }, 500);
        if (url.includes("email=eq.")) {
          const match = url.match(/email=eq\.([^&]+)/);
          const email = match ? decodeURIComponent(match[1]) : "";
          const account = [...state.accounts.values()].find((item) => item.email === email);
          return json(account ? [account] : []);
        }
        const match = url.match(/id=eq\.([^&]+)/);
        const id = match ? decodeURIComponent(match[1]) : "";
        const account = state.accounts.get(id);
        return json(account ? [account] : []);
      }
      if (method === "PATCH") {
        const match = url.match(/id=eq\.([^&]+)/);
        const id = match ? decodeURIComponent(match[1]) : "";
        const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        state.patches.push({ id, body });
        if (state.failReactivationPatch && body.active === true) {
          return json({ error: "down" }, 500);
        }
        const account = state.accounts.get(id);
        if (!account) return json([]);
        if (typeof body.active === "boolean") account.active = body.active;
        if (state.patchAppliesThenFails) return json({ error: "response lost" }, 500);
        return json([account]);
      }
    }
    if (url.includes("/rest/v1/tejas_learn_audit") && method === "POST") {
      state.auditAttempts++;
      if (state.auditThrows) throw new Error("audit store unreachable");
      const status = state.auditStatus ?? 201;
      if (status >= 200 && status < 300) {
        state.audits.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
      }
      return new Response(null, { status });
    }
    return json({ code: "PGRST205" }, 404);
  }) as typeof fetch;
  return () => {
    globalThis.fetch = original;
  };
}

function withEnv(values: Record<string, string | undefined>): () => void {
  const previous: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(values)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  return () => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
}

function baseEnv(extra: Record<string, string | undefined> = {}): () => void {
  return withEnv({
    TEJAS_ADMIN_TOKEN: "learn-staff-deactivation-token16",
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: undefined,
    ...extra,
  });
}

function originHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return { host: "localhost", origin: "http://localhost", "content-type": "application/json", ...extra };
}

function cookieHeader(subject: string, version: number): string {
  return `tejas_staff=${createSessionValue(subject, version)}`;
}

function deactivateRequest(cookie?: string, body: unknown = { id: TARGET_ID }, extraHeaders: Record<string, string> = {}): Request {
  return new Request("http://localhost/api/learn/staff/accounts/deactivate", {
    method: "POST",
    headers: originHeaders({ ...(cookie ? { cookie } : {}), ...extraHeaders }),
    body: JSON.stringify(body),
  });
}

async function deactivateRoute() {
  return (await import("@/app/api/learn/staff/accounts/deactivate/route")).POST;
}

test("Owner deactivation succeeds with 200, flips only `active`, and writes deactivate-staff audit", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  const before = { ...state.accounts.get(TARGET_ID)! };
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const res = await post(deactivateRequest(cookieHeader(STAFF_RECOVERY_SUBJECT, 3)));
    assert.equal(res.status, 200);
    const body = (await res.json()) as Record<string, unknown>;
    assert.deepEqual(Object.keys(body).sort(), ["active", "changed", "id", "ok"]);
    assert.equal(body.ok, true);
    assert.equal(body.id, TARGET_ID);
    assert.equal(body.active, false);
    assert.equal(body.changed, true);

    const after = state.accounts.get(TARGET_ID)!;
    assert.equal(after.active, false);
    // Field integrity: everything except `active` is untouched.
    assert.equal(after.email, before.email);
    assert.equal(after.role_name, before.role_name);
    assert.equal(after.password_hash, before.password_hash);
    assert.equal(after.password_salt, before.password_salt);
    // Exactly one narrowly-scoped write, touching only the target and only `active`.
    assert.equal(state.patches.length, 1);
    assert.equal(state.patches[0].id, TARGET_ID);
    assert.deepEqual(state.patches[0].body, { active: false });
    // Bystander account untouched.
    assert.equal(state.accounts.get(OTHER_ID)!.active, true);

    assert.equal(state.audits.length, 1);
    const audit = state.audits[0];
    assert.equal(audit.action_name, "deactivate-staff");
    assert.equal(audit.actor, STAFF_RECOVERY_SUBJECT);
    assert.deepEqual(audit.after_state, { id: TARGET_ID, active: false });
    assert.equal(JSON.stringify(audit).includes("password"), false);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Reviewer deactivation attempt is denied 403 before any write", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const res = await post(deactivateRequest(cookieHeader(OTHER_ID, 7)));
    assert.equal(res.status, 403);
    assert.equal(state.accounts.get(TARGET_ID)!.active, true);
    assert.equal(state.patches.length, 0);
    assert.equal(state.audits.length, 0);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Unauthenticated and cross-origin callers are denied", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const anonymous = await post(deactivateRequest(undefined));
    assert.equal(anonymous.status, 401);
    const crossOrigin = await post(
      deactivateRequest(cookieHeader(STAFF_RECOVERY_SUBJECT, 3), { id: TARGET_ID }, { origin: "http://evil.example" }),
    );
    assert.equal(crossOrigin.status, 403);
    assert.equal(state.accounts.get(TARGET_ID)!.active, true);
    assert.equal(state.patches.length, 0);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Repeat deactivation of an already inactive account is idempotent", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const owner = cookieHeader(STAFF_RECOVERY_SUBJECT, 3);
    const first = await post(deactivateRequest(owner));
    assert.equal(first.status, 200);
    assert.equal(((await first.json()) as { changed: boolean }).changed, true);

    const second = await post(deactivateRequest(owner));
    assert.equal(second.status, 200);
    const secondBody = (await second.json()) as Record<string, unknown>;
    assert.equal(secondBody.ok, true);
    assert.equal(secondBody.active, false);
    assert.equal(secondBody.changed, false);
    // No second write and no duplicate audit for the no-op repeat.
    assert.equal(state.patches.length, 1);
    assert.equal(state.audits.length, 1);
    assert.equal(state.accounts.get(TARGET_ID)!.active, false);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Deactivated account cannot log in and its existing session is rejected", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv({ TEJAS_LEARN_STAFF_REVIEWER_LOGIN: "1" });
  const state = seedState();
  const restoreFetch = installFetchMock(state);
  try {
    const { authenticateStaff } = await import("@/lib/registration/staff-directory");
    const { requireLearnStaffRequest } = await import("@/lib/registration/learn-staff-auth");
    const { POST: sessionPost } = await import("@/app/api/learn/staff/session/route");
    const post = await deactivateRoute();

    // Sanity: credentials and session are valid before deactivation.
    assert.notEqual(await authenticateStaff(TARGET_EMAIL, PASSWORD), null);
    const sessionBefore = await requireLearnStaffRequest(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie: cookieHeader(TARGET_ID, 5) } }),
      "reviewer",
    );
    assert.equal(sessionBefore.ok, true);

    const res = await post(deactivateRequest(cookieHeader(STAFF_RECOVERY_SUBJECT, 3)));
    assert.equal(res.status, 200);

    // Login path rejects the now-inactive account (directory level and route level).
    assert.equal(await authenticateStaff(TARGET_EMAIL, PASSWORD), null);
    const login = await sessionPost(
      new Request("http://localhost/api/learn/staff/session", {
        method: "POST",
        headers: originHeaders(),
        body: JSON.stringify({ email: TARGET_EMAIL, password: PASSWORD }),
      }),
    );
    assert.equal(login.status, 401);

    // The session issued before deactivation no longer resolves.
    const sessionAfter = await requireLearnStaffRequest(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie: cookieHeader(TARGET_ID, 5) } }),
      "reviewer",
    );
    assert.equal(sessionAfter.ok, false);
    if (!sessionAfter.ok) assert.equal(sessionAfter.status, 401);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Missing, malformed, and unknown account IDs are rejected without writes", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const owner = cookieHeader(STAFF_RECOVERY_SUBJECT, 3);
    assert.equal((await post(deactivateRequest(owner, {}))).status, 400);
    assert.equal((await post(deactivateRequest(owner, { id: "not-a-uuid" }))).status, 400);
    assert.equal((await post(deactivateRequest(owner, { id: GHOST_ID }))).status, 404);
    assert.equal(state.patches.length, 0);
    assert.equal(state.accounts.get(TARGET_ID)!.active, true);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Directory failure fails closed with 503 and no write", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  state.staffGetFails = true;
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const res = await post(deactivateRequest(cookieHeader(STAFF_RECOVERY_SUBJECT, 3)));
    assert.equal(res.status, 503);
    const body = (await res.json()) as { ok: boolean };
    assert.equal(body.ok, false);
    assert.equal(state.patches.length, 0);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Mutation rate limit stops repeat deactivation calls with 429", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const owner = cookieHeader(STAFF_RECOVERY_SUBJECT, 3);
    for (let attempt = 1; attempt <= 30; attempt++) {
      const res = await post(deactivateRequest(owner));
      assert.equal(res.status, 200, `attempt ${attempt} should pass the limiter`);
    }
    const limited = await post(deactivateRequest(owner));
    assert.equal(limited.status, 429);
    assert.equal(state.accounts.get(TARGET_ID)!.active, false);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Audit write failure rolls back the deactivation and is never reported as success", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  state.auditStatus = 500;
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const res = await post(deactivateRequest(cookieHeader(STAFF_RECOVERY_SUBJECT, 3)));
    assert.equal(res.status, 503);
    const body = (await res.json()) as Record<string, unknown>;
    assert.equal(body.ok, false);
    assert.equal(body.auditRecorded, false);
    assert.equal(body.deactivated, false);
    // The just-applied change was undone in the same request: deactivate, then restore.
    assert.deepEqual(state.patches.map((patch) => patch.body), [{ active: false }, { active: true }]);
    assert.equal(state.accounts.get(TARGET_ID)!.active, true);
    assert.equal(state.audits.length, 0);
    assert.equal(state.auditAttempts, 1);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Deactivation recovers cleanly on retry after a transient audit failure", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  state.auditThrows = true;
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const owner = cookieHeader(STAFF_RECOVERY_SUBJECT, 3);
    const first = await post(deactivateRequest(owner));
    assert.equal(first.status, 503);
    assert.equal(state.accounts.get(TARGET_ID)!.active, true);

    state.auditThrows = false;
    const second = await post(deactivateRequest(owner));
    assert.equal(second.status, 200);
    const body = (await second.json()) as Record<string, unknown>;
    assert.equal(body.ok, true);
    assert.equal(body.changed, true);
    assert.equal(state.accounts.get(TARGET_ID)!.active, false);
    assert.equal(state.audits.length, 1);
    assert.equal(state.audits[0].action_name, "deactivate-staff");
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Ambiguous PATCH outcome never claims success and a retry resolves idempotently", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  state.patchAppliesThenFails = true;
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const owner = cookieHeader(STAFF_RECOVERY_SUBJECT, 3);
    // The write lands server-side but the response reports failure (e.g. a network
    // timeout after the PATCH was applied). The API must not claim success.
    const first = await post(deactivateRequest(owner));
    assert.equal(first.status, 503);
    assert.equal(((await first.json()) as { ok: boolean }).ok, false);
    assert.equal(state.accounts.get(TARGET_ID)!.active, false);
    // A retry is safe: the account is already in the target state, so the route
    // confirms it idempotently without a second write.
    state.patchAppliesThenFails = false;
    const retry = await post(deactivateRequest(owner));
    assert.equal(retry.status, 200);
    const retryBody = (await retry.json()) as Record<string, unknown>;
    assert.equal(retryBody.ok, true);
    assert.equal(retryBody.changed, false);
    assert.equal(state.patches.length, 1);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Audit failure plus failed rollback reports an explicit partial failure", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = baseEnv();
  const state = seedState();
  state.auditStatus = 500;
  state.failReactivationPatch = true;
  const restoreFetch = installFetchMock(state);
  try {
    const post = await deactivateRoute();
    const res = await post(deactivateRequest(cookieHeader(STAFF_RECOVERY_SUBJECT, 3)));
    assert.equal(res.status, 503);
    const body = (await res.json()) as Record<string, unknown>;
    assert.equal(body.ok, false);
    assert.equal(body.auditRecorded, false);
    assert.equal(body.deactivated, true);
    assert.equal(body.partialFailure, true);
    // State is exactly what the response reports: change applied, audit missing.
    assert.equal(state.accounts.get(TARGET_ID)!.active, false);
    assert.equal(state.audits.length, 0);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});
