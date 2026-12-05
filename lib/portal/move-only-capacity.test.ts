import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import { planStreamCorrection, type CorrectionEntitlement } from "@/lib/portal/staff-stream-correction";
import { ownerVerifiedMoveCapacity } from "@/lib/portal/stream-correction-reference";
import { remoteApplyStreamCorrection } from "@/lib/portal/remote-store";
import {
  applyStreamCorrection,
  portalPersistence,
  readStudent,
  registerStudent,
  reportPayment,
  reviewPayment,
  setPublication,
  staffStudentDetail,
} from "@/lib/portal/store";

const REASON = "Owner confirmed the corrected stream with the parent.";
const VERIFIED = {
  paymentCapacityVerifiedBy: "owner",
  paymentCapacityVerifiedAt: "2026-12-06T00:00:00.000Z",
  paymentCapacityReason: "Owner verified the stored capacity before this move.",
};

function source(patch: Partial<CorrectionEntitlement> = {}): CorrectionEntitlement {
  return {
    id: "65000000-0000-4000-8000-000000000010",
    bookId: "mat-class-07",
    status: "verified",
    amountInr: 49,
    transactionReference: "BANK0001",
    note: null,
    ...patch,
  };
}

function plan(entitlements: CorrectionEntitlement[], sourceEntitlementId = entitlements[0]?.id ?? "") {
  return planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements,
    sourceEntitlementId,
    keepOriginal: false,
  });
}

async function withPortalFile<T>(work: (dir: string) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "tejas-move-only-"));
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
    fullName: "Capacity Student",
    parentName: "Capacity Parent",
    mobile,
    email,
    schoolName: "Capacity School",
    password: "password12",
    streamId: "mathematics",
    classLevel: 7,
  });
  assert.equal(created.ok, true);
  if (!created.ok) throw new Error("register failed");
  assert.equal((await reportPayment(created.student.id, `BANK${mobile}`, ["mathematics"])).ok, true);
  assert.equal(
    (await reviewPayment({
      actor: "owner",
      studentId: created.student.id,
      bookId: "mat-class-07",
      decision: "verified",
      note: "Credit matched.",
    })).ok,
    true,
  );
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "mat-class-07", status: "published", reason: "Move-only test setup." })).ok, true);
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "eng-class-07", status: "published", reason: "Move-only test setup." })).ok, true);
  assert.equal((await setPublication({ actor: "owner", kind: "book", id: "eng-class-08", status: "published", reason: "Move-only test setup." })).ok, true);
  const student = await readStudent(created.student.id);
  assert.ok(student);
  if (!student) throw new Error("student missing");
  return student;
}

async function sourceId(studentId: string): Promise<string> {
  const detail = await staffStudentDetail(studentId);
  const found = detail?.entitlements.find((item) => item.status === "verified" && item.bookId === "mat-class-07");
  assert.ok(found);
  return found.id;
}

async function database(dir: string) {
  return JSON.parse(await readFile(path.join(dir, "portal.json"), "utf8")) as {
    entitlements: {
      id: string;
      studentId: string;
      bookId: string;
      status: string;
      amountInr: number;
      paymentCapacityInr?: number | null;
      transactionReference: string | null;
      correctionMode?: string | null;
    }[];
    audit: { action: string; after?: { closedRemainderInr?: number; remainingCapacityInr?: number } }[];
  };
}

async function patchSource(dir: string, studentId: string, patch: Record<string, unknown>): Promise<void> {
  const file = path.join(dir, "portal.json");
  const parsed = JSON.parse(await readFile(file, "utf8")) as {
    entitlements: { studentId: string; status: string }[];
  };
  const entitlement = parsed.entitlements.find((item) => item.studentId === studentId && item.status === "verified");
  assert.ok(entitlement);
  Object.assign(entitlement, patch);
  await writeFile(file, JSON.stringify(parsed));
}

function move(studentId: string, sourceEntitlementId: string, classLevel = 7) {
  return applyStreamCorrection({
    actor: "owner",
    studentId,
    sourceEntitlementId,
    newStreamId: "english",
    newClassLevel: classLevel,
    keepOriginal: false,
    reason: REASON,
  });
}

test("exact ₹49 and verified ₹98 are one move; every other amount is rejected", () => {
  const accepted49 = ownerVerifiedMoveCapacity(source());
  assert.equal(accepted49.ok, true);
  if (accepted49.ok) {
    assert.equal(accepted49.capacityUnits, 1);
    assert.equal(accepted49.closedRemainderInr, 0);
  }
  const accepted98 = ownerVerifiedMoveCapacity(source({ paymentCapacityInr: 98, ...VERIFIED }));
  assert.equal(accepted98.ok, true);
  if (accepted98.ok) {
    assert.equal(accepted98.capacityUnits, 1);
    assert.equal(accepted98.closedRemainderInr, 49);
  }
  assert.equal(plan([source()]).ok, true);
  const verified98 = plan([source({ paymentCapacityInr: 98, ...VERIFIED })]);
  assert.equal(verified98.ok, true);
  if (verified98.ok) {
    assert.equal(verified98.capacityUnits, 1);
    assert.equal(verified98.closedRemainderInr, 49);
  }

  for (const amount of [50, 97, 100, 196]) {
    const decision = ownerVerifiedMoveCapacity(source({ amountInr: amount, paymentCapacityInr: amount, ...VERIFIED }));
    assert.equal(decision.ok, false, `₹${amount} must be rejected`);
    if (!decision.ok) assert.equal(decision.reason, "ambiguous");
    const planned = plan([source({ amountInr: amount, paymentCapacityInr: amount, ...VERIFIED })]);
    assert.equal(planned.ok, false);
    if (!planned.ok) {
      assert.match(planned.error, /ambiguous/);
      assert.doesNotMatch(planned.error, /BANK0001|₹50|₹97|₹100|₹196/);
    }
  }
  for (const amount of [0, 1, 48, 48.99]) {
    const decision = ownerVerifiedMoveCapacity(source({ amountInr: amount, paymentCapacityInr: amount }));
    assert.equal(decision.ok, false);
    if (!decision.ok) assert.equal(decision.reason, "insufficient");
    const planned = plan([source({ amountInr: amount, paymentCapacityInr: amount })]);
    assert.equal(planned.ok, false);
    if (!planned.ok) assert.match(planned.error, /less than ₹49/);
  }
  const unverified = plan([source({ paymentCapacityInr: 98 })]);
  assert.equal(unverified.ok, false);
  if (!unverified.ok) assert.match(unverified.error, /ambiguous/);
  const shortReason = plan([source({
    paymentCapacityInr: 98,
    paymentCapacityVerifiedBy: "owner",
    paymentCapacityVerifiedAt: "2026-12-06T00:00:00.000Z",
    paymentCapacityReason: "too short",
  })]);
  assert.equal(shortReason.ok, false);
});

test("retain, duplicate citation, reused grant and missing payment are rejected", () => {
  const retained = planStreamCorrection({
    targetBookId: "eng-class-07",
    entitlements: [source()],
    sourceEntitlementId: source().id,
    keepOriginal: true,
  });
  assert.equal(retained.ok, false);
  if (!retained.ok) assert.match(retained.error, /retain mode is disabled/i);

  const missing = plan([source({ transactionReference: null })]);
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.match(missing.error, /no verified payment reference/);

  const reused = plan([source({ transactionReference: "CORR-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" })]);
  assert.equal(reused.ok, false);
  if (!reused.ok) assert.match(reused.error, /cannot be reused/);

  const original = source();
  const grant: CorrectionEntitlement = {
    id: "65000000-0000-4000-8000-000000000011",
    bookId: "eng-class-08",
    status: "verified",
    amountInr: 49,
    paymentCapacityInr: 49,
    transactionReference: "CORR-bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    correctionSourceEntitlementId: original.id,
    note: null,
  };
  const allocated = plan([original, grant], original.id);
  assert.equal(allocated.ok, false);
  if (!allocated.ok) assert.match(allocated.error, /already been allocated/);
});

test("file store grants one book for ₹49 and for verified ₹98, and rejects the rest", async () => {
  await withPortalFile(async (dir) => {
    const student = await paidStudent("capacity49@example.com", "9810000049");
    const id = await sourceId(student.id);
    const moved = await move(student.id, id);
    assert.equal(moved.ok, true);
    const after = await database(dir);
    const own = after.entitlements.filter((item) => item.studentId === student.id);
    const verified = own.filter((item) => item.status === "verified");
    assert.equal(verified.length, 1);
    assert.equal(verified[0]?.bookId, "eng-class-07");
    assert.equal(verified[0]?.amountInr, 49);
    assert.equal(verified[0]?.correctionMode, "move");
    assert.equal(own.filter((item) => item.status === "superseded").length, 1);
    const audit = after.audit.filter((item) => item.action === "correct-stream").at(-1);
    assert.equal(audit?.after?.closedRemainderInr, 0);
    assert.equal(audit?.after?.remainingCapacityInr, 0);
    const again = await move(student.id, id, 8);
    assert.equal(again.ok, false);
    if (!again.ok) assert.doesNotMatch(again.error, /9810000049|BANK9810000049/);
    const grantMove = await move(student.id, verified[0].id, 8);
    assert.equal(grantMove.ok, false);
    if (!grantMove.ok) assert.match(grantMove.error, /cannot be reused|not verified|does not belong/);
  });

  await withPortalFile(async (dir) => {
    const student = await paidStudent("capacity98@example.com", "9810000098");
    await patchSource(dir, student.id, { paymentCapacityInr: 98, ...VERIFIED });
    const id = await sourceId(student.id);
    const moved = await move(student.id, id);
    assert.equal(moved.ok, true);
    const after = await database(dir);
    const own = after.entitlements.filter((item) => item.studentId === student.id);
    const verified = own.filter((item) => item.status === "verified");
    assert.equal(verified.length, 1);
    assert.equal(verified[0]?.amountInr, 49);
    assert.equal(own.filter((item) => item.bookId !== "mat-class-07" && item.bookId !== "eng-class-07").length, 0);
    const audit = after.audit.filter((item) => item.action === "correct-stream").at(-1);
    assert.equal(audit?.after?.closedRemainderInr, 49);
    assert.equal(audit?.after?.remainingCapacityInr, 0);
    const remainder = await move(student.id, id, 8);
    assert.equal(remainder.ok, false);
    const still = await database(dir);
    assert.equal(still.entitlements.filter((item) => item.studentId === student.id && item.status === "verified").length, 1);
  });

  await withPortalFile(async (dir) => {
    const student = await paidStudent("capacitybad@example.com", "9810000100");
    await patchSource(dir, student.id, { paymentCapacityInr: 98 });
    const unverified = await move(student.id, await sourceId(student.id));
    assert.equal(unverified.ok, false);
    if (!unverified.ok) assert.match(unverified.error, /ambiguous/);
    await patchSource(dir, student.id, { paymentCapacityInr: 100, amountInr: 100 });
    const ambiguous = await move(student.id, await sourceId(student.id));
    assert.equal(ambiguous.ok, false);
    if (!ambiguous.ok) assert.match(ambiguous.error, /ambiguous/);
    await patchSource(dir, student.id, { paymentCapacityInr: 40, amountInr: 40 });
    const small = await move(student.id, await sourceId(student.id));
    assert.equal(small.ok, false);
    if (!small.ok) assert.match(small.error, /less than ₹49/);
    const retained = await applyStreamCorrection({
      actor: "owner",
      studentId: student.id,
      sourceEntitlementId: await sourceId(student.id),
      newStreamId: "english",
      newClassLevel: 7,
      keepOriginal: true,
      reason: REASON,
    });
    assert.equal(retained.ok, false);
    if (!retained.ok) assert.match(retained.error, /retain mode is disabled/i);
    const after = await database(dir);
    assert.equal(after.entitlements.filter((item) => item.studentId === student.id && item.status === "verified" && item.bookId === "eng-class-07").length, 0);
  });
});

test("concurrent file-store moves create only one grant", async () => {
  await withPortalFile(async (dir) => {
    const student = await paidStudent("capacityrace@example.com", "9810000200");
    const id = await sourceId(student.id);
    const [first, second] = await Promise.all([move(student.id, id, 7), move(student.id, id, 8)]);
    const successes = [first, second].filter((item) => item.ok);
    assert.equal(successes.length, 1);
    const after = await database(dir);
    const own = after.entitlements.filter((item) => item.studentId === student.id);
    assert.equal(own.filter((item) => item.status === "verified").length, 1);
    assert.equal(own.filter((item) => item.transactionReference?.startsWith("CORR-")).length, 1);
  });
});

test("remote caller uses the same acceptance rule before the SQL call and maps errors safely", async () => {
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    fetch: globalThis.fetch,
  };
  process.env.SUPABASE_URL = "https://exampleproject.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "s".repeat(24);
  const calls: string[] = [];
  try {
    globalThis.fetch = async (input) => {
      calls.push(String(input));
      throw new Error("SQL must not be called");
    };
    const rejectedAmounts = [50, 97, 100, 196, 48, 0];
    for (const amount of rejectedAmounts) {
      calls.length = 0;
      const result = await remoteApplyStreamCorrection({
        actor: "owner",
        studentId: "65000000-0000-4000-8000-000000000001",
        sourceEntitlementId: source().id,
        toStream: "english",
        toClass: 7,
        targetBookId: "eng-class-07",
        keepOriginal: false,
        reason: REASON,
        entitlements: [source({ amountInr: amount, paymentCapacityInr: amount, ...VERIFIED })],
      });
      assert.equal(result.ok, false, `remote ₹${amount}`);
      assert.equal(calls.length, 0);
      if (!result.ok) assert.doesNotMatch(result.error, /BANK0001|9988776655/);
    }
    calls.length = 0;
    const unverified = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "65000000-0000-4000-8000-000000000001",
      sourceEntitlementId: source().id,
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: false,
      reason: REASON,
      entitlements: [source({ paymentCapacityInr: 98 })],
    });
    assert.equal(unverified.ok, false);
    assert.equal(calls.length, 0);
    const retained = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "65000000-0000-4000-8000-000000000001",
      sourceEntitlementId: source().id,
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: true,
      reason: REASON,
      entitlements: [source()],
    });
    assert.equal(retained.ok, false);
    if (!retained.ok) assert.match(retained.error, /retain mode is disabled/i);
    assert.equal(calls.length, 0);

    const filePlan = plan([source()]);
    const remotePlan = plan([source()]);
    assert.deepEqual(filePlan, remotePlan);

    globalThis.fetch = async (input) => {
      calls.push(String(input));
      return new Response(JSON.stringify({ grantedBookId: "eng-class-07", sourceBookId: "mat-class-07" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };
    for (const row of [source(), source({ paymentCapacityInr: 98, ...VERIFIED })]) {
      calls.length = 0;
      const accepted = await remoteApplyStreamCorrection({
        actor: "owner",
        studentId: "65000000-0000-4000-8000-000000000001",
        sourceEntitlementId: row.id,
        toStream: "english",
        toClass: 7,
        targetBookId: "eng-class-07",
        keepOriginal: false,
        reason: REASON,
        entitlements: [row],
      });
      assert.equal(accepted.ok, true);
      assert.equal(calls.length, 1);
      assert.match(calls[0], /tejas_learn_correct_stream_move_only$/);
      assert.doesNotMatch(calls[0], /tejas_learn_entitlements|tejas_learn_audit/);
    }

    globalThis.fetch = async () => new Response(JSON.stringify({
      message: "the selected payment capacity is ambiguous",
      detail: "UTR9988776655 amount 196",
    }), { status: 400, headers: { "content-type": "application/json" } });
    const mapped = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "65000000-0000-4000-8000-000000000001",
      sourceEntitlementId: source().id,
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: false,
      reason: REASON,
      entitlements: [source()],
    });
    assert.equal(mapped.ok, false);
    if (!mapped.ok) {
      assert.equal(mapped.error, "The selected payment capacity is ambiguous.");
      assert.doesNotMatch(mapped.error, /9988776655|196/);
    }

    globalThis.fetch = async () => new Response(JSON.stringify({
      message: "UTR9988776655 amount 196 could not be posted",
    }), { status: 400, headers: { "content-type": "application/json" } });
    const generic = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "65000000-0000-4000-8000-000000000001",
      sourceEntitlementId: source().id,
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: false,
      reason: REASON,
      entitlements: [source()],
    });
    assert.equal(generic.ok, false);
    if (!generic.ok) {
      assert.equal(generic.error, "The correction could not be saved.");
      assert.doesNotMatch(generic.error, /9988776655|196/);
    }

    globalThis.fetch = async () => new Response(JSON.stringify({
      message: "the selected payment has less than 49 INR verified capacity",
    }), { status: 400, headers: { "content-type": "application/json" } });
    const insufficient = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "65000000-0000-4000-8000-000000000001",
      sourceEntitlementId: source().id,
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: false,
      reason: REASON,
      entitlements: [source()],
    });
    assert.equal(insufficient.ok, false);
    if (!insufficient.ok) assert.equal(insufficient.error, "The selected payment has less than ₹49 verified capacity.");

    globalThis.fetch = async () => new Response("not-json", { status: 500 });
    const unavailable = await remoteApplyStreamCorrection({
      actor: "owner",
      studentId: "65000000-0000-4000-8000-000000000001",
      sourceEntitlementId: source().id,
      toStream: "english",
      toClass: 7,
      targetBookId: "eng-class-07",
      keepOriginal: false,
      reason: REASON,
      entitlements: [source()],
    });
    assert.equal(unavailable.ok, false);
    if (!unavailable.ok) {
      assert.equal(unavailable.error, "The correction could not be saved.");
      assert.doesNotMatch(unavailable.error, /not-json/i);
    }
  } finally {
    globalThis.fetch = previous.fetch;
    if (previous.url === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previous.url;
    if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  }
});

test("held drafts 001 and 002 encode one move unit and draft 003 stays unexecuted", async () => {
  const draft1 = await readFile(path.join(process.cwd(), "supabase/held-migrations/20261204000100_tejas_learn_correct_stream_DRAFT.sql"), "utf8");
  const draft2 = await readFile(path.join(process.cwd(), "supabase/held-migrations/20261204000200_tejas_learn_correct_stream_move_only_DRAFT.sql"), "utf8");
  const draft3 = await readFile(path.join(process.cwd(), "supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql"), "utf8");
  const streamStart = draft1.toLowerCase().indexOf("create or replace function public.tejas_learn_correct_stream(");
  const stream = draft1.slice(streamStart);
  assert.doesNotMatch(stream, /floor\s*\(/i);
  assert.match(stream, /capacity_units := 1/);
  assert.match(stream, /remaining_capacity_inr := 0/);
  assert.match(stream, /closed_remainder_inr := case when source_payment_capacity_inr = 98 then 49 else 0 end/);
  assert.match(stream, /retain mode is disabled/);
  assert.match(draft1, /correction_capacity_unit = 1/);
  assert.match(draft1, /correction_mode = 'move'/);
  assert.match(draft1, /do not install this draft alone/i);
  assert.match(draft1, /grant execute on function public\.tejas_learn_correct_stream\([\s\S]*to service_role/);
  assert.match(draft2, /from public, anon, authenticated, service_role/);
  assert.match(draft2, /public\.tejas_learn_correct_stream\([\s\S]*false,/);
  assert.match(draft2, /grant execute on function public\.tejas_learn_correct_stream_move_only\([\s\S]*to service_role/);
  assert.doesNotMatch(draft2, /to anon|to authenticated/);
  assert.match(draft2, /Apply 20261204000100 immediately before this draft/);
  assert.match(draft3, /DO NOT APPLY/);
  assert.match(draft3, /nbeslngnrsagarosuaab/);
});
