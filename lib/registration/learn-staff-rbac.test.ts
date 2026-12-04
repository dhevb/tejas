import assert from "node:assert/strict";
import test from "node:test";
import { createSessionValue, STAFF_RECOVERY_SUBJECT } from "@/lib/registration/auth";
import { resetRateLimitBucketsForTests } from "@/lib/registration/http";
import {
  overviewHasForbiddenStudentPii,
  presentStaffOverview,
  toStaffOverviewStudent,
} from "@/lib/portal/staff-dto";
import type { AuditEvent, PublicStudent } from "@/lib/portal/store";

const REVIEWER_ID = "11111111-1111-4111-8111-111111111111";
const INACTIVE_ID = "22222222-2222-4222-8222-222222222222";
const ADMIN_TOKEN = "learn-staff-rbac-token-16";

type FetchMock = {
  sessionVersions: Map<string, number>;
  accounts: Map<string, { id: string; email: string; role_name: string; active: boolean; password_hash?: string; password_salt?: string }>;
};

function installFetchMock(state: FetchMock): () => void {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    if (url.includes("/rest/v1/rpc/tejas_staff_bump_session")) {
      const body = JSON.parse(String(init?.body ?? "{}")) as { p_subject?: string };
      const subject = body.p_subject ?? "";
      const next = (state.sessionVersions.get(subject) ?? 0) + 1;
      state.sessionVersions.set(subject, next);
      return new Response(JSON.stringify(next), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (url.includes("/rest/v1/tejas_staff_sessions")) {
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

test("staff DTO strips forbidden student PII and omits students for reviewers", () => {
  const student = toStaffOverviewStudent({
    id: "s1",
    fullName: "Fixture Student",
    parentName: "Parent",
    mobile: "9876543210",
    email: "fixture@example.test",
    schoolName: "Fixture School",
    streamId: "english",
    streamName: "TEJAS English",
    classLevel: 5,
    contentQa: false,
    payment: [{ bookId: "eng-book-1", status: "verified", amountInr: 49 }],
  } as PublicStudent & { payment: { bookId: string; status: string; amountInr: number }[] });
  assert.equal("mobile" in student, false);
  assert.equal("parentName" in student, false);
  assert.equal("schoolName" in student, false);
  assert.equal("contentQa" in student, false);

  const audit: AuditEvent[] = [
    {
      id: "a1",
      at: "2026-01-01T00:00:00.000Z",
      actor: "recovery",
      action: "set-publication",
      studentId: null,
      reason: "Publish fixture",
      before: null,
      after: { status: "published" },
    },
    {
      id: "a2",
      at: "2026-01-01T00:00:00.000Z",
      actor: "recovery",
      action: "review-payment",
      studentId: "s1",
      reason: "Verify fixture",
      before: null,
      after: null,
    },
    {
      id: "a3",
      at: "2026-01-01T00:00:00.000Z",
      actor: "recovery",
      action: "create-staff",
      studentId: null,
      reason: "Create fixture",
      before: null,
      after: { email: "reviewer@example.test" },
    },
  ];
  const ownerView = presentStaffOverview(
    {
      rows: [],
      flags: [],
      students: [
        {
          id: "s1",
          fullName: "Fixture Student",
          parentName: "Parent",
          mobile: "9876543210",
          email: "fixture@example.test",
          schoolName: "Fixture School",
          streamId: "english",
          streamName: "TEJAS English",
          classLevel: 5,
          contentQa: false,
          payment: [{ bookId: "eng-book-1", status: "verified", amountInr: 49 }],
        },
      ],
      audit,
    },
    "owner",
  );
  assert.equal(ownerView.students.length, 1);
  assert.equal(overviewHasForbiddenStudentPii(ownerView), false);
  assert.equal(ownerView.audit.length, 3);

  const reviewerView = presentStaffOverview(
    {
      rows: [{ book: "Book 1" }],
      flags: [],
      students: ownerView.students.map((item) => ({
        ...item,
        parentName: "Parent",
        mobile: "9876543210",
        schoolName: "Fixture School",
        contentQa: false,
      })) as (PublicStudent & { payment: { bookId: string; status: string; amountInr: number }[] })[],
      audit,
    },
    "reviewer",
  );
  assert.deepEqual(reviewerView.students, []);
  assert.equal(reviewerView.audit.length, 1);
  assert.equal(reviewerView.audit[0]?.action, "set-publication");
  assert.deepEqual(Object.keys(reviewerView.audit[0] as object).sort(), ["action", "at", "id"]);
  assert.equal(reviewerView.paymentSummary.verified, 1);
});

test("Learn staff RBAC API matrix enforces 401/403 and preserves owner recovery", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
    TEJAS_LEARN_STAFF_REVIEWER_LOGIN: "1",
    TEJAS_PORTAL_STORE: "file",
    VERCEL_ENV: "preview",
    VERCEL: undefined,
  });
  const state: FetchMock = {
    sessionVersions: new Map([[STAFF_RECOVERY_SUBJECT, 3], [REVIEWER_ID, 5]]),
    accounts: new Map([
      [
        REVIEWER_ID,
        {
          id: REVIEWER_ID,
          email: "reviewer@example.test",
          role_name: "reviewer",
          active: true,
          password_hash: "x",
          password_salt: "y",
        },
      ],
      [
        INACTIVE_ID,
        {
          id: INACTIVE_ID,
          email: "inactive@example.test",
          role_name: "reviewer",
          active: false,
          password_hash: "x",
          password_salt: "y",
        },
      ],
    ]),
  };
  const restoreFetch = installFetchMock(state);

  const { GET: overviewGet } = await import("@/app/api/learn/staff/overview/route");
  const { POST: publicationPost } = await import("@/app/api/learn/staff/publication/route");
  const { POST: paymentPost } = await import("@/app/api/learn/staff/payment/route");
  const { POST: correctionPost } = await import("@/app/api/learn/staff/correction/route");
  const { POST: streamCorrectionPost } = await import("@/app/api/learn/staff/stream-correction/route");
  const { POST: accountsPost } = await import("@/app/api/learn/staff/accounts/route");
  const { POST: sessionPost, DELETE: sessionDelete } = await import("@/app/api/learn/staff/session/route");
  const { POST: logoutPost } = await import("@/app/api/learn/staff/logout/route");
  const { POST: ownerSessionPost } = await import("@/app/api/register/admin/session/route");

  try {
    const unauthGet = await overviewGet(new Request("http://localhost/api/learn/staff/overview"));
    assert.equal(unauthGet.status, 401);

    for (const [name, handler] of [
      ["publication", publicationPost],
      ["payment", paymentPost],
      ["correction", correctionPost],
      ["stream-correction", streamCorrectionPost],
      ["accounts", accountsPost],
    ] as const) {
      const response = await handler(
        new Request(`http://localhost/api/learn/staff/${name}`, {
          method: "POST",
          headers: originHeaders(),
          body: JSON.stringify({ role: "owner" }),
        }),
      );
      assert.equal(response.status, 401, name);
    }

    const ownerCookie = cookieHeader(STAFF_RECOVERY_SUBJECT, 3);
    const ownerOverview = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie: ownerCookie } }),
    );
    assert.equal(ownerOverview.status, 200);
    const ownerBody = (await ownerOverview.json()) as {
      ok: boolean;
      role: string;
      students: Record<string, unknown>[];
      environment: string;
    };
    assert.equal(ownerBody.ok, true);
    assert.equal(ownerBody.role, "owner");
    assert.equal(ownerBody.environment, "preview");
    assert.equal(overviewHasForbiddenStudentPii(ownerBody), false);

    const ownerPubValidation = await publicationPost(
      new Request("http://localhost/api/learn/staff/publication", {
        method: "POST",
        headers: originHeaders({ cookie: ownerCookie }),
        body: JSON.stringify({ kind: "book", id: "missing-id", status: "published", reason: "Owner validation path only." }),
      }),
    );
    assert.notEqual(ownerPubValidation.status, 401);
    assert.notEqual(ownerPubValidation.status, 403);

    const ownerStreamValidation = await streamCorrectionPost(
      new Request("http://localhost/api/learn/staff/stream-correction", {
        method: "POST",
        headers: originHeaders({ cookie: ownerCookie }),
        body: JSON.stringify({
          studentId: "s1",
          newStreamId: "english",
          keepOriginal: false,
          reason: "A source payment is mandatory for every correction.",
        }),
      }),
    );
    assert.equal(ownerStreamValidation.status, 400);
    assert.match(((await ownerStreamValidation.json()) as { error?: string }).error ?? "", /source payment/i);
    const ownerInvalidStream = await streamCorrectionPost(
      new Request("http://localhost/api/learn/staff/stream-correction", {
        method: "POST",
        headers: originHeaders({ cookie: ownerCookie }),
        body: JSON.stringify({
          studentId: "s1",
          sourceEntitlementId: "11111111-1111-4111-8111-111111111111",
          newStreamId: "science",
          keepOriginal: false,
          reason: "An invalid stream must be rejected before persistence.",
        }),
      }),
    );
    assert.equal(ownerInvalidStream.status, 400);
    assert.match(((await ownerInvalidStream.json()) as { error?: string }).error ?? "", /valid stream/i);
    const ownerStaleRetain = await streamCorrectionPost(
      new Request("http://localhost/api/learn/staff/stream-correction", {
        method: "POST",
        headers: originHeaders({ cookie: ownerCookie }),
        body: JSON.stringify({
          studentId: "s1",
          sourceEntitlementId: "11111111-1111-4111-8111-111111111111",
          newStreamId: "english",
          keepOriginal: true,
          reason: "A stale retain submission must fail before persistence.",
        }),
      }),
    );
    assert.equal(ownerStaleRetain.status, 400);
    assert.match(((await ownerStaleRetain.json()) as { error?: string }).error ?? "", /retain mode is disabled/i);

    const reviewerCookie = cookieHeader(REVIEWER_ID, 5);
    const reviewerOverview = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie: reviewerCookie } }),
    );
    assert.equal(reviewerOverview.status, 200);
    const reviewerBody = (await reviewerOverview.json()) as {
      ok: boolean;
      role: string;
      students: unknown[];
      audit: { action: string; studentId: string | null }[];
    };
    assert.equal(reviewerBody.ok, true);
    assert.equal(reviewerBody.role, "reviewer");
    assert.deepEqual(reviewerBody.students, []);
    assert.ok(
      reviewerBody.audit.every(
        (item) => item.action === "set-publication" && Object.keys(item).sort().join(",") === "action,at,id",
      ),
    );

    for (const [name, handler, body] of [
      [
        "publication",
        publicationPost,
        { kind: "book", id: "ft-book-1", status: "published", reason: "Reviewer must be denied.", role: "owner" },
      ],
      [
        "payment",
        paymentPost,
        { studentId: "s1", bookId: "ft-book-1", decision: "verified", note: "deny", role: "owner" },
      ],
      [
        "correction",
        correctionPost,
        { studentId: "s1", streamId: "english", classLevel: 6, reason: "Reviewer must be denied.", role: "owner" },
      ],
      [
        "stream-correction",
        streamCorrectionPost,
        {
          studentId: "s1",
          sourceEntitlementId: "11111111-1111-4111-8111-111111111111",
          newStreamId: "english",
          keepOriginal: false,
          reason: "Reviewer must be denied this correction.",
        },
      ],
      ["accounts", accountsPost, { email: "escalate@example.test", password: "Password1!", role: "owner" }],
    ] as const) {
      const response = await handler(
        new Request(`http://localhost/api/learn/staff/${name}`, {
          method: "POST",
          headers: originHeaders({ cookie: reviewerCookie }),
          body: JSON.stringify(body),
        }),
      );
      assert.equal(response.status, 403, name);
      const denied = (await response.json()) as { error?: string };
      assert.match(denied.error ?? "", /permission/i);
    }

    state.sessionVersions.set(INACTIVE_ID, 1);
    const inactive = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", {
        headers: { cookie: cookieHeader(INACTIVE_ID, 1) },
      }),
    );
    assert.equal(inactive.status, 401);

    const expired = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", {
        headers: { cookie: "tejas_staff=v2.recovery.3.1.forged" },
      }),
    );
    assert.equal(expired.status, 401);

    const revokedCookie = cookieHeader(REVIEWER_ID, 5);
    state.sessionVersions.set(REVIEWER_ID, 6);
    const revoked = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", { headers: { cookie: revokedCookie } }),
    );
    assert.equal(revoked.status, 401);
    state.sessionVersions.set(REVIEWER_ID, 5);

    const logout = await logoutPost(
      new Request("http://localhost/api/learn/staff/logout", {
        method: "POST",
        headers: originHeaders({ cookie: cookieHeader(REVIEWER_ID, 5) }),
        body: "{}",
      }),
    );
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get("set-cookie") ?? "", /Max-Age=0/);
    const afterLogout = await overviewGet(
      new Request("http://localhost/api/learn/staff/overview", {
        headers: { cookie: cookieHeader(REVIEWER_ID, 5) },
      }),
    );
    assert.equal(afterLogout.status, 401);

    const ownerLoginRejectedEmail = await ownerSessionPost(
      new Request("http://localhost/api/register/admin/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.10" }),
        body: JSON.stringify({ email: "reviewer@example.test", password: "Password1!" }),
      }),
    );
    assert.equal(ownerLoginRejectedEmail.status, 401);

    const ownerLoginOk = await ownerSessionPost(
      new Request("http://localhost/api/register/admin/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.11" }),
        body: JSON.stringify({ token: ADMIN_TOKEN }),
      }),
    );
    assert.equal(ownerLoginOk.status, 200);
    const ownerLoginBody = (await ownerLoginOk.json()) as { ok: boolean; role: string };
    assert.equal(ownerLoginBody.ok, true);
    assert.equal(ownerLoginBody.role, "owner");

    // Reviewer login with inactive account / bad password stays generic 401 (authenticateStaff returns null).
    const badLogin = await sessionPost(
      new Request("http://localhost/api/learn/staff/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.12" }),
        body: JSON.stringify({ email: "inactive@example.test", password: "Password1!", role: "owner" }),
      }),
    );
    assert.equal(badLogin.status, 401);
    const badBody = (await badLogin.json()) as { error?: string };
    assert.match(badBody.error ?? "", /email or password/i);

    resetRateLimitBucketsForTests();
    let limited = 0;
    for (let i = 0; i < 9; i += 1) {
      const response = await sessionPost(
        new Request("http://localhost/api/learn/staff/session", {
          method: "POST",
          headers: originHeaders({ "x-forwarded-for": "203.0.113.99" }),
          body: JSON.stringify({ email: "nobody@example.test", password: "bad-password" }),
        }),
      );
      if (response.status === 429) limited += 1;
    }
    assert.ok(limited >= 1);

    resetRateLimitBucketsForTests();
    state.sessionVersions.set(STAFF_RECOVERY_SUBJECT, 9);
    let mutLimited = 0;
    for (let i = 0; i < 31; i += 1) {
      const response = await publicationPost(
        new Request("http://localhost/api/learn/staff/publication", {
          method: "POST",
          headers: originHeaders({
            cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 9),
            "x-forwarded-for": "203.0.113.77",
          }),
          body: JSON.stringify({ kind: "book", id: "ft-book-1", status: "published", reason: "Rate limit fixture attempt." }),
        }),
      );
      if (response.status === 429) mutLimited += 1;
    }
    assert.ok(mutLimited >= 1);

    // DELETE session also clears cookie (compat path).
    state.sessionVersions.set(STAFF_RECOVERY_SUBJECT, 10);
    const deleted = await sessionDelete(
      new Request("http://localhost/api/learn/staff/session", {
        method: "DELETE",
        headers: { cookie: cookieHeader(STAFF_RECOVERY_SUBJECT, 10) },
      }),
    );
    assert.equal(deleted.status, 200);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});

test("reviewer login remains gated when activation flag is off", async () => {
  resetRateLimitBucketsForTests();
  const restoreEnv = withEnv({
    TEJAS_ADMIN_TOKEN: ADMIN_TOKEN,
    TEJAS_LEARN_STAFF_REVIEWER_LOGIN: undefined,
    SUPABASE_URL: "https://exampleproject.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(24),
  });
  const restoreFetch = installFetchMock({ sessionVersions: new Map(), accounts: new Map() });
  try {
    const { POST: sessionPost } = await import("@/app/api/learn/staff/session/route");
    const response = await sessionPost(
      new Request("http://localhost/api/learn/staff/session", {
        method: "POST",
        headers: originHeaders({ "x-forwarded-for": "203.0.113.55" }),
        body: JSON.stringify({ email: "reviewer@example.test", password: "Password1!" }),
      }),
    );
    assert.equal(response.status, 503);
  } finally {
    restoreFetch();
    restoreEnv();
    resetRateLimitBucketsForTests();
  }
});
