import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import test from "node:test";
import { runTrustedGatewayCleanup, trustedCleanupScript } from "./gateway-server";

const psql = "C:\\Users\\Admin\\AppData\\Local\\tejas-pg17\\pgsql\\bin\\psql.exe";
const secret = randomBytes(32).toString("hex");
const syntheticId = "65000000-0000-4000-8000-0000000000ca";
const auditId = "65000000-0000-4000-8000-0000000000cb";
const sourceId = "65000000-0000-4000-8000-0000000000cc";
const grantId = "65000000-0000-4000-8000-0000000000cd";
const realId = "65000000-0000-4000-8000-0000000000ce";
const syntheticEmail = `tejas.local.synthetic+${syntheticId}@example.test`;
const realEmail = "real.local.keep-server@example.com";

function psqlAs(user: string, sql: string, file?: string): { status: number; text: string } {
  const args = ["-h", "127.0.0.1", "-p", "54329", "-U", user, "-d", "postgres", "-v", "ON_ERROR_STOP=1"];
  if (file) args.push("-f", file);
  else args.push("-c", sql);
  const result = spawnSync(psql, args, { encoding: "utf8" });
  return { status: result.status ?? 1, text: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

function countFor(studentId: string): string {
  const result = psqlAs(
    "postgres",
    `select (select count(*) from public.tejas_learn_students where id = '${studentId}')::text || ',' || (select count(*) from public.tejas_learn_audit where student_id = '${studentId}')::text || ',' || (select count(*) from public.tejas_learn_entitlements where student_id = '${studentId}')::text;`,
  );
  return result.text.match(/\d+,\d+,\d+/)?.[0] ?? "missing";
}

test("trusted server cleanup accepts only a gateway login and rolls back a failed transaction", async () => {
  const target = { studentId: syntheticId, auditId, email: syntheticEmail };
  try {
    const addr = psqlAs("postgres", "select inet_server_addr()::text;");
    assert.match(addr.text, /127\.0\.0\.1/);
    const identity = psqlAs("postgres", "", "lib/portal/gateway-identity.sql");
    assert.equal(identity.status, 0, identity.text.slice(0, 500));
    const columns = psqlAs("postgres", `
      alter table public.tejas_learn_entitlements add column if not exists correction_source_entitlement_id uuid;
      alter table public.tejas_learn_entitlements add column if not exists correction_capacity_unit integer;
      alter table public.tejas_learn_entitlements add column if not exists correction_mode text;
    `);
    assert.equal(columns.status, 0, columns.text.slice(0, 300));
    const installed = psqlAs("postgres", "", "lib/portal/gateway-cleanup.sql");
    assert.equal(installed.status, 0, installed.text.slice(0, 400));
    assert.equal(
      psqlAs("postgres", `insert into tejas_gate9.gateway_key (id, secret) values (1, '${secret}') on conflict (id) do update set secret = excluded.secret;`).status,
      0,
    );
    psqlAs("postgres", `delete from public.tejas_learn_audit where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_entitlements where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_students where id in ('${syntheticId}', '${realId}');`);
    const fixture = psqlAs("postgres", `
      insert into public.tejas_learn_students (id, full_name, parent_name, mobile, email, school_name, password_hash, stream_id, class_level)
      values ('${syntheticId}', 'TEJAS LOCAL SYNTHETIC', 'LOCAL PARENT', '6000000148', '${syntheticEmail}', 'LOCAL SCHOOL', 'local-hash', 'mathematics', 7);
      insert into public.tejas_learn_entitlements (id, student_id, book_id, amount_inr, included_mock_tests, mock_test_amount_inr, status, note)
      values ('${sourceId}', '${syntheticId}', 'mat-class-07', 49, 5, 0, 'superseded', 'LOCAL-SYNTHETIC');
      insert into public.tejas_learn_entitlements (id, student_id, book_id, amount_inr, included_mock_tests, mock_test_amount_inr, status, note, correction_source_entitlement_id, correction_capacity_unit, correction_mode)
      values ('${grantId}', '${syntheticId}', 'eng-class-07', 49, 5, 0, 'unpaid', 'LOCAL-SYNTHETIC', '${sourceId}', 1, 'move');
      insert into public.tejas_learn_audit (id, student_id, actor, action_name, reason, after_state)
      values ('${auditId}', '${syntheticId}', 'tejas-local-synthetic', 'correct-stream', 'LOCAL-SYNTHETIC-${syntheticId}', jsonb_build_object('grantedEntitlementId', '${grantId}', 'sourceEntitlementId', '${sourceId}'));
      insert into public.tejas_learn_students (id, full_name, parent_name, mobile, email, school_name, password_hash, stream_id, class_level)
      values ('${realId}', 'TEJAS LOCAL KEEP', 'LOCAL PARENT', '6000000149', '${realEmail}', 'LOCAL SCHOOL', 'local-hash', 'mathematics', 7);
      insert into public.tejas_learn_entitlements (student_id, book_id, amount_inr, included_mock_tests, mock_test_amount_inr, status, transaction_reference, verified_by)
      values ('${realId}', 'mat-class-07', 49, 5, 0, 'verified', 'KEEP-UTR-0002', 'local-keep');
    `);
    assert.equal(fixture.status, 0, fixture.text.slice(0, 400));

    const script = trustedCleanupScript(target);
    const untrusted = psqlAs("postgres", script);
    assert.notEqual(untrusted.status, 0);
    assert.match(untrusted.text, /gateway identity rejected/);
    assert.equal(countFor(syntheticId), "1,1,2");

    const wrongCurrent = psqlAs("postgres", `set role tejas_gate9_gateway;\n${script}`);
    assert.notEqual(wrongCurrent.status, 0);
    assert.match(wrongCurrent.text, /gateway identity rejected/);
    assert.equal(countFor(syntheticId), "1,1,2");
    assert.equal(countFor(realId), "1,0,1");

    await assert.rejects(
      runTrustedGatewayCleanup(async (sql) => {
        const result = psqlAs("postgres", sql);
        return { ok: result.status === 0 };
      }, target),
      /gateway cleanup rejected/,
    );
    assert.equal(countFor(syntheticId), "1,1,2");

    await runTrustedGatewayCleanup(async (sql) => {
      const result = psqlAs("tejas_gate9_gateway", sql);
      assert.equal(result.text.includes(secret), false);
      return { ok: result.status === 0 };
    }, target);
    assert.equal(countFor(syntheticId), "0,0,0");
    assert.equal(countFor(realId), "1,0,1");
    const payment = psqlAs("postgres", `select count(*) from public.tejas_learn_entitlements where student_id = '${realId}' and status = 'verified' and transaction_reference = 'KEEP-UTR-0002';`);
    assert.match(payment.text, /\b1\b/);
    console.log(JSON.stringify({
      untrustedLogin: "rejected",
      setRole: "rejected",
      trustedLogin: "removed-synthetic",
      verifiedPayment: "unchanged",
    }));
  } finally {
    psqlAs("postgres", `delete from public.tejas_learn_audit where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_entitlements where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_students where id in ('${syntheticId}', '${realId}'); delete from tejas_gate9.gateway_key; delete from tejas_gate9.tickets;`);
  }
});
