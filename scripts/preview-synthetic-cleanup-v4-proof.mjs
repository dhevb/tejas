/**
 * Disposable local PostgreSQL proof for Draft 004.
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
  "supabase/held-migrations/20261206000400_tejas_learn_preview_synthetic_cleanup_v4_DRAFT.sql",
);
const binDir =
  process.env.TEJAS_POSTGRES_BIN ??
  path.join(process.env.LOCALAPPDATA ?? "", "tejas-pg17", "pgsql", "bin");
const postgres = path.join(binDir, "postgres.exe");
const initdb = path.join(binDir, "initdb.exe");
const pgCtl = path.join(binDir, "pg_ctl.exe");
const psql = path.join(binDir, "psql.exe");
const port = process.env.TEJAS_CLEANUP_V4_PROOF_PORT ?? "55482";

const student = "65000000-0000-4000-8000-000000000201";
const source = "65000000-0000-4000-8000-000000000202";
const grant = "65000000-0000-4000-8000-000000000203";
const report = "65000000-0000-4000-8000-000000000204";
const review = "65000000-0000-4000-8000-000000000205";
const stream = "65000000-0000-4000-8000-000000000206";
const control = "65000000-0000-4000-8000-000000000299";
const controlSource = "65000000-0000-4000-8000-000000000291";
const controlGrant = "65000000-0000-4000-8000-000000000292";
const controlAudit = "65000000-0000-4000-8000-000000000293";
const actor = "TEJAS PR138 SYNTHETIC ACTOR";
const email = `tejas.pr138.${student.replace(/-/g, "")}@example.test`;
const previewClaims = JSON.stringify({ ref: "nbeslngnrsagarosuaab", role: "service_role" });
const productionClaims = JSON.stringify({ ref: "zapccpipwxduzlnvjdmy", role: "service_role" });

if (!existsSync(postgres) || !existsSync(initdb) || !existsSync(pgCtl) || !existsSync(psql)) {
  console.log("SKIP local-postgres-binary-unavailable");
  process.exit(0);
}

const dataDir = mkdtempSync(path.join(tmpdir(), "tejas-cleanup-v4-"));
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
  const sourceNote =
    "Reported by the student. Content stays locked until staff verification. Re-allocated by Owner stream correction to eng-class-07; payment history preserved.";
  psqlExec(`
    insert into public.tejas_learn_books (id, stream_id, title, source_filename, publication_status, fee_inr)
    values
      ('mat-class-07', 'mathematics', 'Synthetic mathematics', 'synthetic.pdf', 'published', 49),
      ('eng-class-07', 'english', 'Synthetic english', 'synthetic.pdf', 'published', 49);
    insert into public.tejas_learn_tests (id, book_id, test_number, paper_code, question_count, publication_status)
    values ('synthetic-test', 'mat-class-07', 1, 'SYNTHETIC-PAPER', 1, 'published');
    insert into public.tejas_learn_students (id, full_name, parent_name, mobile, email, school_name, password_hash, stream_id, class_level)
    values
      ('${student}', 'TEJAS PR138 SYNTHETIC', 'TEJAS PR138 SYNTHETIC PARENT', '6000000138', '${email}', 'TEJAS PR138 SYNTHETIC SCHOOL', 'not-a-real-hash', 'english', 7),
      ('${control}', 'Control Student', 'Control Parent', '9000000299', 'control-pr138@example.com', 'Control School', 'not-a-real-hash', 'english', 7);
    insert into public.tejas_learn_entitlements (
      id, student_id, book_id, amount_inr, included_mock_tests, status, transaction_reference, note, verified_by, correction_mode, correction_source_entitlement_id
    ) values
      ('${source}', '${student}', 'mat-class-07', 49, 0, 'superseded', 'SYNTH138PAY', '${sourceNote}', '${actor}', null, null),
      ('${grant}', '${student}', 'eng-class-07', 49, 0, 'verified', 'CORR-${grant.replace(/-/g, "")}', 'Owner stream correction allocation. Not a new payment.', '${actor}', 'move', '${source}'),
      ('${controlSource}', '${control}', 'mat-class-07', 49, 0, 'superseded', 'CONTROL138PAY', '${sourceNote}', '${actor}', null, null),
      ('${controlGrant}', '${control}', 'eng-class-07', 49, 0, 'verified', 'CORR-${controlGrant.replace(/-/g, "")}', 'Owner stream correction allocation. Not a new payment.', '${actor}', 'move', '${controlSource}');
    insert into public.tejas_learn_audit (id, student_id, actor, action_name, reason, after_state)
    values
      ('${report}', '${student}', 'student', 'report-payment', 'Student reported a payment reference.', jsonb_build_object('bookId', 'mat-class-07', 'amountInr', 49)),
      ('${review}', '${student}', '${actor}', 'review-payment', 'TEJAS PR138 SYNTHETIC VERIFY', jsonb_build_object('bookId', 'mat-class-07', 'decision', 'verified')),
      ('${stream}', '${student}', '${actor}', 'correct-stream', 'TEJAS PR138 SYNTHETIC CORRECTION', jsonb_build_object('grantedEntitlementId', '${grant}', 'sourceEntitlementId', '${source}', 'grantedBookId', 'eng-class-07', 'sourceBookId', 'mat-class-07', 'correctionMode', 'move', 'allocatedAmountInr', 49, 'sourceReferenceMasked', repeat(chr(8226), 4) || '8PAY')),
      ('${controlAudit}', '${control}', 'student', 'report-payment', 'Student reported a payment reference.', jsonb_build_object('bookId', 'mat-class-07', 'amountInr', 49));
  `);
}

function withClaim(claims, call) {
  return `select ${call} from (select set_config('request.jwt.claims', '${claims}', true) as claims) claim`;
}

function cleanupCall(id = student, sourceId = source, grantId = grant, actorValue = actor) {
  return `public.tejas_learn_preview_synthetic_cleanup_v4('${id}'::uuid, '${sourceId}'::uuid, '${grantId}'::uuid, '${actorValue}')`;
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

function syntheticStillPresent() {
  return psqlValue(`select count(*) from public.tejas_learn_students where id = '${student}'`) === "1"
    && psqlValue(`select count(*) from public.tejas_learn_audit where student_id = '${student}'`) === "3"
    && psqlValue(`select count(*) from public.tejas_learn_entitlements where student_id = '${student}'`) === "2";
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
      transaction_reference text,
      note text,
      verified_by text,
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

  expectReject(`select ${cleanupCall()}`, "missing-jwt-fails-closed", /preview identity rejected/);
  expectReject(withClaim(productionClaims, cleanupCall()), "production-ref-fails-closed", /preview identity rejected/);
  expectReject(
    withClaim(previewClaims, cleanupCall(control)),
    "real-student-control-rejected",
    /synthetic marker rejected/,
  );
  if (psqlValue(`select count(*) from public.tejas_learn_students where id = '${control}'`) !== "1") {
    throw new Error("control student was removed");
  }
  if (psqlValue(`select count(*) from public.tejas_learn_audit where id = '${controlAudit}'`) !== "1") {
    throw new Error("unrelated audit was removed");
  }
  console.log("PASS unrelated-audit-preserved");

  expectReject(withClaim(previewClaims, cleanupCall(student, controlSource, grant)), "wrong-entitlement-rejected", /synthetic entitlement rejected/);
  expectReject(withClaim(previewClaims, cleanupCall(student, source, grant, "recovery")), "wrong-actor-rejected", /synthetic audit match rejected/);

  psqlExec(`update public.tejas_learn_students set email = 'ordinary-student@example.com' where id = '${student}'`);
  expectReject(withClaim(previewClaims, cleanupCall()), "wrong-email-rejected", /synthetic marker rejected/);
  psqlExec(`update public.tejas_learn_students set email = '${email}' where id = '${student}'`);

  psqlExec(`update public.tejas_learn_audit set reason = 'A normal correction reason.' where id = '${stream}'`);
  expectReject(withClaim(previewClaims, cleanupCall()), "wrong-reason-rejected", /synthetic audit match rejected/);
  psqlExec(`update public.tejas_learn_audit set reason = 'TEJAS PR138 SYNTHETIC CORRECTION' where id = '${stream}'`);

  psqlExec(`insert into public.tejas_learn_audit (id, student_id, actor, action_name, reason) values ('65000000-0000-4000-8000-000000000207', '${student}', 'student', 'register', 'Student registered. Stream and class were stored from the form and locked.')`);
  expectReject(withClaim(previewClaims, cleanupCall()), "unexpected-audit-rejected", /synthetic audit match rejected/);
  psqlExec(`delete from public.tejas_learn_audit where id = '65000000-0000-4000-8000-000000000207'`);
  if (!syntheticStillPresent()) throw new Error("rejected calls changed the synthetic fixture");
  console.log("PASS rejected-calls-leave-fixture");

  psqlExec(`
    create function public.proof_block_cleanup() returns trigger language plpgsql as $fn$
    begin
      insert into public.tejas_learn_attempts (id, student_id, test_id, status, max_score)
      values (gen_random_uuid(), old.student_id, 'synthetic-test', 'submitted', 1);
      return old;
    end;
    $fn$;
    create trigger proof_block_cleanup after delete on public.tejas_learn_audit
    for each row execute function public.proof_block_cleanup();
  `);
  expectReject(withClaim(previewClaims, cleanupCall()), "mid-delete-failure-rolls-back", /synthetic cleanup rejected/);
  if (!syntheticStillPresent()) throw new Error("mid-delete failure did not restore the fixture");
  if (psqlValue(`select count(*) from public.tejas_learn_attempts where student_id = '${student}'`) !== "0") {
    throw new Error("mid-delete failure left an attempt");
  }
  psqlExec("drop trigger proof_block_cleanup on public.tejas_learn_audit; drop function public.proof_block_cleanup();");

  psqlExec(withClaim(previewClaims, cleanupCall()));
  if (psqlValue(`select count(*) from public.tejas_learn_students where id = '${student}'`) !== "0") {
    throw new Error("cleanup left the synthetic student");
  }
  if (psqlValue(`select count(*) from public.tejas_learn_entitlements where id in ('${source}', '${grant}')`) !== "0") {
    throw new Error("cleanup left a synthetic entitlement");
  }
  if (psqlValue(`select count(*) from public.tejas_learn_audit where id in ('${report}', '${review}', '${stream}')`) !== "0") {
    throw new Error("cleanup left a synthetic audit");
  }
  if (psqlValue(`select count(*) from public.tejas_learn_students where id = '${control}'`) !== "1") {
    throw new Error("cleanup removed the control student");
  }
  if (psqlValue(`select count(*) from public.tejas_learn_audit where id = '${controlAudit}'`) !== "1") {
    throw new Error("cleanup removed the unrelated audit");
  }
  console.log("PASS exact-workflow-cleanup");

  expectReject(withClaim(previewClaims, cleanupCall()), "repeated-cleanup-rejected", /synthetic marker rejected/);
  if (psqlValue(`select count(*) from public.tejas_learn_audit where id = '${controlAudit}'`) !== "1") {
    throw new Error("repeated call removed the unrelated audit");
  }
  console.log("PASS repeated-call-preserves-other-rows");
} finally {
  spawnSync(pgCtl, ["-D", dataDir, "-m", "immediate", "-w", "stop"], { encoding: "utf8", windowsHide: true, stdio: "ignore" });
  rmSync(dataDir, { recursive: true, force: true });
}
