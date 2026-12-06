// Server-only gateway session. This module does not open a network connection.
// A later authorized deployment must supply a connection whose login is
// tejas_gate9_gateway. Browser input cannot supply a proof, key, nonce, or role.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SYNTHETIC_EMAIL =
  /^tejas\.local\.synthetic\+[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}@example\.test$/;

export const GATEWAY_LOGIN = "tejas_gate9_gateway";

export const GATEWAY_PROVISIONING_REQUIREMENT = [
  "Create a dedicated LOGIN for tejas_gate9_gateway and no other role.",
  "Do not grant it to authenticator, anon, authenticated, service_role, or a browser role.",
  "Store the connection string only in the server environment as TEJAS_GATEWAY_DATABASE_URL.",
  "Use a direct connection or a session-mode pooler so the database authenticates that login.",
  "Run mint and cleanup in one transaction; the ticket is bound to pg_backend_pid().",
  "Do not use the application service_role URL or PostgREST.",
  "Do not grant the gateway role to authenticator, anon, authenticated, or service_role.",
  "The module ignores TEJAS_GATEWAY_DATABASE_URL and does not open a connection.",
  "The installed Preview functions call hmac outside schema extensions and the Preview gateway role is NOLOGIN, so this path stays disabled until a separate SQL revision is authorized.",
].join(" ");

export type SyntheticCleanupTarget = {
  studentId: string;
  auditId: string;
  email: string;
};

export type GatewayStatementResult = {
  ok: boolean;
};

export type GatewayPathStatus = {
  enabled: false;
  reason: "disabled";
  configuration: "absent" | "present-ignored";
  prerequisite: string;
};

export function gatewayProvisioningStatus(env: NodeJS.ProcessEnv = process.env): GatewayPathStatus {
  const configured = env.TEJAS_GATEWAY_DATABASE_URL;
  const present = typeof configured === "string" && configured.trim().length > 0;
  return {
    enabled: false,
    reason: "disabled",
    configuration: present ? "present-ignored" : "absent",
    prerequisite: GATEWAY_PROVISIONING_REQUIREMENT,
  };
}

export function openGatewayConnection(): never {
  gatewayProvisioningStatus();
  throw new Error("gateway path disabled");
}

export function assertSyntheticCleanupTarget(target: SyntheticCleanupTarget): void {
  if (!UUID.test(target.studentId) || !UUID.test(target.auditId) || !SYNTHETIC_EMAIL.test(target.email)) {
    throw new Error("synthetic cleanup rejected");
  }
  const embedded = target.email.slice("tejas.local.synthetic+".length, target.email.indexOf("@"));
  if (embedded !== target.studentId) {
    throw new Error("synthetic cleanup rejected");
  }
}

export function trustedCleanupScript(target: SyntheticCleanupTarget): string {
  assertSyntheticCleanupTarget(target);
  return [
    "begin;",
    "do $trusted_gateway$",
    "begin",
    "  if session_user is distinct from 'tejas_gate9_gateway'",
    "     or current_user is distinct from 'tejas_gate9_gateway' then",
    "    raise exception 'gateway identity rejected';",
    "  end if;",
    "end",
    "$trusted_gateway$;",
    "select public.tejas_learn_gateway_mint(30);",
    `select public.tejas_learn_gateway_cleanup('${target.studentId}'::uuid, '${target.auditId}'::uuid, '${target.email}');`,
    "commit;",
  ].join("\n");
}

export async function runTrustedGatewayCleanup(
  execute: (sql: string) => Promise<GatewayStatementResult>,
  target: SyntheticCleanupTarget,
): Promise<void> {
  const result = await execute(trustedCleanupScript(target));
  if (!result.ok) throw new Error("gateway cleanup rejected");
}
