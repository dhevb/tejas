import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const draftPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../supabase/held-migrations/20261206000400_tejas_learn_preview_synthetic_cleanup_v4_DRAFT.sql",
);
const draft = readFileSync(draftPath, "utf8");
const cleanup = draft.slice(draft.indexOf("function public.tejas_learn_preview_synthetic_cleanup_v4"));

test("draft 004 is held, creates no table, and does not replace draft 003", () => {
  assert.match(draft, /HELD DRAFT 004/);
  assert.match(draft, /DO NOT APPLY to Production/);
  assert.match(draft, /Gate 12 is unresolved/);
  assert.doesNotMatch(draft, /create table/i);
  assert.doesNotMatch(draft, /alter table/i);
  assert.doesNotMatch(draft, /truncate/i);
  assert.doesNotMatch(draft, /\blike\b/i);
  assert.doesNotMatch(draft, /tejas_learn_preview_synthetic_cleanup\(/);
});

test("draft 004 derives the synthetic email from the stored student id", () => {
  assert.match(cleanup, /tejas\.pr138\.' \|\| pg_catalog\.replace\(p_student::text, '-', ''\) \|\| '@example\.test'/);
  assert.match(cleanup, /TEJAS PR138 SYNTHETIC PARENT/);
  assert.match(cleanup, /TEJAS PR138 SYNTHETIC SCHOOL/);
  assert.match(cleanup, /6000000138/);
  assert.doesNotMatch(cleanup, /p_email/);
});

test("draft 004 requires the three workflow audits and rejects any other count", () => {
  assert.match(cleanup, /action_name = 'report-payment'/);
  assert.match(cleanup, /action_name = 'review-payment'/);
  assert.match(cleanup, /action_name = 'correct-stream'/);
  assert.match(cleanup, /Student reported a payment reference\./);
  assert.match(cleanup, /TEJAS PR138 SYNTHETIC VERIFY/);
  assert.match(cleanup, /TEJAS PR138 SYNTHETIC CORRECTION/);
  assert.match(cleanup, /if audit_count <> 3 then/);
  assert.match(cleanup, /correction_mode = 'move'/);
  assert.match(cleanup, /if deleted <> 3 then/);
});

test("draft 004 deletes in foreign-key order and returns no payment reference", () => {
  const auditDelete = cleanup.indexOf("delete from public.tejas_learn_audit");
  const entitlementDeletes = [...cleanup.matchAll(/delete from public\.tejas_learn_entitlements/g)].map((match) => match.index ?? -1);
  const studentDelete = cleanup.indexOf("delete from public.tejas_learn_students");
  assert.equal(entitlementDeletes.length, 2);
  assert.ok(auditDelete < entitlementDeletes[0]);
  assert.ok(entitlementDeletes[0] < entitlementDeletes[1]);
  assert.ok(entitlementDeletes[1] < studentDelete);
  assert.doesNotMatch(cleanup, /delete from public\.tejas_learn_attempts/i);
  assert.match(cleanup, /returns void/);
  assert.doesNotMatch(cleanup, /return source_reference|return grant_reference/);
});

test("draft 004 does not treat jwt claims as a signature", () => {
  assert.match(draft, /not a signature check/);
  assert.match(draft, /set_config/);
  assert.match(draft, /nbeslngnrsagarosuaab/);
  assert.match(draft, /zapccpipwxduzlnvjdmy/);
  assert.match(draft, /preview identity rejected/);
  assert.doesNotMatch(draft, /jwt_secret|pgjwt|extensions\.verify/i);
  assert.match(draft, /^begin;$/m);
  assert.equal(draft.trimEnd().endsWith("commit;"), true);
});
