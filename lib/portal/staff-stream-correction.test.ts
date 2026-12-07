import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { planStreamCorrection, type CorrectionEntitlement } from "@/lib/portal/staff-stream-correction";
import {
  buildCorrectionReference,
  correctionCapacityUnits,
  isCorrectionReference,
  maskPaymentReference,
  sanitizeCorrectionReason,
} from "@/lib/portal/stream-correction-reference";
import {
  remoteApplyStreamCorrection,
  remoteHasUnsafeLegacyCorrectionEntitlement,
} from "@/lib/portal/remote-store";
import { PortalUnavailable, supabaseRest } from "@/lib/portal/supabase-rest";
import { createSessionValue, STAFF_RECOVERY_SUBJECT } from "@/lib/registration/auth";
import { resetRateLimitBucketsForTests } from "@/lib/registration/http";
import { setLearnStaffRedisForTests } from "@/lib/registration/learn-staff-redis";
import {
  accessFor,
  applyStreamCorrection,
  correctRegistration,
  portalPersistence,
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  setPublication,
  staffStudentDetail,
  startAttempt,
  submitAttempt,
} from "@/lib/portal/store";

function ent(partial: Partial<CorrectionEntitlement>): CorrectionEntitlement {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    bookId: "mat-class-07",
    status: "verified",
    amountInr: 49,
    transactionReference: "UTR111122223333",
    note: null,
    ...partial,
  };
}

test("held SQL contracts preserve Phase 62 and disable retain RPC execution", async () => {
  const phase62 = await readFile(
    path.join(process.cwd(), "supabase/held-migrations/20261204000100_tejas_learn_correct_stream_DRAFT.sql"),
    "utf8",
  );
  const moveOnly = await readFile(
    path.join(process.cwd(), "supabase/held-migrations/20261204000200_tejas_learn_correct_stream_move_only_DRAFT.sql"),
    "utf8",
  );
  const durable = await readFile(
    path.join(process.cwd(), "supabase/migrations/20261118000200_tejas_learning_portal_durable.sql"),
    "utf8",
  );
  const lower = phase62.toLowerCase();
  const legacyStart = lower.indexOf("create or replace function public.tejas_learn_correct_registration");
  const streamStart = lower.indexOf("create or replace function public.tejas_learn_correct_stream");
  const legacy = lower.slice(legacyStart, streamStart);
  const stream = lower.slice(streamStart);

  assert.ok(legacyStart > lower.indexOf("begin;"));
  assert.ok(streamStart > legacyStart);
  assert.match(lower.trimEnd(), /commit;$/);
  assert.match(legacy, /status <> 'superseded'\s+and status <> 'unpaid'/);
  assert.ok(
    legacy.indexOf("legacy correction is unavailable unless every active entitlement is safely unpaid")
      < legacy.indexOf("update public.tejas_learn_students"),
    "the direct legacy RPC guard must run before access-affecting updates",
  );
  assert.match(legacy, /for update/);
  assert.match(stream, /payment_capacity_inr/);
  assert.match(stream, /correction_source_entitlement_id/);
  assert.match(stream, /remainingcapacityinr/);
  assert.doesNotMatch(stream, /greatest\s*\(\s*1/);
  assert.doesNotMatch(
    stream.slice(0, stream.indexOf(") returns jsonb")),
    /p_included/,
  );
  assert.match(stream, /from public\.tejas_learn_tests\s+where book_id = p_target_book/);
  assert.match(lower, /tejas_learn_entitlements_fee_49/);
  assert.doesNotMatch(lower, /drop\s+constraint\s+tejas_learn_entitlements_fee_49/);
  assert.match(durable, /constraint tejas_learn_entitlements_fee_49[\s\S]*amount_inr = 49/);
  assert.match(lower, /from public, anon, authenticated/);
  assert.match(lower, /to service_role/);
  assert.equal((lower.match(/security definer/g) ?? []).length, 2);
  assert.equal((lower.match(/set search_path = pg_catalog/g) ?? []).length, 2);
  const moveOnlyLower = moveOnly.toLowerCase();
  assert.match(moveOnlyLower, /revoke all on function public\.tejas_learn_correct_stream\([\s\S]*from public, anon, authenticated, service_role/);
  assert.match(moveOnlyLower, /create or replace function public\.tejas_learn_correct_stream_move_only/);
  assert.match(moveOnlyLower, /public\.tejas_learn_correct_stream\([\s\S]*false,/);
  assert.match(moveOnlyLower, /security definer/);
  assert.match(moveOnlyLower, /set search_path = pg_catalog/);
  assert.match(moveOnlyLower, /grant execute on function public\.tejas_learn_correct_stream_move_only\([\s\S]*to service_role/);
  assert.doesNotMatch(moveOnlyLower, /to anon|to authenticated/);
});

test("ordinary Staff browser responses and all three UI displays mask UTRs", async () => {
  const [consoleSource, paymentsRoute, detailRoute] = await Promise.all([
    readFile(path.join(process.cwd(), "app/learn/staff/staff-console.tsx"), "utf8"),
    readFile(path.join(process.cwd(), "app/api/learn/staff/payments/route.ts"), "utf8"),
    readFile(path.join(process.cwd(), "app/api/learn/staff/students/[studentId]/route.ts"), "utf8"),
  ]);
  assert.equal((consoleSource.match(/maskPaymentReference\(item\.transactionReference\)/g) ?? []).length >= 4, true);
  assert.match(consoleSource, /maskPaymentReference\(utr\)/);
  assert.doesNotMatch(consoleSource, /UTR: \$\{utr \?\? "—"\}/);
  assert.match(paymentsRoute, /transactionReference: item\.transactionReference[\s\S]*maskPaymentReference/);
  assert.match(detailRoute, /transactionReference: item\.transactionReference[\s\S]*maskPaymentReference/);
});

test("CORR reference, masking, move-only capacity and reason helpers follow the durable contract", () => {
  const reference = buildCorrectionReference("123e4567-e89b-12d3-a456-426614174000");
  assert.equal(reference, "CORR-123e4567e89b12d3a456426614174000");
  assert.equal(reference.length >= 6 && reference.length <= 80, true);
  assert.equal(isCorrectionReference(reference), true);
  assert.equal(isCorrectionReference("UTR111122223333"), false);
  assert.equal(maskPaymentReference("ABCD123456"), "••••3456");
  assert.equal(maskPaymentReference(reference), "CORR-••••");
  assert.equal(maskPaymentReference("AB12"), "••••");
  assert.equal(maskPaymentReference("UTR111122223333"), "••••3333");
  for (const sourceReference of ["AB12", "UTR111122223333", reference]) {
    const audit = JSON.stringify({
      action: "correct-stream",
      after: { sourceReferenceMasked: maskPaymentReference(sourceReference) },
    });
    assert.equal(audit.includes(sourceReference), false);
  }
  for (const [amount, expected] of [[0, 0], [1, 0], [48, 0], [48.99, 0], [49, 1], [98, 1]] as const) {
    assert.equal(correctionCapacityUnits(amount), expected, `₹${amount} capacity`);
  }
  assert.equal(sanitizeCorrectionReason(` \u0000Owner confirmed.${"x".repeat(600)}`).length, 500);
});

test("planner rejects every sub-₹49 verified source boundary", () => {
  for (const amountInr of [0, 1, 48, 48.99]) {
    const source = ent({ amountInr });
    const result = planStreamCorrection({
      targetBookId: "eng-class-07",
      entitlements: [source],
      sourceEntitlementId: source.id,
      keepOriginal: false,
    });
    assert.equal(result.ok, false, `₹${amountInr} must not fund access`);
    if (!result.ok) assert.match(result.error, /less than ₹49/);
  }
});

test("planner refuses unsafe, duplicate, implicit, and ineligible sources", () => {
  const source = ent({});
  const base = { sourceEntitlementId: source.id, keepOriginal: false };
  assert.equal(planStreamCorrection({ targetBookId: null, entitlements: [source], ...base }).ok, false);
  const already = planStreamCorrection({ targetBookId: "mat-class-07", entitlements: [source], ...base });
  assert.equal(already.ok, false);
  const pending = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [source, ent({ id: "22222222-2222-4222-8222-222222222222", bookId: "eng-class-07", status: "reported", transactionReference: "UTR222222" })],
    ...base,
  });
  assert.equal(pending.ok, false);
  assert.equal(planStreamCorrection({ targetBookId: "eng-class-07", entitlements: [source], sourceEntitlementId: "", keepOriginal: false }).ok, false);
  assert.equal(planStreamCorrection({ targetBookId: "eng-class-07", entitlements: [source], sourceEntitlementId: "other-student", keepOriginal: false }).ok, false);
  const unverified = ent({ status: "reported" });
  assert.equal(planStreamCorrection({ targetBookId: "eng-class-07", entitlements: [unverified], sourceEntitlementId: unverified.id, keepOriginal: false }).ok, false);
  const correction = ent({ transactionReference: buildCorrectionReference("33333333-3333-4333-8333-333333333333") });
  assert.equal(planStreamCorrection({ targetBookId: "eng-class-07", entitlements: [correction], sourceEntitlementId: correction.id, keepOriginal: false }).ok, false);
});

test("planner allows one exact ₹49 move, rejects retain, and rejects unverified ₹98", () => {
  const source49 = ent({});
  const blocked = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [source49],
    sourceEntitlementId: source49.id,
    keepOriginal: true,
  });
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.match(blocked.error, /retain mode is disabled/i);
  const moved = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [source49],
    sourceEntitlementId: source49.id,
    keepOriginal: false,
  });
  assert.equal(moved.ok, true);
  if (moved.ok) assert.equal(moved.consumedUnitsAfter, 1);

  const source98 = ent({ amountInr: 49, paymentCapacityInr: 98 });
  const retained98 = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [source98],
    sourceEntitlementId: source98.id,
    keepOriginal: true,
  });
  assert.equal(retained98.ok, false);
  if (!retained98.ok) assert.match(retained98.error, /retain mode is disabled/i);
  const moved98 = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [source98],
    sourceEntitlementId: source98.id,
    keepOriginal: false,
  });
  assert.equal(moved98.ok, false);
  if (!moved98.ok) assert.match(moved98.error, /ambiguous/);
});

test("remote correction uses one atomic RPC and fails closed when the RPC is missing", async () => {
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    fetch: globalThis.fetch,
  };
  process.env.SUPABASE_URL = "https://exampleproject.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "s".repeat(24);
  const requests: { url: string; body: Record<string, unknown> }[] = [];
  try {
    globalThis.fetch = async (input, init) => {
      requests.push({
        url: String(input),
        body: JSON.parse(String(init?.body)) as Record<string, unknown>,
      });
      return new Response(JSON.stringify({ grantedBookId: "eng-class-07", sourceBookId: "mat-class-07" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };
    const saved = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "11111111-1111-4111-8111-111111111111",
      sourceEntitlementId: "22222222-2222-4222-8222-222222222222",
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: false,
      reason: "Owner confirmed the corrected stream with the parent.",
    });
    assert.equal(saved.ok, true);
    assert.equal(requests.length, 1);
    assert.match(requests[0].url, /\/rest\/v1\/rpc\/tejas_learn_correct_stream_move_only$/);
    assert.equal(requests[0].body.p_source_entitlement, "22222222-2222-4222-8222-222222222222");
    assert.equal("p_included" in requests[0].body, false);
    assert.equal("p_keep_original" in requests[0].body, false);

    const retained = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "11111111-1111-4111-8111-111111111111",
      sourceEntitlementId: "22222222-2222-4222-8222-222222222222",
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: true,
      reason: "A stale retain request must fail before any RPC.",
    });
    assert.equal(retained.ok, false);
    if (!retained.ok) assert.match(retained.error, /retain mode is disabled/i);
    assert.equal(requests.length, 1);

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ code: "PGRST202", message: "function not found" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    await assert.rejects(
      remoteApplyStreamCorrection({
        actor: "owner",
        studentId: "11111111-1111-4111-8111-111111111111",
        sourceEntitlementId: "22222222-2222-4222-8222-222222222222",
        toStream: "english",
        toClass: 7,
        targetBookId: "eng-class-07",
        keepOriginal: false,
        reason: "Owner confirmed the corrected stream with the parent.",
      }),
      PortalUnavailable,
    );
  } finally {
    globalThis.fetch = previous.fetch;
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  }
});

test("mocked RPC fetch timeout becomes PortalUnavailable and the correction route returns HTTP 503", { timeout: 2_000 }, async () => {
  const studentId = "65000000-0000-4000-8000-000000000001";
  const sourceEntitlementId = "65100000-0000-4000-8000-000000000001";
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    token: process.env.TEJAS_ADMIN_TOKEN,
    store: process.env.TEJAS_PORTAL_STORE,
    vercel: process.env.VERCEL,
    fetch: globalThis.fetch,
  };
  const timeoutError = () => new DOMException("The operation was aborted due to timeout", "TimeoutError");
  process.env.SUPABASE_URL = "https://exampleproject.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "s".repeat(24);
  process.env.TEJAS_ADMIN_TOKEN = "local-timeout-test-token";
  delete process.env.TEJAS_PORTAL_STORE;
  delete process.env.VERCEL;
  setLearnStaffRedisForTests(null);
  resetRateLimitBucketsForTests();
  try {
    assert.equal(portalPersistence(), "remote");
    const directCalls: string[] = [];
    globalThis.fetch = async (input) => {
      const url = String(input);
      directCalls.push(url);
      assert.equal(new URL(url).hostname, "exampleproject.supabase.co");
      const error = timeoutError();
      assert.equal(error.name, "TimeoutError");
      throw error;
    };
    const started = Date.now();
    await assert.rejects(
      supabaseRest("/rest/v1/rpc/tejas_learn_correct_stream_move_only", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}",
      }),
      (error: unknown) => error instanceof PortalUnavailable && error.name === "PortalUnavailable",
    );
    assert.ok(Date.now() - started < 1_000);
    assert.equal(directCalls.length, 1);
    assert.match(directCalls[0], /\/rest\/v1\/rpc\/tejas_learn_correct_stream_move_only$/);

    const calls: { url: string; method: string }[] = [];
    let rpcAttempted = false;
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      assert.equal(new URL(url).hostname, "exampleproject.supabase.co");
      assert.ok(init?.signal instanceof AbortSignal);
      assert.equal(init.signal.aborted, false);
      calls.push({ url, method });
      if (url.includes("/rest/v1/rpc/tejas_learn_correct_stream_move_only")) {
        rpcAttempted = true;
        throw timeoutError();
      }
      assert.equal(method, "GET");
      if (url.includes("/rest/v1/tejas_staff_sessions")) {
        return new Response(JSON.stringify([{ session_version: 3 }]), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url.includes("/rest/v1/tejas_learn_students")) {
        return new Response(
          JSON.stringify([
            {
              id: studentId,
              full_name: "Timeout Fixture",
              parent_name: "Fixture Parent",
              mobile: "9812345600",
              email: "timeout-fixture@example.test",
              school_name: "Fixture School",
              password_hash: "x",
              password_salt: "y",
              stream_id: "mathematics",
              class_level: 7,
              session_version: 1,
              created_at: "2026-01-01T00:00:00.000Z",
            },
          ]),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      }
      throw new Error("unexpected read");
    };

    const { POST } = await import("@/app/api/learn/staff/stream-correction/route");
    const response = await POST(
      new Request("http://localhost/api/learn/staff/stream-correction", {
        method: "POST",
        headers: {
          host: "localhost",
          origin: "http://localhost",
          "content-type": "application/json",
          cookie: `tejas_staff=${createSessionValue(STAFF_RECOVERY_SUBJECT, 3)}`,
        },
        body: JSON.stringify({
          studentId,
          sourceEntitlementId,
          newStreamId: "english",
          newClassLevel: 7,
          keepOriginal: false,
          reason: "Owner confirmed the corrected stream with the parent.",
        }),
      }),
    );
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), {
      ok: false,
      error: "The correction is temporarily unavailable.",
    });
    assert.equal(rpcAttempted, true);
    const rpcCalls = calls.filter((call) => call.url.includes("/rest/v1/rpc/tejas_learn_correct_stream_move_only"));
    assert.equal(rpcCalls.length, 1);
    assert.equal(rpcCalls[0]?.method, "POST");
    assert.equal(
      calls.some((call) => call.url.includes("tejas_learn_entitlements") || call.url.includes("tejas_learn_audit")),
      false,
    );
    assert.equal(
      calls.filter((call) => call.method !== "GET" && !call.url.includes("tejas_learn_correct_stream_move_only")).length,
      0,
    );
  } finally {
    globalThis.fetch = previous.fetch;
    setLearnStaffRedisForTests(undefined);
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
    if (previous.token === undefined) delete process.env.TEJAS_ADMIN_TOKEN;
    else process.env.TEJAS_ADMIN_TOKEN = previous.token;
    if (previous.store === undefined) delete process.env.TEJAS_PORTAL_STORE;
    else process.env.TEJAS_PORTAL_STORE = previous.store;
    if (previous.vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous.vercel;
  }
});

const LOCAL_REVIEWER_ID = "11111111-1111-4111-8111-111111111111";

function localCorrectionRequest(body: unknown, cookie?: string): Request {
  const headers: Record<string, string> = {
    host: "localhost",
    origin: "http://localhost",
    "content-type": "application/json",
  };
  if (cookie) headers.cookie = cookie;
  return new Request("http://localhost/api/learn/staff/stream-correction", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

async function withIsolatedFetch(
  impl: typeof fetch,
  work: () => Promise<void>,
): Promise<void> {
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    token: process.env.TEJAS_ADMIN_TOKEN,
    store: process.env.TEJAS_PORTAL_STORE,
    vercel: process.env.VERCEL,
    fetch: globalThis.fetch,
  };
  process.env.SUPABASE_URL = "https://exampleproject.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "s".repeat(24);
  process.env.TEJAS_ADMIN_TOKEN = "local-route-test-token";
  delete process.env.TEJAS_PORTAL_STORE;
  delete process.env.VERCEL;
  setLearnStaffRedisForTests(null);
  resetRateLimitBucketsForTests();
  globalThis.fetch = impl;
  try {
    await work();
  } finally {
    globalThis.fetch = previous.fetch;
    setLearnStaffRedisForTests(undefined);
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
    if (previous.token === undefined) delete process.env.TEJAS_ADMIN_TOKEN;
    else process.env.TEJAS_ADMIN_TOKEN = previous.token;
    if (previous.store === undefined) delete process.env.TEJAS_PORTAL_STORE;
    else process.env.TEJAS_PORTAL_STORE = previous.store;
    if (previous.vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous.vercel;
  }
}

test("local route rejects a missing staff session before any correction request", async () => {
  const calls: string[] = [];
  await withIsolatedFetch(async (input) => {
    calls.push(String(input));
    throw new Error("unauthenticated correction must not call fetch");
  }, async () => {
    const { POST } = await import("@/app/api/learn/staff/stream-correction/route");
    const response = await POST(localCorrectionRequest({ role: "owner" }));
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { ok: false, error: "Staff sign-in is required." });
    assert.equal(calls.length, 0);
  });
});

test("local route rejects a reviewer before any correction request", async () => {
  const calls: string[] = [];
  await withIsolatedFetch(async (input) => {
    const url = String(input);
    calls.push(url);
    assert.equal(new URL(url).hostname, "exampleproject.supabase.co");
    if (url.includes("/rest/v1/tejas_staff_sessions")) {
      return new Response(JSON.stringify([{ session_version: 4 }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/rest/v1/tejas_learn_staff")) {
      return new Response(
        JSON.stringify([{ id: LOCAL_REVIEWER_ID, email: "reviewer@example.test", role_name: "reviewer", active: true }]),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    throw new Error("reviewer rejection must not continue into correction storage");
  }, async () => {
    const { POST } = await import("@/app/api/learn/staff/stream-correction/route");
    const response = await POST(
      localCorrectionRequest(
        {
          studentId: "65000000-0000-4000-8000-000000000001",
          sourceEntitlementId: "65100000-0000-4000-8000-000000000001",
          newStreamId: "english",
          newClassLevel: 7,
          keepOriginal: false,
          reason: "A reviewer cannot move a payment.",
          role: "owner",
        },
        `tejas_staff=${createSessionValue(LOCAL_REVIEWER_ID, 4)}`,
      ),
    );
    assert.equal(response.status, 403);
    assert.deepEqual(await response.json(), { ok: false, error: "You do not have permission for this action." });
    assert.equal(calls.some((url) => url.includes("/rest/v1/rpc/") || url.includes("tejas_learn_entitlements") || url.includes("tejas_learn_audit")), false);
  });
});

test("local route rejects retain before any correction RPC or storage request", async () => {
  const calls: string[] = [];
  await withIsolatedFetch(async (input) => {
    const url = String(input);
    calls.push(url);
    assert.equal(new URL(url).hostname, "exampleproject.supabase.co");
    if (url.includes("/rest/v1/tejas_staff_sessions")) {
      return new Response(JSON.stringify([{ session_version: 3 }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    throw new Error("retain rejection must not read or write correction records");
  }, async () => {
    const { POST } = await import("@/app/api/learn/staff/stream-correction/route");
    const cookie = `tejas_staff=${createSessionValue(STAFF_RECOVERY_SUBJECT, 3)}`;
    for (const keepOriginal of [true, undefined]) {
      const response = await POST(
        localCorrectionRequest(
          {
            studentId: "65000000-0000-4000-8000-000000000001",
            sourceEntitlementId: "65100000-0000-4000-8000-000000000001",
            newStreamId: "english",
            newClassLevel: 7,
            ...(keepOriginal === undefined ? {} : { keepOriginal }),
            reason: "Retain must stop before the correction is saved.",
          },
          cookie,
        ),
      );
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        ok: false,
        error: "Retain mode is disabled. Stream corrections must move the verified payment.",
      });
    }
    assert.equal(
      calls.some((url) => url.includes("/rest/v1/rpc/") || url.includes("tejas_learn_entitlements") || url.includes("tejas_learn_audit") || url.includes("tejas_learn_students")),
      false,
    );
  });
});

test("mocked missing correction RPC returns HTTP 503 without a second write", async () => {
  const calls: { url: string; method: string }[] = [];
  await withIsolatedFetch(async (input, init) => {
    const url = String(input);
    const method = (init?.method ?? "GET").toUpperCase();
    assert.equal(new URL(url).hostname, "exampleproject.supabase.co");
    calls.push({ url, method });
    if (url.includes("/rest/v1/tejas_staff_sessions")) {
      return new Response(JSON.stringify([{ session_version: 3 }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (url.includes("/rest/v1/tejas_learn_students")) {
      return new Response(
        JSON.stringify([{
          id: "65000000-0000-4000-8000-000000000001",
          full_name: "Failure Fixture",
          parent_name: "Fixture Parent",
          mobile: "9812345600",
          email: "failure-fixture@example.test",
          school_name: "Fixture School",
          password_hash: "x",
          password_salt: "y",
          stream_id: "mathematics",
          class_level: 7,
          session_version: 1,
          created_at: "2026-01-01T00:00:00.000Z",
        }]),
        { status: 200, headers: { "content-type": "application/json" } },
      );
    }
    if (url.includes("/rest/v1/rpc/tejas_learn_correct_stream_move_only")) {
      return new Response(JSON.stringify({ code: "PGRST202", message: "function not found" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    }
    throw new Error("missing RPC must not use another storage path");
  }, async () => {
    const { POST } = await import("@/app/api/learn/staff/stream-correction/route");
    const response = await POST(
      localCorrectionRequest(
        {
          studentId: "65000000-0000-4000-8000-000000000001",
          sourceEntitlementId: "65100000-0000-4000-8000-000000000001",
          newStreamId: "english",
          newClassLevel: 7,
          keepOriginal: false,
          reason: "Owner confirmed the corrected stream with the parent.",
        },
        `tejas_staff=${createSessionValue(STAFF_RECOVERY_SUBJECT, 3)}`,
      ),
    );
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, error: "The correction is temporarily unavailable." });
    const rpcCalls = calls.filter((call) => call.url.includes("/rest/v1/rpc/tejas_learn_correct_stream_move_only"));
    assert.equal(rpcCalls.length, 1);
    assert.equal(rpcCalls[0]?.method, "POST");
    assert.equal(calls.some((call) => call.url.includes("tejas_learn_entitlements") || call.url.includes("tejas_learn_audit")), false);
    assert.equal(calls.filter((call) => call.method !== "GET" && !call.url.includes("tejas_learn_correct_stream_move_only")).length, 0);
  });
});

async function withPortalFile<T>(work: (dir: string) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-correction-"));
  const previous = {
    store: process.env.TEJAS_PORTAL_STORE,
    dir: process.env.TEJAS_PORTAL_DATA_DIR,
    vercel: process.env.VERCEL,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
  };
  process.env.TEJAS_PORTAL_STORE = "file";
  process.env.TEJAS_PORTAL_DATA_DIR = dir;
  delete process.env.VERCEL;
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  try {
    assert.equal(portalPersistence(), "file");
    return await work(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
    if (previous.store === undefined) delete process.env.TEJAS_PORTAL_STORE;
    else process.env.TEJAS_PORTAL_STORE = previous.store;
    if (previous.dir === undefined) delete process.env.TEJAS_PORTAL_DATA_DIR;
    else process.env.TEJAS_PORTAL_DATA_DIR = previous.dir;
    if (previous.vercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous.vercel;
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  }
}

async function paidStudent(email: string, mobile: string) {
  const created = await registerStudent({
    fullName: "Correction Student",
    parentName: "Correction Parent",
    mobile,
    email,
    schoolName: "Correction School",
    password: "password12",
    streamId: "mathematics",
    classLevel: 7,
  });
  assert.equal(created.ok, true);
  if (!created.ok) throw new Error("register failed");
  assert.equal((await reportPayment(created.student.id, `UTR${mobile}`, ["mathematics"])).ok, true);
  assert.equal(
    (await reviewPayment({ actor: "owner", studentId: created.student.id, bookId: "mat-class-07", decision: "verified", note: "Credit matched." })).ok,
    true,
  );
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "mat-class-07", status: "published", reason: "Correction test setup." })).ok, true);
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "eng-class-07", status: "published", reason: "Correction test setup." })).ok, true);
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) throw new Error("student missing");
  return student;
}

async function verifiedSourceId(studentId: string): Promise<string> {
  const detail = await staffStudentDetail(studentId);
  const source = detail?.entitlements.find(
    (item) => item.status === "verified" && !isCorrectionReference(item.transactionReference),
  );
  assert.ok(source);
  return source.id;
}

async function setFileEntitlementStatus(dir: string, studentId: string, status: string): Promise<void> {
  const file = path.join(dir, "portal.json");
  const database = JSON.parse(await readFile(file, "utf8")) as {
    entitlements: { studentId: string; status: string }[];
  };
  const entitlement = database.entitlements.find((item) => item.studentId === studentId);
  assert.ok(entitlement);
  entitlement.status = status;
  await writeFile(file, JSON.stringify(database));
}

test("store rejects stale retain requests without mutating access, attempts, or audit", async () => {
  await withPortalFile(async (dir) => {
    const student = await paidStudent("retain@example.test", "9812345620");
    const sourceEntitlementId = await verifiedSourceId(student.id);
    assert.equal((await setPublication({ actor: "owner", kind: "test", id: "mat-c07-mt01", status: "published", reason: "Correction test setup." })).ok, true);
    const attempt = await startAttempt(student, "mat-c07-mt01");
    assert.equal(attempt.ok, true);
    if (attempt.ok) assert.equal((await submitAttempt(student, attempt.attemptId, {})).ok, true);
    const before = await readFile(path.join(dir, "portal.json"), "utf8");

    const blocked = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId,
      newStreamId: "english",
      keepOriginal: true,
      reason: "Parent confirmed English was intended at admission.",
    });
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.match(blocked.error, /retain mode is disabled/i);
    assert.equal(await readFile(path.join(dir, "portal.json"), "utf8"), before);

    const refreshed = await readStudent(student.id);
    assert.ok(refreshed);
    if (!refreshed) throw new Error("student missing after rejected retain");
    assert.equal(refreshed.streamId, "mathematics");
    assert.equal((await accessFor(refreshed, "eng-class-07")).ok, false);
    assert.equal((await accessFor(refreshed, "mat-class-07")).ok, true);

    const detail = await staffStudentDetail(student.id);
    assert.equal(detail?.attempts.length, 1);
    assert.equal(detail?.entitlements.filter((item) => item.status === "verified").length, 1);
    assert.equal(detail?.audit.some((item) => item.action === "correct-stream"), false);
    const source = detail?.entitlements.find((item) => item.bookId === "mat-class-07");
    assert.equal(source?.transactionReference, "UTR9812345620");
    assert.equal(source?.amountInr, 49);
    assert.equal(source?.status, "verified");
  });
});

test("move mode: only the source book is superseded; history stays auditable", async () => {
  await withPortalFile(async (dir) => {
    const student = await paidStudent("move@example.test", "9812345621");
    const sourceEntitlementId = await verifiedSourceId(student.id);
    const fixed = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId,
      newStreamId: "english",
      keepOriginal: false,
      reason: "Owner confirmed the payment should move to English.",
    });
    assert.equal(fixed.ok, true);
    const refreshed = await readStudent(student.id);
    assert.ok(refreshed);
    if (!refreshed) return;
    assert.equal((await accessFor(refreshed, "eng-class-07")).ok, true);
    assert.equal((await accessFor(refreshed, "mat-class-07")).ok, false);
    const detail = await staffStudentDetail(student.id);
    assert.deepEqual(
      detail?.entitlements.map((item) => item.bookId),
      ["eng-class-07"],
    );
    assert.equal(detail?.audit.some((item) => item.action === "correct-stream"), true);
    const raw = await readFile(path.join(dir, "portal.json"), "utf8");
    const database = JSON.parse(raw) as {
      audit: { action: string; after: Record<string, unknown> }[];
    };
    const audit = database.audit.find((item) => item.action === "correct-stream");
    assert.ok(audit);
    assert.equal(audit.after.keepOriginal, false);
    assert.equal(audit.after.capacityUnits, 1);
    assert.equal(audit.after.consumedUnitsAfter, 1);
    assert.equal(audit.after.sourceReferenceMasked, "••••5621");
    assert.equal(JSON.stringify(audit).includes("UTR9812345621"), false);
    const stored = JSON.parse(raw) as {
      entitlements: { studentId: string; status: string; bookId: string }[];
      audit: { action: string }[];
    };
    const rows = stored.entitlements.filter((item) => item.studentId === student.id);
    assert.equal(rows.filter((item) => item.status === "verified" && item.bookId === "eng-class-07").length, 1);
    assert.equal(rows.filter((item) => item.status === "superseded" && item.bookId === "mat-class-07").length, 1);
    assert.equal(stored.audit.filter((item) => item.action === "correct-stream").length, 1);

    const duplicate = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId,
      newStreamId: "technology",
      keepOriginal: false,
      reason: "The same source payment cannot authorize a second move.",
    });
    assert.equal(duplicate.ok, false);
    if (duplicate.ok) throw new Error("duplicate move unexpectedly succeeded");
    assert.match(duplicate.error, /does not belong to this student/);
    const afterDuplicate = JSON.parse(await readFile(path.join(dir, "portal.json"), "utf8")) as {
      entitlements: { studentId: string; status: string; bookId: string }[];
      audit: { action: string }[];
    };
    const afterRows = afterDuplicate.entitlements.filter((item) => item.studentId === student.id);
    assert.equal(afterRows.filter((item) => item.status === "verified" && item.bookId === "eng-class-07").length, 1);
    assert.equal(afterRows.filter((item) => item.status === "superseded" && item.bookId === "mat-class-07").length, 1);
    assert.equal(afterRows.some((item) => item.bookId === "tech-class-07"), false);
    assert.equal(afterDuplicate.audit.filter((item) => item.action === "correct-stream").length, 1);

    const correctionGrant = detail?.entitlements.find((item) => item.bookId === "eng-class-07");
    assert.ok(correctionGrant);
    const chained = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId: correctionGrant.id,
      newStreamId: "technology",
      keepOriginal: false,
      reason: "A correction grant must never become another correction source.",
    });
    assert.equal(chained.ok, false);
    if (!chained.ok) assert.match(chained.error, /cannot be reused/);
  });
});

test("explicit source is student-bound; concurrent second use is rejected", async () => {
  await withPortalFile(async () => {
    const first = await paidStudent("first-source@example.test", "9812345624");
    const second = await paidStudent("second-source@example.test", "9812345625");
    const secondSource = await verifiedSourceId(second.id);
    const wrongStudent = await applyStreamCorrection({
      actor: "owner",
      studentId: first.id,
      sourceEntitlementId: secondSource,
      newStreamId: "english",
      keepOriginal: false,
      reason: "This other-student source must be rejected safely.",
    });
    assert.equal(wrongStudent.ok, false);

    const firstSource = await verifiedSourceId(first.id);
    const results = await Promise.all([
      applyStreamCorrection({
        actor: "owner",
        studentId: first.id,
        sourceEntitlementId: firstSource,
        newStreamId: "english",
        keepOriginal: false,
        reason: "First concurrent correction request for the student.",
      }),
      applyStreamCorrection({
        actor: "owner",
        studentId: first.id,
        sourceEntitlementId: firstSource,
        newStreamId: "technology",
        keepOriginal: false,
        reason: "Second concurrent correction request for the student.",
      }),
    ]);
    assert.equal(results.filter((item) => item.ok).length, 1);
    assert.equal(results.filter((item) => !item.ok).length, 1);
  });
});

test("store rejects short reasons, invalid classes, no-op changes, and missing sources", async () => {
  await withPortalFile(async () => {
    const student = await paidStudent("validation@example.test", "9812345627");
    const sourceEntitlementId = await verifiedSourceId(student.id);
    const short = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId,
      newStreamId: "english",
      keepOriginal: false,
      reason: "short",
    });
    assert.equal(short.ok, false);
    const invalidClass = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId,
      newStreamId: "technology",
      newClassLevel: 3,
      keepOriginal: false,
      reason: "Future Tech is not offered for this class level.",
    });
    assert.equal(invalidClass.ok, false);
    const noOp = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId,
      newStreamId: "mathematics",
      keepOriginal: false,
      reason: "The current stream and class cannot be a correction.",
    });
    assert.equal(noOp.ok, false);
    const missingSource = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId: "",
      newStreamId: "english",
      keepOriginal: false,
      reason: "A correction must always name its verified source payment.",
    });
    assert.equal(missingSource.ok, false);
  });
});

test("move mode leaves other verified paid streams untouched", async () => {
  await withPortalFile(async () => {
    const student = await paidStudent("multi-source@example.test", "9812345626");
    const mathematicsSource = await verifiedSourceId(student.id);
    assert.equal((await reportPayment(student.id, "UTRTECH9812345626", ["technology"])).ok, true);
    assert.equal(
      (await reviewPayment({
        actor: "owner",
        studentId: student.id,
        bookId: "ft-book-1",
        decision: "verified",
        note: "Independent Future Tech payment verified.",
      })).ok,
      true,
    );
    const fixed = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId: mathematicsSource,
      newStreamId: "english",
      keepOriginal: false,
      reason: "Move only the selected Mathematics payment to English.",
    });
    assert.equal(fixed.ok, true);
    const detail = await staffStudentDetail(student.id);
    assert.equal(detail?.entitlements.some((item) => item.bookId === "ft-book-1" && item.status === "verified"), true);
    assert.equal(detail?.entitlements.some((item) => item.bookId === "eng-class-07" && item.status === "verified"), true);
  });
});

test("unpaid students cannot receive a correction grant, and the legacy path is guarded for paid stream changes", async () => {
  await withPortalFile(async () => {
    const created = await registerStudent({
      fullName: "Unpaid Student",
      parentName: "Unpaid Parent",
      mobile: "9812345622",
      email: "unpaid2@example.test",
      schoolName: "Correction School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 7,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;
    const grant = await applyStreamCorrection({
      actor: "owner",
      studentId: created.student.id,
      sourceEntitlementId: "44444444-4444-4444-8444-444444444444",
      newStreamId: "english",
      keepOriginal: true,
      reason: "No payment exists to allocate here.",
    });
    assert.equal(grant.ok, false);

    // Legacy correction still works for unpaid accounts…
    const legacy = await correctRegistration({
      actor: "owner",
      studentId: created.student.id,
      streamId: "english",
      reason: "Fixing an unpaid account stream.",
    });
    assert.equal(legacy.ok, true);

    // …but a paid stream change through the legacy path is refused.
    const paid = await paidStudent("guard@example.test", "9812345623");
    const blocked = await correctRegistration({
      actor: "owner",
      studentId: paid.id,
      streamId: "english",
      reason: "Trying the legacy path on a paid account.",
    });
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.match(blocked.error, /payment-safe stream correction/);

    const classOnlyBlocked = await correctRegistration({
      actor: "owner",
      studentId: paid.id,
      classLevel: 8,
      reason: "Trying a paid class-only correction through the legacy path.",
    });
    assert.equal(classOnlyBlocked.ok, false);
    if (!classOnlyBlocked.ok) assert.match(classOnlyBlocked.error, /payment-safe stream correction/);
  });
});

test("legacy correction fails closed for every active non-unpaid or ambiguous status", async () => {
  await withPortalFile(async (dir) => {
    const created = await registerStudent({
      fullName: "Legacy Guard Student",
      parentName: "Legacy Guard Parent",
      mobile: "9812345630",
      email: "legacy-guard@example.test",
      schoolName: "Correction School",
      password: "password12",
      streamId: "mathematics",
      classLevel: 7,
    });
    assert.equal(created.ok, true);
    if (!created.ok) return;

    for (const status of ["reported", "rejected", "pending", "verified", "refunded", "inconsistent"]) {
      await setFileEntitlementStatus(dir, created.student.id, status);
      const blocked = await correctRegistration({
        actor: "owner",
        studentId: created.student.id,
        streamId: "english",
        reason: `Legacy guard must reject the ${status} state.`,
      });
      assert.equal(blocked.ok, false, `${status} must fail closed`);
      if (!blocked.ok) assert.match(blocked.error, /not safely unpaid/);
      assert.equal((await readStudent(created.student.id))?.streamId, "mathematics");
    }

    await setFileEntitlementStatus(dir, created.student.id, "unpaid");
    const allowed = await correctRegistration({
      actor: "owner",
      studentId: created.student.id,
      streamId: "english",
      reason: "An explicitly unpaid entitlement remains eligible.",
    });
    assert.equal(allowed.ok, true);
  });
});

test("remote legacy guard excludes superseded and unpaid rows, then blocks any returned state", async () => {
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    fetch: globalThis.fetch,
  };
  process.env.SUPABASE_URL = "https://exampleproject.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "s".repeat(24);
  let requestUrl = "";
  try {
    globalThis.fetch = async (input) => {
      requestUrl = String(input);
      return new Response(JSON.stringify([{ id: "unsafe-entitlement" }]), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };
    assert.equal(
      await remoteHasUnsafeLegacyCorrectionEntitlement("11111111-1111-4111-8111-111111111111"),
      true,
    );
    assert.match(requestUrl, /status=neq\.superseded&status=neq\.unpaid/);
  } finally {
    globalThis.fetch = previous.fetch;
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  }
});
