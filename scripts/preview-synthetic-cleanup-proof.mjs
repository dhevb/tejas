/**
 * Disposable local PostgreSQL proof for the held Preview cleanup draft.
 * Does not connect to Supabase. Prints case names only.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const draft = path.join(
  root,
  "supabase/held-migrations/20261205000100_tejas_learn_preview_synthetic_cleanup_DRAFT.sql",
);
const binDir =
  process.env.TEJAS_POSTGRES_BIN ??
  path.join(process.env.LOCALAPPDATA ?? "", "tejas-pg17", "pgsql", "bin");
const postgres = path.join(binDir, "postgres.exe");
const initdb = path.join(binDir, "initdb.exe");
const pgCtl = path.join(binDir, "pg_ctl.exe");
const psql = path.join(binDir, "psql.exe");
const port = process.env.TEJAS_CLEANUP_PROOF_PORT ?? "55481";

const student = "65000000-0000-4000-8000-000000000101";
const source = "65000000-0000-4000-8000-000000000102";
const grant = "65000000-0000-4000-8000-000000000103";
const audit = "65000000-0000-4000-8000-000000000104";
const control = "65000000-0000-4000-8000-000000000199";
const actor = "recovery";
const reason = "synthetic-pr138-move-only-marker";
const email = "synthetic-pr138-move-only@example.test";
const previewClaims = JSON.stringify({ ref: "nbeslngnrsagarosuaab", role: "service_role" });
const productionClaims = JSON.stringify({ ref: "zapccpipwxduzlnvjdmy", role: "service_role" });

if (!existsSync(postgres) || !existsSync(initdb) || !existsSync(pgCtl) || !existsSync(psql)) {
  console.log("SKIP local-postgres-binary-unavailable");
  process.exit(0);
}

const dataDir = mkdtempSync(path.join(tmpdir(), "tejas-cleanup-proof-"));
const logFile = path.join(dataDir, "server.log");

function run(bin, args, allowFailure = false, stdio = "pipe") {
  const result = spawnSync(bin, args, { encoding: "utf8", windowsHide: true, stdio });
  if (!allowFailure && result.status !== 0) {
    const detail = `${result.stderr ?? ""}\n${result.stdout ?? ""}`.trim().slice(0, 500);
    throw new Error(`${path.basename(bin)} failed with status ${result.status}${detail ? `: ${detail}` : ""}`);
  }
  return result;
}

function psqlExec(sql, allowFailure = false) {
  return run(
    psql,
    ["-h", "127.0.0.1", "-p", port, "-U", "tejas_proof", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-c", sql],
    allowFailure,
  );
}

function psqlValue(sql) {
  const result = run(psql, [
    "-h",
    "127.0.0.1",
    "-p",
    port,
    "-U",
    "tejas_proof",
    "-d",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
    "-tA",
    "-c",
    sql,
  ]);
  return result.stdout.trim();
}

function seed() {
  psqlExec(`
    insert into public.tejas_learn_books (id, stream_id, title, source_filename, publication_status, fee_inr)
    values
      ('mat-class-07', 'mathematics', 'Synthetic mathematics', 'synthetic.pdf', 'published', 49),
      ('eng-class-07', 'english', 'Synthetic english', 'synthetic.pdf', 'published', 49);
    insert into public.tejas_learn_tests (id, book_id, test_number, paper_code, question_count, publication_status)
    values ('synthetic-test', 'mat-class-07', 1, 'SYNTHETIC-PAPER', 1, 'published');
    insert into public.tejas_learn_students (id, full_name, parent_name, mobile, email, school_name, password_hash, stream_id, class_level)
    values
      ('${student}', 'Synthetic Student', 'Synthetic Parent', '9000000001', '${email}', 'Synthetic School', 'not-a-real-hash', 'mathematics', 7),
      ('${control}', 'Control Student', 'Control Parent', '9000000002', 'control-pr138@example.test', 'Synthetic School', 'not-a-real-hash', 'english', 7);
    insert into public.tejas_learn_entitlements (
      id, student_id, book_id, amount_inr, included_mock_tests, status, correction_mode, correction_source_entitlement_id
    ) values
      ('${source}', '${student}', 'mat-class-07', 49, 0, 'superseded', null, null),
      ('${grant}', '${student}', 'eng-class-07', 49, 0, 'verified', 'move', '${source}');
    insert into public.tejas_learn_audit (id, student_id, actor, action_name, reason, before_state, after_state)
    values (
      '${audit}', '${student}', '${actor}', 'correct-stream', '${reason}',
      '{"streamId":"mathematics","classLevel":7}'::jsonb,
      jsonb_build_object(
        'grantedEntitlementId', '${grant}',
        'sourceEntitlementId', '${source}',
        'sourceReferenceMasked', 'mask0001'
      )
    );
  `);
}

function withClaim(claims, call) {
  return `select ${call} from (select set_config('request.jwt.claims', '${claims}', true) as claims) claim`;
}

function expectReject(sql, label, pattern) {
  const result = psqlExec(sql, true);
  if (result.status === 0) throw new Error(`${label} unexpectedly succeeded`);
  const blob = `${result.stdout}\n${result.stderr}`;
  if (!pattern.test(blob)) {
    throw new Error(`${label} rejected for an unexpected reason: ${blob.replace(/\s+/g, " ").slice(0, 400)}`);
  }
  console.log(`PASS ${label}`);
}

try {
  run(initdb, ["-D", dataDir, "-U", "tejas_proof", "--encoding=UTF8", "--locale=C", "-A", "trust"]);
  run(pgCtl, ["-D", dataDir, "-l", logFile, "-o", `-p ${port} -c listen_addresses=127.0.0.1`, "-w", "start"], false, "ignore");
  psqlExec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin;
    create table public.tejas_learn_students (
      id uuid primary key,
      full_name text not null,
      parent_name text not null,
      mobile text not null,
      email text not null unique,
      school_name text not null,
      password_hash text not null,
      stream_id text not null,
      class_level integer not null
    );
    create table public.tejas_learn_books (
      id text primary key,
      stream_id text not null,
      title text not null,
      source_filename text not null,
      publication_status text not null,
      fee_inr integer not null
    );
    create table public.tejas_learn_tests (
      id text primary key,
      book_id text not null references public.tejas_learn_books(id),
      test_number integer not null,
      paper_code text not null unique,
      question_count integer not null,
      publication_status text not null
    );
    create table public.tejas_learn_entitlements (
      id uuid primary key,
      student_id uuid not null references public.tejas_learn_students(id),
      book_id text not null references public.tejas_learn_books(id),
      amount_inr integer not null,
      included_mock_tests integer not null,
      status text not null,
      correction_source_entitlement_id uuid references public.tejas_learn_entitlements(id),
      correction_mode text
    );
    create table public.tejas_learn_attempts (
      id uuid primary key,
      student_id uuid not null references public.tejas_learn_students(id),
      test_id text not null references public.tejas_learn_tests(id),
      status text not null,
      max_score integer not null,
      answers jsonb not null default '{}'::jsonb
    );
    create table public.tejas_learn_audit (
      id uuid primary key,
      student_id uuid references public.tejas_learn_students(id),
      actor text not null,
      action_name text not null,
      reason text not null,
      before_state jsonb,
      after_state jsonb
    );
  `);
  run(psql, ["-h", "127.0.0.1", "-p", port, "-U", "tejas_proof", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-f", draft]);
  seed();

  const cleanupCall = `public.tejas_learn_preview_synthetic_cleanup('${student}'::uuid, '${source}'::uuid, '${grant}'::uuid, '${audit}'::uuid, '${actor}', '${reason}', '${email}')`;
  const auditCall = `public.tejas_learn_preview_synthetic_audit_id('${student}'::uuid, '${grant}'::uuid, '${actor}', '${reason}')`;
  expectReject(
    `select ${cleanupCall}`,
    "missing-jwt-fails-closed",
    /preview identity rejected/,
  );
  expectReject(
    withClaim(productionClaims, cleanupCall),
    "production-ref-fails-closed",
    /preview identity rejected/,
  );
  expectReject(
    withClaim(JSON.stringify({ ref: "nbeslngnrsagarosuaab", role: "authenticated" }), auditCall),
    "non-service-role-fails-closed",
    /preview identity rejected/,
  );

  const anon = psqlExec(
    `begin; select set_config('request.jwt.claims', '${previewClaims}', true); set role anon; select ${auditCall}; commit;`,
    true,
  );
  if (anon.status === 0 || !/permission denied/i.test(`${anon.stdout}\n${anon.stderr}`)) {
    throw new Error("anon was able to execute the audit lookup");
  }
  console.log("PASS anon-execute-revoked");

  const authenticated = psqlExec(
    `begin; select set_config('request.jwt.claims', '${previewClaims}', true); set role authenticated; select ${auditCall}; commit;`,
    true,
  );
  if (authenticated.status === 0 || !/permission denied/i.test(`${authenticated.stdout}\n${authenticated.stderr}`)) {
    throw new Error("authenticated was able to execute the audit lookup");
  }
  console.log("PASS authenticated-execute-revoked");

  const serviceRole = psqlValue(
    `begin; select set_config('request.jwt.claims', '${previewClaims}', true); set role service_role; select ${auditCall}; commit;`,
  );
  if (!serviceRole.split(/\s+/).includes(audit)) {
    throw new Error("service_role could not read the exact audit id");
  }
  console.log("PASS service-role-execute-granted");

  if (psqlValue("select count(*) from public.tejas_learn_students where id = '" + student + "'") !== "1") {
    throw new Error("rejected calls changed the synthetic student");
  }
  if (psqlValue("select count(*) from public.tejas_learn_students where id = '" + control + "'") !== "1") {
    throw new Error("control student was affected");
  }
  console.log("PASS rejected-calls-leave-rows");

  psqlExec(`insert into public.tejas_learn_attempts (id, student_id, test_id, status, max_score) values ('65000000-0000-4000-8000-000000000105', '${student}', 'synthetic-test', 'submitted', 1);`);
  expectReject(
    withClaim(previewClaims, cleanupCall),
    "attempt-row-aborts",
    /synthetic cleanup rejected/,
  );
  psqlExec("delete from public.tejas_learn_attempts where student_id = '" + student + "';");
  if (psqlValue("select count(*) from public.tejas_learn_audit where id = '" + audit + "'") !== "1") {
    throw new Error("attempt abort did not roll back");
  }
  console.log("PASS attempt-abort-rolls-back");

  const discovered = psqlValue(withClaim(previewClaims, auditCall));
  if (discovered !== audit) throw new Error("audit discovery did not return the single exact row");
  console.log("PASS exact-audit-discovery");

  psqlExec(`insert into public.tejas_learn_audit (id, student_id, actor, action_name, reason, after_state) values ('65000000-0000-4000-8000-000000000106', '${student}', '${actor}', 'correct-stream', '${reason}', jsonb_build_object('grantedEntitlementId', '${grant}', 'sourceEntitlementId', '${source}'));`);
  expectReject(
    withClaim(previewClaims, auditCall),
    "multiple-audit-matches-fail-closed",
    /synthetic audit match rejected/,
  );
  psqlExec("delete from public.tejas_learn_audit where id = '65000000-0000-4000-8000-000000000106';");

  psqlExec(`
    create function public.proof_block_cleanup() returns trigger language plpgsql as $fn$
    begin
      insert into public.tejas_learn_attempts (id, student_id, test_id, status, max_score)
      values ('65000000-0000-4000-8000-000000000107', old.student_id, 'synthetic-test', 'submitted', 1);
      return old;
    end;
    $fn$;
    create trigger proof_block_cleanup after delete on public.tejas_learn_audit
    for each row execute function public.proof_block_cleanup();
  `);
  expectReject(
    withClaim(previewClaims, cleanupCall),
    "mid-delete-failure-rolls-back",
    /synthetic cleanup rejected/,
  );
  if (psqlValue("select count(*) from public.tejas_learn_audit where id = '" + audit + "'") !== "1") {
    throw new Error("mid-delete failure did not restore the audit row");
  }
  psqlExec("drop trigger proof_block_cleanup on public.tejas_learn_audit; drop function public.proof_block_cleanup();");
  psqlExec(withClaim(previewClaims, cleanupCall));
  const remaining = psqlValue(
    `select count(*) from (
      select id from public.tejas_learn_students where id in ('${student}', '${source}', '${grant}', '${audit}')
      union all select id from public.tejas_learn_entitlements where id in ('${source}', '${grant}')
      union all select id from public.tejas_learn_audit where id = '${audit}'
    ) rows`,
  );
  if (remaining !== "0") throw new Error("cleanup left a recorded row");
  if (psqlValue("select count(*) from public.tejas_learn_students where id = '" + control + "'") !== "1") {
    throw new Error("cleanup removed the control student");
  }
  console.log("PASS exact-cleanup-preserves-control-student");
} finally {
  spawnSync(pgCtl, ["-D", dataDir, "-m", "immediate", "-w", "stop"], { encoding: "utf8", windowsHide: true, stdio: "ignore" });
  rmSync(dataDir, { recursive: true, force: true });
}
