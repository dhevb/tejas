-- Local synthetic move-only cleanup. Not a migration. Do not install on Preview or Production.
-- Calls tejas_learn_gateway_identity() before any delete. The caller cannot pass a proof.
-- The connection login must be tejas_gate9_gateway. SET ROLE does not qualify.
-- Delete order: audit, move grant, superseded source, student.
-- A verified entitlement, a transaction reference, or a non-synthetic email is rejected.

drop function if exists public.tejas_learn_gateway_cleanup(text, uuid, uuid, text);

create or replace function public.tejas_learn_gateway_cleanup(
  p_student uuid,
  p_audit uuid,
  p_email text
) returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  student_email text;
  source_id uuid;
  grant_id uuid;
  deleted integer;
begin
  perform public.tejas_learn_gateway_identity();
  if p_email is null
     or p_email !~ '^tejas\.local\.synthetic\+[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}@example\.test$' then
    raise exception 'synthetic cleanup rejected';
  end if;

  select students.email
    into student_email
  from public.tejas_learn_students as students
  where students.id = p_student
  for update;
  if student_email is distinct from p_email then
    raise exception 'synthetic cleanup rejected';
  end if;

  if exists (
    select 1 from public.tejas_learn_attempts as attempts where attempts.student_id = p_student
  ) then
    raise exception 'synthetic cleanup rejected';
  end if;

  if exists (
    select 1
    from public.tejas_learn_entitlements as entitlements
    where entitlements.student_id = p_student
      and (
        entitlements.transaction_reference is not null
        or entitlements.verified_at is not null
        or entitlements.verified_by is not null
        or entitlements.status in ('verified', 'reported', 'rejected')
        or entitlements.note is distinct from 'LOCAL-SYNTHETIC'
      )
  ) then
    raise exception 'synthetic cleanup rejected';
  end if;

  if (
    select pg_catalog.count(*)
    from public.tejas_learn_entitlements as entitlements
    where entitlements.student_id = p_student
  ) <> 2 or (
    select pg_catalog.count(*)
    from public.tejas_learn_audit as audits
    where audits.student_id = p_student
  ) <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  select entitlements.id
    into source_id
  from public.tejas_learn_entitlements as entitlements
  where entitlements.student_id = p_student
    and entitlements.status = 'superseded'
    and entitlements.correction_mode is null
    and entitlements.correction_source_entitlement_id is null
    and entitlements.amount_inr = 49
    and entitlements.note = 'LOCAL-SYNTHETIC';
  if source_id is null then
    raise exception 'synthetic cleanup rejected';
  end if;

  select entitlements.id
    into grant_id
  from public.tejas_learn_entitlements as entitlements
  where entitlements.student_id = p_student
    and entitlements.status = 'unpaid'
    and entitlements.correction_mode = 'move'
    and entitlements.correction_source_entitlement_id = source_id
    and entitlements.correction_capacity_unit = 1
    and entitlements.amount_inr = 49
    and entitlements.note = 'LOCAL-SYNTHETIC';
  if grant_id is null then
    raise exception 'synthetic cleanup rejected';
  end if;

  if not exists (
    select 1
    from public.tejas_learn_audit as audits
    where audits.id = p_audit
      and audits.student_id = p_student
      and audits.actor = 'tejas-local-synthetic'
      and audits.action_name = 'correct-stream'
      and audits.reason = 'LOCAL-SYNTHETIC-' || p_student::text
      and audits.after_state->>'grantedEntitlementId' = grant_id::text
      and audits.after_state->>'sourceEntitlementId' = source_id::text
  ) then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_audit as audits
  where audits.id = p_audit
    and audits.student_id = p_student
    and audits.action_name = 'correct-stream';
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_entitlements as entitlements
  where entitlements.id = grant_id
    and entitlements.student_id = p_student
    and entitlements.correction_mode = 'move'
    and entitlements.correction_source_entitlement_id = source_id;
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_entitlements as entitlements
  where entitlements.id = source_id
    and entitlements.student_id = p_student
    and entitlements.status = 'superseded';
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  if exists (
    select 1 from public.tejas_learn_audit as audits where audits.student_id = p_student
  ) or exists (
    select 1 from public.tejas_learn_entitlements as entitlements where entitlements.student_id = p_student
  ) then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_students as students
  where students.id = p_student
    and students.email = p_email;
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;
end;
$$;

-- The definer is the installing table owner, not tejas_gate9_gateway and not an API role.
-- The key owner remains tejas_gate9_owner and is not granted these tables.
do $cleanup_owner$
begin
  execute 'alter function public.tejas_learn_gateway_cleanup(uuid, uuid, text) owner to ' || pg_catalog.quote_ident(session_user);
end
$cleanup_owner$;

revoke all on function public.tejas_learn_gateway_cleanup(uuid, uuid, text) from public;

do $revoke_cleanup$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.tejas_learn_gateway_cleanup(uuid, uuid, text) from anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.tejas_learn_gateway_cleanup(uuid, uuid, text) from authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'revoke all on function public.tejas_learn_gateway_cleanup(uuid, uuid, text) from service_role';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticator') then
    execute 'revoke all on function public.tejas_learn_gateway_cleanup(uuid, uuid, text) from authenticator';
  end if;
end
$revoke_cleanup$;

grant execute on function public.tejas_learn_gateway_cleanup(uuid, uuid, text) to tejas_gate9_gateway;
