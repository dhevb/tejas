import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import test from "node:test";

const psql = "C:\\Users\\Admin\\AppData\\Local\\tejas-pg17\\pgsql\\bin\\psql.exe";
const secret = randomBytes(32).toString("hex");
const syntheticId = "65000000-0000-4000-8000-0000000000aa";
const auditId = "65000000-0000-4000-8000-0000000000ab";
const sourceId = "65000000-0000-4000-8000-0000000000ac";
const grantId = "65000000-0000-4000-8000-0000000000ad";
const realId = "65000000-0000-4000-8000-0000000000ba";
const syntheticEmail = `tejas.local.synthetic+${syntheticId}@example.test`;
const realEmail = "real.local.keep@example.com";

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

test("move-only cleanup removes the synthetic pair and keeps a verified payment", () => {
  const script = "C:\\Users\\Admin\\AppData\\Local\\tejas-pg17\\disposable-pr138\\gateway-cleanup.cases.sql";
  try {
    const addr = psqlAs("postgres", "select inet_server_addr()::text;");
    assert.match(addr.text, /127\.0\.0\.1/);
    assert.equal(psqlAs("postgres", "", "lib/portal/gateway-identity.sql").status, 0);
    const columns = psqlAs("postgres", `
      alter table public.tejas_learn_entitlements add column if not exists correction_source_entitlement_id uuid;
      alter table public.tejas_learn_entitlements add column if not exists correction_capacity_unit integer;
      alter table public.tejas_learn_entitlements add column if not exists correction_mode text;
    `);
    assert.equal(columns.status, 0, columns.text.slice(0, 300));
    const installed = psqlAs("postgres", "", "lib/portal/gateway-cleanup.sql");
    assert.equal(installed.status, 0, installed.text.slice(0, 500));
    assert.equal(psqlAs("postgres", `insert into tejas_gate9.gateway_key (id, secret) values (1, '${secret}') on conflict (id) do update set secret = excluded.secret;`).status, 0);
    psqlAs("postgres", `delete from public.tejas_learn_audit where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_entitlements where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_students where id in ('${syntheticId}', '${realId}');`);
    const fixture = psqlAs("postgres", `
      insert into public.tejas_learn_students (id, full_name, parent_name, mobile, email, school_name, password_hash, stream_id, class_level)
      values ('${syntheticId}', 'TEJAS LOCAL SYNTHETIC', 'LOCAL PARENT', '6000000138', '${syntheticEmail}', 'LOCAL SCHOOL', 'local-hash', 'mathematics', 7);
      insert into public.tejas_learn_entitlements (id, student_id, book_id, amount_inr, included_mock_tests, mock_test_amount_inr, status, note)
      values ('${sourceId}', '${syntheticId}', 'mat-class-07', 49, 5, 0, 'superseded', 'LOCAL-SYNTHETIC');
      insert into public.tejas_learn_entitlements (id, student_id, book_id, amount_inr, included_mock_tests, mock_test_amount_inr, status, note, correction_source_entitlement_id, correction_capacity_unit, correction_mode)
      values ('${grantId}', '${syntheticId}', 'eng-class-07', 49, 5, 0, 'unpaid', 'LOCAL-SYNTHETIC', '${sourceId}', 1, 'move');
      insert into public.tejas_learn_audit (id, student_id, actor, action_name, reason, after_state)
      values ('${auditId}', '${syntheticId}', 'tejas-local-synthetic', 'correct-stream', 'LOCAL-SYNTHETIC-${syntheticId}', jsonb_build_object('grantedEntitlementId', '${grantId}', 'sourceEntitlementId', '${sourceId}'));
      insert into public.tejas_learn_students (id, full_name, parent_name, mobile, email, school_name, password_hash, stream_id, class_level)
      values ('${realId}', 'TEJAS LOCAL KEEP', 'LOCAL PARENT', '6000000139', '${realEmail}', 'LOCAL SCHOOL', 'local-hash', 'mathematics', 7);
      insert into public.tejas_learn_entitlements (student_id, book_id, amount_inr, included_mock_tests, mock_test_amount_inr, status, transaction_reference, verified_by)
      values ('${realId}', 'mat-class-07', 49, 5, 0, 'verified', 'KEEP-UTR-0001', 'local-keep');
    `);
    assert.equal(fixture.status, 0, fixture.text.slice(0, 400));
    assert.equal(countFor(syntheticId), "1,1,2");
    assert.equal(countFor(realId), "1,0,1");

    writeFileSync(script, `
select public.tejas_learn_gateway_cleanup('${syntheticId}', '${auditId}', '${syntheticEmail}');
`.trim(), "utf8");
    const forged = psqlAs("tejas_gate9_gateway", "", script);
    assert.notEqual(forged.status, 0);
    assert.match(forged.text, /gateway identity rejected/);
    assert.equal(countFor(syntheticId), "1,1,2");
    assert.equal(countFor(realId), "1,0,1");

    writeFileSync(script, `
select public.tejas_learn_gateway_mint(30);
select public.tejas_learn_gateway_cleanup('${realId}', '${auditId}', '${realEmail}');
`.trim(), "utf8");
    const realCall = psqlAs("tejas_gate9_gateway", "", script);
    assert.notEqual(realCall.status, 0);
    assert.match(realCall.text, /synthetic cleanup rejected/);
    assert.equal(countFor(realId), "1,0,1");
    assert.equal(countFor(syntheticId), "1,1,2");

    const hold = psqlAs("postgres", `
      create table public.tejas_gate9_cleanup_hold (
        student_id uuid primary key references public.tejas_learn_students(id)
      );
      insert into public.tejas_gate9_cleanup_hold (student_id) values ('${syntheticId}');
    `);
    assert.equal(hold.status, 0, hold.text.slice(0, 300));
    writeFileSync(script, `
select public.tejas_learn_gateway_mint(30);
select public.tejas_learn_gateway_cleanup('${syntheticId}', '${auditId}', '${syntheticEmail}');
`.trim(), "utf8");
    const partial = psqlAs("tejas_gate9_gateway", "", script);
    assert.notEqual(partial.status, 0);
    assert.equal(countFor(syntheticId), "1,1,2");
    assert.equal(countFor(realId), "1,0,1");
    assert.equal(psqlAs("postgres", "drop table public.tejas_gate9_cleanup_hold;").status, 0);

    writeFileSync(script, `
select public.tejas_learn_gateway_mint(30);
select public.tejas_learn_gateway_cleanup('${syntheticId}', '${auditId}', '${syntheticEmail}');
`.trim(), "utf8");
    const cleaned = psqlAs("tejas_gate9_gateway", "", script);
    assert.equal(cleaned.status, 0, cleaned.text.slice(0, 400));
    assert.equal(countFor(syntheticId), "0,0,0");
    assert.equal(countFor(realId), "1,0,1");
    const payment = psqlAs("postgres", `select count(*) from public.tejas_learn_entitlements where student_id = '${realId}' and status = 'verified' and transaction_reference = 'KEEP-UTR-0001';`);
    assert.match(payment.text, /\b1\b/);
    console.log(JSON.stringify({
      forged: "rejected-unchanged",
      realPayment: "rejected-unchanged",
      partialDelete: "rolled-back",
      syntheticMovePair: "removed",
      syntheticRemaining: countFor(syntheticId),
      realRemaining: countFor(realId),
    }));
  } finally {
    psqlAs("postgres", `drop table if exists public.tejas_gate9_cleanup_hold; delete from public.tejas_learn_audit where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_entitlements where student_id in ('${syntheticId}', '${realId}'); delete from public.tejas_learn_students where id in ('${syntheticId}', '${realId}'); delete from tejas_gate9.gateway_key; delete from tejas_gate9.tickets;`);
  }
});
