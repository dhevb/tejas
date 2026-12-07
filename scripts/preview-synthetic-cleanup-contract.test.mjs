import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const draftPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql",
);
const draft = readFileSync(draftPath, "utf8");

test("preview cleanup draft is held and rejects a caller-supplied identity", () => {
  assert.match(draft, /HELD DRAFT/);
  assert.match(draft, /DO NOT APPLY to Production/);
  assert.doesNotMatch(draft, /create table/i);
  assert.doesNotMatch(draft, /p_project|project_ref uuid|p_ref text/i);
  assert.doesNotMatch(draft, /transaction_reference/);
  assert.doesNotMatch(draft, /like\s+/i);
});

test("preview cleanup draft filters caller-set claims and does not prove a JWT signature", () => {
  assert.match(draft, /request\.jwt\.claims/);
  assert.match(draft, /not by themselves proof that a JWT signature was verified/);
  assert.match(draft, /set_config/);
  assert.doesNotMatch(draft, /PostgREST copies the signature-verified JWT/);
  assert.match(draft, /nbeslngnrsagarosuaab/);
  assert.match(draft, /zapccpipwxduzlnvjdmy/);
  assert.match(draft, /service_role/);
  assert.match(draft, /preview identity rejected/);
  assert.match(draft, /security definer/i);
  assert.match(draft, /search_path = pg_catalog/);
  assert.doesNotMatch(draft, /Gate 12 is PASS|proves JWT signature/i);
});

test("preview cleanup draft deletes only exact recorded rows in foreign-key order", () => {
  const cleanup = draft.slice(draft.indexOf("function public.tejas_learn_preview_synthetic_cleanup"));
  const attemptCheck = cleanup.indexOf("public.tejas_learn_attempts");
  const auditDelete = cleanup.indexOf("delete from public.tejas_learn_audit");
  const entitlementDeletes = [...cleanup.matchAll(/delete from public\.tejas_learn_entitlements/g)].map((match) => match.index ?? -1);
  const studentDelete = cleanup.indexOf("delete from public.tejas_learn_students");
  assert.ok(attemptCheck > 0 && attemptCheck < auditDelete);
  assert.equal(entitlementDeletes.length, 2);
  assert.ok(auditDelete < entitlementDeletes[0]);
  assert.ok(entitlementDeletes[0] < entitlementDeletes[1]);
  assert.ok(entitlementDeletes[1] < studentDelete);
  assert.doesNotMatch(cleanup, /delete from public\.tejas_learn_attempts/i);
  assert.match(cleanup, /if deleted <> 1/);
  assert.match(cleanup, /correction_mode = 'move'/);
  assert.match(cleanup, /action_name = 'correct-stream'/);
});

test("preview cleanup draft is one local transaction and makes no external call", () => {
  assert.match(draft, /^begin;$/m);
  assert.equal(draft.trimEnd().endsWith("commit;"), true);
  const functions = draft.slice(
    draft.indexOf("create or replace function"),
    draft.indexOf("revoke all on function"),
  );
  assert.doesNotMatch(functions, /\bcommit\b|\brollback\b/i);
  assert.doesNotMatch(functions, /dblink|http_get|http_post|inet_|copy\s+program|lo_import|lo_export/i);
  assert.doesNotMatch(functions, /jwt_secret|pgjwt|extensions\.verify/i);
});

test("preview cleanup draft revokes API roles and grants service_role only", () => {
  assert.match(draft, /revoke all on function public\.tejas_learn_preview_synthetic_cleanup\(uuid, uuid, uuid, uuid, text, text, text\) from public/i);
  assert.match(draft, /from anon/);
  assert.match(draft, /from authenticated/);
  assert.match(draft, /grant execute on function public\.tejas_learn_preview_synthetic_cleanup\(uuid, uuid, uuid, uuid, text, text, text\) to service_role/i);
});
