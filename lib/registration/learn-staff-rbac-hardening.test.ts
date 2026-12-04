import assert from "node:assert/strict";
import test from "node:test";
import { createSessionValue, STAFF_RECOVERY_SUBJECT } from "@/lib/registration/auth";
import { resetRateLimitBucketsForTests } from "@/lib/registration/http";
import {
  enforceLearnStaffRateLimit,
  learnStaffDistributedRateLimitAvailable,
} from "@/lib/registration/learn-staff-rate-limit";
import { setLearnStaffRedisForTests } from "@/lib/registration/learn-staff-redis";
import { createMemoryLearnStaffRedis } from "@/lib/registration/learn-staff-redis-memory";
import {
  presentStaffAudit,
  presentStaffOverview,
  reviewerAuditLeaksSensitive,
} from "@/lib/portal/staff-dto";
import type { AuditEvent } from "@/lib/portal/store";
import {
  correctRegistration,
  registerStudent,
  reportPayment,
  reviewPayment,
  setPublication,
  staffOverview,
} from "@/lib/portal/store";

const REVIEWER_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const ADMIN_TOKEN = "learn-staff-harden-token16";

type FetchMock = {
  sessionVersions: Map<string, number>;
  bumpFails?: boolean;
  versionDown?: boolean;
  accounts: Map<string, { id: string; email: string; role_name: string; active: boolean }>;
};

function installFetchMock(state: FetchMock): () => void {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    if (url.includes("/rest/v1/rpc/tejas_staff_bump_session")) {
      if (state.bumpFails) return new Response(JSON.stringify({ error: "down" }), { status: 500 });
      const body = JSON.parse(String(init?.body ?? "{}")) as { p_subject?: string };
      const subject = body.p_subject ?? "";
      const next = (state.sessionVersions.get(subject) ?? 0) + 1;
      state.sessionVersions.set(subject, next);
      return new Response(JSON.stringify(next), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (url.includes("/rest/v1/tejas_staff_sessions")) {
      if (state.versionDown) return new Response(JSON.stringify({ error: "down" }), { status: 500 });
      const match = url.match(/subject=eq\.([^&]+)/);
      const subject = match ? decodeURIComponent(match[1]) : "";
      const version = state.sessionVersions.get(subject);
      if (typeof version !== "number") {
        return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
      }
      return new Response(JSON.stringify([{ session_version: version }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/rest/v1/tejas_learn_staff") && method === "GET" && url.includes("id=eq.")) {
      const match = url.match(/id=eq\.([^&]+)/);
      const id = match ? decodeURIComponent(match[1]) : "";
      const account = state.accounts.get(id);
      return new Response(JSON.stringify(account ? [account] : []), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/rest/v1/tejas_learn_audit") && method === "POST") {
      return new Response(null, { status: 201 });
    }
    if (
      url.includes("/rest/v1/tejas_learn_students") ||
      url.includes("/rest/v1/tejas_learn_entitlements") ||
      url.includes("/rest/v1/tejas_learn_audit") ||
      url.includes("/rest/v1/tejas_learn_publication")
    ) {
      return new Response(JSON.stringify([]), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response(JSON.stringify({ code: "PGRST205" }), { status: 404, headers: { "content-type": "application/json" } });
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

function cookieHeader(subject: string, version: number): string {
  return `tejas_staff=${createSessionValue(subject, version)}`;
}

function originHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    host: "localhost",
    origin: "http://localhost",
    "content-type": "application/json",
    ...extra,
  };
}

test("Reviewer audit allowlist strips free-text reason and sensitive probes", () => {
  const secretReason = "Student mobile 9876543210 parent Meera PAN ABCDE1234F token=secret-value";
  const events: AuditEvent[] = [
    {
      id: "a1",
      at: "2026-01-01T00:00:00.000Z",
      actor: "recovery",
      action: "set-publication",
      studentId: null,
      reason: secretReason,
      before: { email: "leak@example.test" },
      after: { status: "published" },
    },
    {
      id: "a2",
      at: "2026-01-01T00:00:00.000Z",
      actor: "recovery",
      action: "review-payment",
      studentId: "student-secret-id",
      reason: secretReason,
      before: null,
      after: { decision: "verified" },
    },
  ];
  const reviewer = presentStaffAudit(events, "reviewer");
  assert.equal(reviewer.length, 1);
  assert.deepEqual(Object.keys(reviewer[0] as object).sort(), ["action", "at", "id"]);
  assert.equal(
    reviewerAuditLeaksSensitive(reviewer, ["9876543210", "Meera", "ABCDE1234F", "secret-value", "leak@example.test", "student-secret-id"]),
    false,
  );
  const overview = presentStaffOverview({ rows: [], flags: [], students: [], audit: events }, "reviewer");
  assert.equal(reviewerAuditLeaksSensitive(overview.audit, ["9876543210", "secret-value"]), false);
});

test("distributed rate limit fails closed on Vercel without Redis and allows memory off-Vercel", async () => {
  resetRateLimitBucketsForTests();
  setLearnStaffRedisForTests(null);
  const restoreVercel = withEnv({
    VERCEL: "1",
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined,
  });
  try {
    assert.equal(learnStaffDistributedRateLimitAvailable(), false);
    const denied = await enforceLearnStaffRateLimit(
      new Request("http://localhost/api/learn/staff/session", { headers: originHeaders() }),
      "login",
    );
    assert.equal(denied.ok, false);
    if (!denied.ok) assert.equal(denied.status, 503);
  } finally {
    restoreVercel();
  }
  const restoreLocal = withEnv({ VERCEL: undefined });
  try {
    assert.equal(learnStaffDistributedRateLimitAvailable(), true);
    const allowed = await enforceLearnStaffRateLimit(
      new Request("http://localhost/api/learn/staff/session", {
        headers: originHeaders({ "x-forwarded-for": "203.0.113.50" }),
      }),
      "login",
    );
    assert.equal(allowed.ok, true);
  } finally {
    restoreLocal();
    setLearnStaffRedisForTests(undefined);
    resetRateLimitBucketsForTests();
  }
});

test("Learn staff fail-closed when session version DB is unavailable", async () => {
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: undefined,
    TEJAS_LEARN_STAFF_REVIEWER_LOGIN: "1",
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 4], [REVIEWER_ID, 2]]),
    versionDown: true,
    accounts: new Map([
      [REVIEWER_ID, { id: REVIEWER_ID, email: "reviewer@example.test", role_name: "reviewer", active: true }],
    ]),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { GET: overviewGet } = await import("@/app/api/learn/staff/overview/route");
    const ownerDenied = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", {
        headers: { cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 4) },
      }),
    );
    assert.equal(ownerDenied.status, 401);

    const reviewerDenied = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", {
        headers: { cookie: cookieHeader(REVIEWER_ID, 2) },
      }),
    );
    assert.equal(reviewerDenied.status, 401);

    // Version 0 recovery cookie is rejected for Learn staff.
    state.versionDown = false;
    state.sessionVersions.delete(STAFF_RECOVERY_SUBJECT);
    const versionZero = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", {
        headers: { cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 0) },
      }),
    );
    assert.equal(versionZero.status, 401);
  } finally {
    restoreFetch();
    restoreEnv();
  }
});

test("logout without Redis fails closed when bump unavailable; old session valid after DB recovery (S0)", async () => {
  setLearnStaffRedisForTests(null);
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: undefined,
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined,
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 7]]),
    bumpFails: true,
    accounts: new Map(),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: logoutPost } = await import("@/app/api/learn/staff/logout/route");
    const { GET: overviewGet } = await import("@/app/api/learn/staff/overview/route");
    const cookie = cookieHeader(STAFF_RECOVERY_SUBJECT, 7);
    const logout = await logoutPost(
      new Request("http://localhost/api/learn/staff/logout", {
        method: "POST",
        headers: originHeaders({ cookie }),
        body: "{}",
      }),
    );
    assert.equal(logout.status, 503);
    const body = (await logout.json()) as { ok?: boolean };
    assert.equal(body.ok, false);

    // DB recovers without a successful bump → old version is still authoritative → replay would still match.
    state.bumpFails = false;
    const replay = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie } }),
    );
    assert.equal(replay.status, 200);
  } finally {
    restoreFetch();
    restoreEnv();
    setLearnStaffRedisForTests(undefined);
  }
});

test("S1: logout ledger write keeps old session rejected after DB recovery", async () => {
  const redis = createMemoryLearnStaffRedis();
  setLearnStaffRedisForTests(redis);
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: "1",
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "test-token",
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 7]]),
    bumpFails: true,
    accounts: new Map(),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: logoutPost } = await import("@/app/api/learn/staff/logout/route");
    const { GET: overviewGet } = await import("@/app/api/learn/staff/overview/route");
    const cookie = cookieHeader(STAFF_RECOVERY_SUBJECT, 7);
    const logout = await logoutPost(
      new Request("http://localhost/api/learn/staff/logout", {
        method: "POST",
        headers: originHeaders({ cookie }),
        body: "{}",
      }),
    );
    assert.equal(logout.status, 200);
    const body = (await logout.json()) as { ok?: boolean; revokedVia?: string };
    assert.equal(body.ok, true);
    assert.equal(body.revokedVia, "ledger");

    state.bumpFails = false;
    const replay = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie } }),
    );
    assert.equal(replay.status, 401);
  } finally {
    restoreFetch();
    restoreEnv();
    setLearnStaffRedisForTests(undefined);
  }
});

test("S1: Preview QA bump-fail header forces ledger logout; inactive outside preview", async () => {
  const redis = createMemoryLearnStaffRedis();
  setLearnStaffRedisForTests(redis);
  const { LEARN_STAFF_QA_BUMP_FAIL_HEADER } = await import("@/lib/registration/learn-staff-logout");
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: "1",
    VERCEL_ENV: "preview",
    TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN: "qa-bump-fail-token",
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "test-token",
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 9]]),
    bumpFails: false,
    accounts: new Map(),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: logoutPost } = await import("@/app/api/learn/staff/logout/route");
    const { GET: overviewGet } = await import("@/app/api/learn/staff/overview/route");
    const { learnStaffQaForceBumpFail } = await import("@/lib/registration/learn-staff-logout");
    const cookie = cookieHeader(STAFF_RECOVERY_SUBJECT, 9);

    assert.equal(
      learnStaffQaForceBumpFail(
        new Request("http://localhost/api/learn/staff/logout", {
          headers: { [LEARN_STAFF_QA_BUMP_FAIL_HEADER]: "qa-bump-fail-token" },
        }),
      ),
      true,
    );

    const logout = await logoutPost(
      new Request("http://localhost/api/learn/staff/logout", {
        method: "POST",
        headers: originHeaders({ cookie, [LEARN_STAFF_QA_BUMP_FAIL_HEADER]: "qa-bump-fail-token" }),
        body: "{}",
      }),
    );
    assert.equal(logout.status, 200);
    const body = (await logout.json()) as { ok?: boolean; revokedVia?: string };
    assert.equal(body.ok, true);
    assert.equal(body.revokedVia, "ledger");
    // Postgres bump was skipped — version stays 9 — ledger must still reject.
    assert.equal(state.sessionVersions.get(STAFF_RECOVERY_SUBJECT), 9);

    const replay = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie } }),
    );
    assert.equal(replay.status, 401);
  } finally {
    restoreFetch();
    restoreEnv();
    setLearnStaffRedisForTests(undefined);
  }

  const restoreProd = withEnv({
    VERCEL_ENV: "production",
    TEJAS_LEARN_STAFF_QA_BUMP_FAIL_TOKEN: "qa-bump-fail-token",
  });
  try {
    const { learnStaffQaForceBumpFail, LEARN_STAFF_QA_BUMP_FAIL_HEADER: hdr } = await import(
      "@/lib/registration/learn-staff-logout"
    );
    assert.equal(
      learnStaffQaForceBumpFail(
        new Request("http://localhost/api/learn/staff/logout", {
          headers: { [hdr]: "qa-bump-fail-token" },
        }),
      ),
      false,
    );
  } finally {
    restoreProd();
  }
});

test("S1: Redis down during auth fails closed; ledger write failure does not claim logout success", async () => {
  const redis = createMemoryLearnStaffRedis({ failReads: true, failWrites: true });
  setLearnStaffRedisForTests(redis);
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: "1",
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "test-token",
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 11]]),
    bumpFails: true,
    accounts: new Map(),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: logoutPost } = await import("@/app/api/learn/staff/logout/route");
    const { GET: overviewGet } = await import("@/app/api/learn/staff/overview/route");
    const cookie = cookieHeader(STAFF_RECOVERY_SUBJECT, 11);

    const logout = await logoutPost(
      new Request("http://localhost/api/learn/staff/logout", {
        method: "POST",
        headers: originHeaders({ cookie }),
        body: "{}",
      }),
    );
    assert.equal(logout.status, 503);

    // Auth fail-closed while ledger is down even if Postgres version matches.
    state.bumpFails = false;
    const denied = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie } }),
    );
    assert.equal(denied.status, 401);
  } finally {
    restoreFetch();
    restoreEnv();
    setLearnStaffRedisForTests(undefined);
  }
});

test("R3: Redis rate limit shared counters deny over-limit and fail closed when Redis errors", async () => {
  resetRateLimitBucketsForTests();
  const redis = createMemoryLearnStaffRedis();
  setLearnStaffRedisForTests(redis);
  const restoreEnv = withEnv({
    VERCEL: "1",
    UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
    UPSTASH_REDIS_REST_TOKEN: "test-token",
  });
  try {
    assert.equal(learnStaffDistributedRateLimitAvailable(), true);
    for (let i = 0; i < 8; i += 1) {
      const allowed = await enforceLearnStaffRateLimit(
        new Request("http://localhost/api/learn/staff/session", {
          headers: originHeaders({ "x-vercel-forwarded-for": "198.51.100.10" }),
        }),
        "login",
      );
      assert.equal(allowed.ok, true);
      if (allowed.ok) assert.equal(allowed.backend, "redis");
    }
    const denied = await enforceLearnStaffRateLimit(
      new Request("http://localhost/api/learn/staff/session", {
        headers: originHeaders({ "x-vercel-forwarded-for": "198.51.100.10" }),
      }),
      "login",
    );
    assert.equal(denied.ok, false);
    if (!denied.ok) assert.equal(denied.status, 429);

    const downRedis = createMemoryLearnStaffRedis({ failWrites: true });
    setLearnStaffRedisForTests(downRedis);
    const unavailable = await enforceLearnStaffRateLimit(
      new Request("http://localhost/api/learn/staff/session", {
        headers: originHeaders({ "x-vercel-forwarded-for": "198.51.100.11" }),
      }),
      "login",
    );
    assert.equal(unavailable.ok, false);
    if (!unavailable.ok) assert.equal(unavailable.status, 503);
  } finally {
    restoreEnv();
    setLearnStaffRedisForTests(undefined);
    resetRateLimitBucketsForTests();
  }
});

test("Owner successful mutation paths create audits and restore publication", async () => {
  process.env.TEJAS_PORTAL_STORE = "file";
  delete process.env.VERCEL;
  const created = await registerStudent({
    fullName: "Rbac Fixture Student",
    parentName: "Fixture Parent",
    mobile: "9876500099",
    email: `rbac-fixture-${Date.now()}@example.test`,
    schoolName: "Fixture School",
    password: "Password1!",
    streamId: "technology",
    classLevel: 7,
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const studentId = created.student.id;

  // Legacy correction remains available only before any payment is verified.
  const corrected = await correctRegistration({
    actor: "recovery",
    studentId,
    streamId: "technology",
    classLevel: 8,
    reason: "RBAC fixture unpaid class correction only.",
  });
  assert.equal(corrected.ok, true);

  assert.equal((await reportPayment(studentId, `UTR49RBAC${Date.now().toString().slice(-4)}`)).ok, true);

  const beforePub = await setPublication({
    actor: "recovery",
    kind: "book",
    id: "ft-book-1",
    status: "awaiting_approval",
    reason: "RBAC fixture hold before owner success path.",
  });
  assert.equal(beforePub.ok, true);

  const published = await setPublication({
    actor: "recovery",
    kind: "book",
    id: "ft-book-1",
    status: "published",
    reason: "RBAC fixture temporary publish for owner success test.",
  });
  assert.equal(published.ok, true);

  const paid = await reviewPayment({
    actor: "recovery",
    studentId,
    bookId: "ft-book-1",
    decision: "verified",
    note: "RBAC fixture verify",
  });
  assert.equal(paid.ok, true);

  const overview = await staffOverview();
  assert.ok(overview.audit.some((item) => item.action === "set-publication" && item.actor === "recovery"));
  assert.ok(overview.audit.some((item) => item.action === "review-payment" && item.studentId === studentId));
  assert.ok(overview.audit.some((item) => item.action === "correct-registration" && item.studentId === studentId));

  // Restore publication so catalog default remains awaiting for this fixture book in local file store.
  const restored = await setPublication({
    actor: "recovery",
    kind: "book",
    id: "ft-book-1",
    status: "awaiting_approval",
    reason: "RBAC fixture restore awaiting approval after owner success test.",
  });
  assert.equal(restored.ok, true);
});

test("Owner recovery login route still rejects email/password and accepts token", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    VERCEL: undefined,
  });
  const state: FetchMock = { sessionVersions: new Map(), accounts: new Map() };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: ownerSessionPost } = await import("@/app/api/register/admin/session/route");
    const rejected = await ownerSessionPost(
      new Request("http://localhost/api/register/admin/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.21" }),
        body: JSON.stringify({ email: "x@example.test", password: "Password1!" }),
      }),
    );
    assert.equal(rejected.status, 401);

    const ok = await ownerSessionPost(
      new Request("http://localhost/api/register/admin/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.22" }),
        body: JSON.stringify({ token: ADMIN_TOKEN }),
      }),
    );
    assert.equal(ok.status, 200);
    const body = (await ok.json()) as { ok: boolean; role: string };
    assert.equal(body.ok, true);
    assert.equal(body.role, "owner");
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Reviewer direct API mutations remain 403 under fail-closed session auth", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_PORTAL_STORE: "file",
    VERCEL: undefined,
  });
  const state: FetchMock = {
    sessionVersions: new Map([[REVIEWER_ID, 9]]),
    accounts: new Map([
      [REVIEWER_ID, { id: REVIEWER_ID, email: "reviewer@example.test", role_name: "reviewer", active: true }],
    ]),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: publicationPost } = await import("@/app/api/learn/staff/publication/route");
    const { POST: accountsPost } = await import("@/app/api/learn/staff/accounts/route");
    const cookie = cookieHeader(REVIEWER_ID, 9);
    const pub = await publicationPost(
      new Request("http://localhost/api/learn/staff/publication", {
        method: "POST",
        headers: originHeaders({ cookie }),
        body: JSON.stringify({
          kind: "book",
          id: "ft-book-1",
          status: "published",
          reason: "Reviewer must stay denied.",
          role: "owner",
        }),
      }),
    );
    assert.equal(pub.status, 403);
    const accounts = await accountsPost(
      new Request("http://localhost/api/learn/staff/accounts", {
        method: "POST",
        headers: originHeaders({ cookie }),
        body: JSON.stringify({ email: "escalate@example.test", password: "Password1!", role: "owner" }),
      }),
    );
    assert.equal(accounts.status, 403);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("Vercel Learn staff mutation and reviewer login return 503 for rate-limit fail-closed without Redis", async () => {
  setLearnStaffRedisForTests(null);
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_LEARN_STAFF_REVIEWER_LOGIN: "1",
    TEJAS_PORTAL_STORE: "file",
    VERCEL: "1",
    UPSTASH_REDIS_REST_URL: undefined,
    UPSTASH_REDIS_REST_TOKEN: undefined,
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 3]]),
    accounts: new Map(),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { POST: publicationPost } = await import("@/app/api/learn/staff/publication/route");
    const { POST: sessionPost } = await import("@/app/api/learn/staff/session/route");
    const pub = await publicationPost(
      new Request("http://localhost/api/learn/staff/publication", {
        method: "POST",
        headers: originHeaders({ cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 3) }),
        body: JSON.stringify({
          kind: "book",
          id: "ft-book-1",
          status: "published",
          reason: "Should fail closed on Vercel rate limit.",
        }),
      }),
    );
    assert.equal(pub.status, 503);

    const login = await sessionPost(
      new Request("http://localhost/api/learn/staff/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.90" }),
        body: JSON.stringify({ email: "reviewer@example.test", password: "Password1!" }),
      }),
    );
    assert.equal(login.status, 503);
  } finally {
    restoreFetch();
    restoreEnv();
    setLearnStaffRedisForTests(undefined);
  }
});

test("parseLearnStaffRoleName rejects missing/invalid roles and never defaults to reviewer", async () => {
  const { parseLearnStaffRoleName } = await import("@/lib/registration/staff-directory");
  assert.equal(parseLearnStaffRoleName("reviewer"), "reviewer");
  assert.equal(parseLearnStaffRoleName(" Reviewer "), "reviewer");
  assert.equal(parseLearnStaffRoleName(null), null);
  assert.equal(parseLearnStaffRoleName(undefined), null);
  assert.equal(parseLearnStaffRoleName(""), null);
  assert.equal(parseLearnStaffRoleName("owner"), null);
  assert.equal(parseLearnStaffRoleName("admin"), null);
  assert.equal(parseLearnStaffRoleName("superuser"), null);
  assert.equal(parseLearnStaffRoleName(123), null);
});

test("authenticateStaff and activeStaffAccount reject invalid role_name values", async () => {
  const { hashPassword } = await import("@/lib/portal/session");
  const hashed = hashPassword("Password1!");
  const BAD_ROLE_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const NULLISH_ROLE_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
  const restoreEnv = withEnv({
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
  });
  const state: FetchMock = {
    sessionVersions: new Map(),
    accounts: new Map([
      [
        BAD_ROLE_ID,
        {
          id: BAD_ROLE_ID,
          email: "bad-role@example.test",
          role_name: "owner",
          active: true,
        },
      ],
      [
        NULLISH_ROLE_ID,
        {
          id: NULLISH_ROLE_ID,
          email: "null-role@example.test",
          role_name: "",
          active: true,
        },
      ],
    ]),
  };
  // Extend mock accounts with password material for authenticateStaff email lookup.
  (state.accounts.get(BAD_ROLE_ID) as { password_hash?: string; password_salt?: string }).password_hash = hashed.hash;
  (state.accounts.get(BAD_ROLE_ID) as { password_hash?: string; password_salt?: string }).password_salt = hashed.salt;
  (state.accounts.get(NULLISH_ROLE_ID) as { password_hash?: string; password_salt?: string }).password_hash =
    hashed.hash;
  (state.accounts.get(NULLISH_ROLE_ID) as { password_hash?: string; password_salt?: string }).password_salt =
    hashed.salt;

  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    if (url.includes("/rest/v1/tejas_learn_staff") && method === "GET") {
      if (url.includes("email=eq.")) {
        const match = url.match(/email=eq\.([^&]+)/);
        const email = match ? decodeURIComponent(match[1]) : "";
        const account = [...state.accounts.values()].find((item) => item.email === email);
        return new Response(JSON.stringify(account ? [account] : []), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url.includes("id=eq.")) {
        const match = url.match(/id=eq\.([^&]+)/);
        const id = match ? decodeURIComponent(match[1]) : "";
        const account = state.accounts.get(id);
        return new Response(JSON.stringify(account ? [account] : []), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
    }
    return new Response(JSON.stringify({ code: "PGRST205" }), { status: 404, headers: { "content-type": "application/json" } });
  }) as typeof fetch;

  try {
    const { authenticateStaff, activeStaffAccount } = await import("@/lib/registration/staff-directory");
    assert.equal(await authenticateStaff("bad-role@example.test", "Password1!"), null);
    assert.equal(await authenticateStaff("null-role@example.test", "Password1!"), null);
    assert.equal(await activeStaffAccount(BAD_ROLE_ID), null);
    assert.equal(await activeStaffAccount(NULLISH_ROLE_ID), null);

    // Owner recovery subject path remains outside activeStaffAccount UUID gate.
    assert.equal(await activeStaffAccount(STAFF_RECOVERY_SUBJECT), null);
  } finally {
    globalThis.fetch = original;
    restoreEnv();
  }
});

test("DELETE /api/learn/staff/session rejects cross-origin and still revokes same-origin", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    VERCEL: undefined,
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 12]]),
    accounts: new Map(),
  };
  const restoreFetch = installFetchMock(state);
  try {
    const { DELETE: sessionDelete } = await import("@/app/api/learn/staff/session/route");
    const cross = await sessionDelete(
      new Request("http://localhost/api/learn/staff/session", {
        method: "DELETE",
        headers: {
          origin: "https://evil.example",
          host: "localhost",
          cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 12),
        },
      }),
    );
    assert.equal(cross.status, 403);
    assert.equal(state.sessionVersions.get(STAFF_RECOVERY_SUBJECT), 12);

    const ok = await sessionDelete(
      new Request("http://localhost/api/learn/staff/session", {
        method: "DELETE",
        headers: originHeaders({ cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 12) }),
      }),
    );
    assert.equal(ok.status, 200);
    assert.equal(state.sessionVersions.get(STAFF_RECOVERY_SUBJECT), 13);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});
