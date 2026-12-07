-- HELD DRAFT 004 — Preview-only synthetic payment and correction cleanup.
-- DO NOT APPLY to Production (zapccpipwxduzlnvjdmy).
-- DO NOT APPLY to the shared Preview database. Gate 12 is unresolved:
-- request.jwt.claims is not proof that a JWT signature was verified.
-- Draft 003 remains held and must not be installed.
-- This file is for a disposable local PostgreSQL proof only.
--
-- No new table and no new column. The public register function assigns the
-- student id after the email is stored, so it cannot create the derived
-- example.test email this cleanup requires.
--
-- A qualifying fixture has exactly two entitlements and exactly three audits:
-- report-payment, review-payment, and correct-stream. Any other audit,
-- attempt, or entitlement aborts the cleanup before a committed delete.

begin;

create or replace function public.tejas_learn_preview_service_identity()
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  claims text;
  token jsonb;
  project_ref text;
  token_role text;
begin
  -- This is a closed-fail filter, not a signature check. PostgREST can set
  -- this GUC only after verifying a JWT, but a SQL session can set the same
  -- GUC with set_config. The function does not load a signing key.
  claims := pg_catalog.current_setting('request.jwt.claims', true);
  if claims is null or pg_catalog.btrim(claims) = '' then
    raise exception 'preview identity rejected';
  end if;
  begin
    token := claims::jsonb;
  exception
    when invalid_text_representation then
      raise exception 'preview identity rejected';
  end;
  project_ref := token->>'ref';
  token_role := token->>'role';
  if project_ref is distinct from 'nbeslngnrsagarosuaab'
     or token_role is distinct from 'service_role'
     or project_ref = 'zapccpipwxduzlnvjdmy' then
    raise exception 'preview identity rejected';
  end if;
end;
$$;

create or replace function public.tejas_learn_preview_synthetic_cleanup_v4(
  p_student uuid,
  p_source uuid,
  p_grant uuid,
  p_actor text
) returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  expected_email text;
  student_email text;
  student_name text;
  student_parent text;
  student_school text;
  student_mobile text;
  attempt_count integer;
  entitlement_count integer;
  source_student uuid;
  source_book text;
  source_status text;
  source_reference text;
  source_note text;
  source_verified_by text;
  grant_student uuid;
  grant_book text;
  grant_source uuid;
  grant_mode text;
  grant_status text;
  grant_reference text;
  grant_note text;
  grant_verified_by text;
  audit_count integer;
  report_count integer;
  review_count integer;
  stream_count integer;
  report_id uuid;
  review_id uuid;
  stream_audit_id uuid;
  deleted integer;
begin
  perform public.tejas_learn_preview_service_identity();
  if p_student is null or p_source is null or p_grant is null or p_source = p_grant then
    raise exception 'synthetic cleanup rejected';
  end if;
  if pg_catalog.btrim(coalesce(p_actor, '')) is distinct from 'TEJAS PR138 SYNTHETIC ACTOR' then
    raise exception 'synthetic audit match rejected';
  end if;

  expected_email := 'tejas.pr138.' || pg_catalog.replace(p_student::text, '-', '') || '@example.test';

  select email, full_name, parent_name, school_name, mobile
    into student_email, student_name, student_parent, student_school, student_mobile
  from public.tejas_learn_students
  where id = p_student
  for update;
  if not found
     or student_email is distinct from expected_email
     or student_name is distinct from 'TEJAS PR138 SYNTHETIC'
     or student_parent is distinct from 'TEJAS PR138 SYNTHETIC PARENT'
     or student_school is distinct from 'TEJAS PR138 SYNTHETIC SCHOOL'
     or student_mobile is distinct from '6000000138' then
    raise exception 'synthetic marker rejected';
  end if;

  select pg_catalog.count(*)::integer
    into attempt_count
  from public.tejas_learn_attempts
  where student_id = p_student;
  if attempt_count <> 0 then
    raise exception 'synthetic cleanup rejected';
  end if;

  select pg_catalog.count(*)::integer
    into entitlement_count
  from public.tejas_learn_entitlements
  where student_id = p_student;
  if entitlement_count <> 2 then
    raise exception 'synthetic entitlement rejected';
  end if;

  select student_id, book_id, status, transaction_reference, note, verified_by
    into source_student, source_book, source_status, source_reference, source_note, source_verified_by
  from public.tejas_learn_entitlements
  where id = p_source
  for update;
  if not found
     or source_student is distinct from p_student
     or source_status is distinct from 'superseded'
     or source_book is null
     or source_reference is null
     or pg_catalog.char_length(source_reference) < 6
     or pg_catalog.char_length(source_reference) > 80
     or pg_catalog.left(source_reference, 5) = 'CORR-'
     or source_verified_by is distinct from 'TEJAS PR138 SYNTHETIC ACTOR'
     or source_note is null then
    raise exception 'synthetic entitlement rejected';
  end if;

  select student_id, book_id, correction_source_entitlement_id, correction_mode, status, transaction_reference, note, verified_by
    into grant_student, grant_book, grant_source, grant_mode, grant_status, grant_reference, grant_note, grant_verified_by
  from public.tejas_learn_entitlements
  where id = p_grant
  for update;
  if not found
     or grant_student is distinct from p_student
     or grant_source is distinct from p_source
     or grant_mode is distinct from 'move'
     or grant_status is distinct from 'verified'
     or grant_book is null
     or grant_book = source_book
     or grant_reference is distinct from 'CORR-' || pg_catalog.replace(p_grant::text, '-', '')
     or grant_verified_by is distinct from 'TEJAS PR138 SYNTHETIC ACTOR'
     or grant_note is distinct from 'Owner stream correction allocation. Not a new payment.' then
    raise exception 'synthetic entitlement rejected';
  end if;

  if source_note is distinct from
     'Reported by the student. Content stays locked until staff verification. Re-allocated by Owner stream correction to '
     || grant_book
     || '; payment history preserved.' then
    raise exception 'synthetic entitlement rejected';
  end if;

  select pg_catalog.count(*)::integer
    into audit_count
  from public.tejas_learn_audit
  where student_id = p_student;
  if audit_count <> 3 then
    raise exception 'synthetic audit match rejected';
  end if;

  select pg_catalog.count(*)::integer, pg_catalog.min(id::text)::uuid
    into report_count, report_id
  from public.tejas_learn_audit
  where student_id = p_student
    and action_name = 'report-payment'
    and actor = 'student'
    and reason = 'Student reported a payment reference.'
    and after_state = pg_catalog.jsonb_build_object('bookId', source_book, 'amountInr', 49);
  if report_count <> 1 then
    raise exception 'synthetic audit match rejected';
  end if;

  select pg_catalog.count(*)::integer, pg_catalog.min(id::text)::uuid
    into review_count, review_id
  from public.tejas_learn_audit
  where student_id = p_student
    and action_name = 'review-payment'
    and actor = 'TEJAS PR138 SYNTHETIC ACTOR'
    and reason = 'TEJAS PR138 SYNTHETIC VERIFY'
    and after_state = pg_catalog.jsonb_build_object('bookId', source_book, 'decision', 'verified');
  if review_count <> 1 then
    raise exception 'synthetic audit match rejected';
  end if;

  select pg_catalog.count(*)::integer, pg_catalog.min(id::text)::uuid
    into stream_count, stream_audit_id
  from public.tejas_learn_audit
  where student_id = p_student
    and action_name = 'correct-stream'
    and actor = 'TEJAS PR138 SYNTHETIC ACTOR'
    and reason = 'TEJAS PR138 SYNTHETIC CORRECTION'
    and after_state->>'grantedEntitlementId' = p_grant::text
    and after_state->>'sourceEntitlementId' = p_source::text
    and after_state->>'grantedBookId' = grant_book
    and after_state->>'sourceBookId' = source_book
    and after_state->>'correctionMode' = 'move'
    and after_state->>'allocatedAmountInr' = '49'
    and after_state->>'sourceReferenceMasked' = '••••' || pg_catalog.right(source_reference, 4);
  if stream_count <> 1 then
    raise exception 'synthetic audit match rejected';
  end if;

  if report_id = review_id or report_id = stream_audit_id or review_id = stream_audit_id then
    raise exception 'synthetic audit match rejected';
  end if;

  delete from public.tejas_learn_audit
  where student_id = p_student
    and (
      (id = report_id and action_name = 'report-payment')
      or (id = review_id and action_name = 'review-payment')
      or (id = stream_audit_id and action_name = 'correct-stream')
    );
  get diagnostics deleted = row_count;
  if deleted <> 3 then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_entitlements
  where id = p_grant
    and student_id = p_student
    and correction_source_entitlement_id = p_source
    and correction_mode = 'move'
    and status = 'verified';
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_entitlements
  where id = p_source
    and student_id = p_student
    and status = 'superseded';
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  if exists (
    select 1 from public.tejas_learn_attempts where student_id = p_student
  ) or exists (
    select 1 from public.tejas_learn_entitlements where student_id = p_student
  ) or exists (
    select 1 from public.tejas_learn_audit where student_id = p_student
  ) then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_students
  where id = p_student
    and email = expected_email
    and full_name = 'TEJAS PR138 SYNTHETIC'
    and parent_name = 'TEJAS PR138 SYNTHETIC PARENT'
    and school_name = 'TEJAS PR138 SYNTHETIC SCHOOL'
    and mobile = '6000000138';
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;
end;
$$;

revoke all on function public.tejas_learn_preview_service_identity() from public;
revoke all on function public.tejas_learn_preview_synthetic_cleanup_v4(uuid, uuid, uuid, text) from public;

do $revoke_api_roles$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.tejas_learn_preview_service_identity() from anon';
    execute 'revoke all on function public.tejas_learn_preview_synthetic_cleanup_v4(uuid, uuid, uuid, text) from anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.tejas_learn_preview_service_identity() from authenticated';
    execute 'revoke all on function public.tejas_learn_preview_synthetic_cleanup_v4(uuid, uuid, uuid, text) from authenticated';
  end if;
end
$revoke_api_roles$;

do $grant_service_role$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.tejas_learn_preview_service_identity() to service_role';
    execute 'grant execute on function public.tejas_learn_preview_synthetic_cleanup_v4(uuid, uuid, uuid, text) to service_role';
  end if;
end
$grant_service_role$;

commit;
