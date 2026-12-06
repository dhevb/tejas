import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  GATEWAY_PROVISIONING_REQUIREMENT,
  assertSyntheticCleanupTarget,
  gatewayProvisioningStatus,
  openGatewayConnection,
  trustedCleanupScript,
} from "./gateway-server";

const studentId = "65000000-0000-4000-8000-0000000000aa";
const auditId = "65000000-0000-4000-8000-0000000000ab";
const email = `tejas.local.synthetic+${studentId}@example.test`;

function stripSqlComments(sql: string): string {
  return sql.replace(/--[^\n]*/g, "");
}

test("gateway provisioning stays disabled and names the external login requirement", () => {
  const absent = gatewayProvisioningStatus({});
  assert.equal(absent.enabled, false);
  assert.equal(absent.reason, "disabled");
  assert.equal(absent.configuration, "absent");
  assert.match(absent.prerequisite, /TEJAS_GATEWAY_DATABASE_URL/);
  assert.match(absent.prerequisite, /session-mode|direct connection/);
  assert.match(absent.prerequisite, /service_role/);
  assert.match(absent.prerequisite, /authenticator/);
  assert.equal(absent.prerequisite, GATEWAY_PROVISIONING_REQUIREMENT);
});

test("a connection string in the environment does not enable or reveal the gateway path", () => {
  const marker = "preview-gateway-disabled.example";
  const status = gatewayProvisioningStatus({
    TEJAS_GATEWAY_DATABASE_URL: `postgres://tejas_gate9_gateway@${marker}:5432/postgres`,
  });
  assert.equal(status.enabled, false);
  assert.equal(status.configuration, "present-ignored");
  assert.equal(JSON.stringify(status).includes(marker), false);
  assert.equal(gatewayProvisioningStatus({ TEJAS_GATEWAY_DATABASE_URL: "   " }).configuration, "absent");
  assert.throws(() => openGatewayConnection(), /gateway path disabled/);
});

test("the server module has no database client and the SQL grants no API role", () => {
  const server = readFileSync(new URL("./gateway-server.ts", import.meta.url), "utf8");
  assert.equal(/from\s+["'](?:pg|postgres|net|child_process)["']/.test(server), false);
  assert.equal(server.includes("createConnection"), false);
  const identity = stripSqlComments(readFileSync(new URL("./gateway-identity.sql", import.meta.url), "utf8"));
  const cleanup = stripSqlComments(readFileSync(new URL("./gateway-cleanup.sql", import.meta.url), "utf8"));
  const sql = `${identity}\n${cleanup}`;
  assert.match(identity, /extensions\.hmac/);
  assert.equal(sql.includes("public.hmac"), false);
  assert.equal(/alter\s+role/i.test(sql), false);
  assert.equal(/create\s+role/i.test(sql), false);
  assert.equal(/password/i.test(sql), false);
  for (const role of ["anon", "authenticated", "service_role", "authenticator"]) {
    assert.match(sql, new RegExp(`from ${role}`));
    assert.equal(new RegExp(`grant\\s+tejas_gate9_gateway\\s+to\\s+${role}`, "i").test(sql), false);
    assert.equal(new RegExp(`grant\\s+execute[\\s\\S]*to\\s+${role}`, "i").test(sql), false);
  }
  assert.match(sql, /grant execute on function public\.tejas_learn_gateway_mint\(integer\) to tejas_gate9_gateway/);
  assert.match(sql, /grant execute on function public\.tejas_learn_gateway_cleanup\(uuid, uuid, text\) to tejas_gate9_gateway/);
  assert.equal(/grant execute on function tejas_gate9\.ticket_mac/i.test(sql), false);
});

test("trusted cleanup script rejects caller-supplied targets that are not one synthetic student", () => {
  assert.throws(() => assertSyntheticCleanupTarget({ studentId, auditId, email: "real.local.keep@example.com" }), /synthetic cleanup rejected/);
  assert.throws(
    () => assertSyntheticCleanupTarget({
      studentId,
      auditId,
      email: "tejas.local.synthetic+65000000-0000-4000-8000-0000000000ff@example.test",
    }),
    /synthetic cleanup rejected/,
  );
  assert.throws(() => assertSyntheticCleanupTarget({ studentId: "not-a-uuid", auditId, email }), /synthetic cleanup rejected/);
});

test("trusted cleanup script mints on the same connection and ignores a caller-supplied proof", () => {
  const script = trustedCleanupScript({ studentId, auditId, email, proof: "caller-proof", role: "service_role" } as {
    studentId: string;
    auditId: string;
    email: string;
  });
  assert.equal(script.includes("caller-proof"), false);
  assert.equal(script.includes("service_role"), false);
  assert.equal(script.includes("request.jwt"), false);
  assert.equal(script.includes("set_config"), false);
  const mintAt = script.indexOf("tejas_learn_gateway_mint");
  const cleanupAt = script.indexOf("tejas_learn_gateway_cleanup");
  assert.ok(mintAt > 0);
  assert.ok(cleanupAt > mintAt);
  assert.match(script, /session_user is distinct from 'tejas_gate9_gateway'/);
  assert.match(script, /current_user is distinct from 'tejas_gate9_gateway'/);
  assert.match(script, /^begin;/);
  assert.match(script, /commit;$/);
});
