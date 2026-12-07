-- HELD DRAFT — Preview-only synthetic correction cleanup.
-- DO NOT APPLY to Production (zapccpipwxduzlnvjdmy).
-- DO NOT APPLY to the shared Preview database until a separate Owner
-- approval names that exact apply. This file is proven only on a disposable
-- local PostgreSQL cluster.
--
-- Identity:
--   This function reads request.jwt.claims. Values present in that setting
--   are not by themselves proof that a JWT signature was verified.
--   A SQL session can replace the same setting with set_config.
--   PostgREST may copy claim values into that setting after its own check.
--   This function does not perform that check and does not load a signing key.
--   Reading the setting does not prove a signature and is not Gate 12.
--   The filter accepts only ref nbeslngnrsagarosuaab and role service_role.
--   A missing claim, a Production ref, or any other ref raises before any read
--   or delete. There is no caller-supplied project argument and no writable
--   sentinel.
--   An ordinary session that does not set the claim fails closed.
--
-- Privileges:
--   SECURITY DEFINER, search_path = pg_catalog, schema-qualified tables.
--   EXECUTE is revoked from PUBLIC, anon and authenticated, including the
--   Supabase default privilege that grants EXECUTE to those roles.
--   EXECUTE is granted only to service_role.
--   No browser route may expose these functions.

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

create or replace function public.tejas_learn_preview_synthetic_audit_id(
  p_student uuid,
  p_grant uuid,
  p_actor text,
  p_reason text
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  found_id uuid;
  found_count integer;
begin
  perform public.tejas_learn_preview_service_identity();
  select pg_catalog.count(*)::integer
    into found_count
  from public.tejas_learn_audit
  where student_id = p_student
    and action_name = 'correct-stream'
    and actor = p_actor
    and reason = p_reason
    and after_state->>'grantedEntitlementId' = p_grant::text;
  if found_count <> 1 then
    raise exception 'synthetic audit match rejected';
  end if;
  select id
    into found_id
  from public.tejas_learn_audit
  where student_id = p_student
    and action_name = 'correct-stream'
    and actor = p_actor
    and reason = p_reason
    and after_state->>'grantedEntitlementId' = p_grant::text;
  return found_id;
end;
$$;

create or replace function public.tejas_learn_preview_synthetic_cleanup(
  p_student uuid,
  p_source uuid,
  p_grant uuid,
  p_audit uuid,
  p_actor text,
  p_reason text,
  p_email text
) returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  student_email text;
  attempt_count integer;
  source_student uuid;
  source_status text;
  grant_student uuid;
  grant_source uuid;
  grant_mode text;
  other_entitlements integer;
  other_audits integer;
  deleted integer;
begin
  perform public.tejas_learn_preview_service_identity();

  select email
    into student_email
  from public.tejas_learn_students
  where id = p_student
  for update;
  if not found or student_email is distinct from p_email then
    raise exception 'synthetic cleanup rejected';
  end if;

  select pg_catalog.count(*)::integer
    into attempt_count
  from public.tejas_learn_attempts
  where student_id = p_student;
  if attempt_count <> 0 then
    raise exception 'synthetic cleanup rejected';
  end if;

  select student_id, status
    into source_student, source_status
  from public.tejas_learn_entitlements
  where id = p_source
  for update;
  if not found
     or source_student is distinct from p_student
     or source_status is distinct from 'superseded' then
    raise exception 'synthetic cleanup rejected';
  end if;

  select student_id, correction_source_entitlement_id, correction_mode
    into grant_student, grant_source, grant_mode
  from public.tejas_learn_entitlements
  where id = p_grant
  for update;
  if not found
     or grant_student is distinct from p_student
     or grant_source is distinct from p_source
     or grant_mode is distinct from 'move' then
    raise exception 'synthetic cleanup rejected';
  end if;

  select pg_catalog.count(*)::integer
    into other_entitlements
  from public.tejas_learn_entitlements
  where student_id = p_student
    and id <> p_source
    and id <> p_grant;
  if other_entitlements <> 0 then
    raise exception 'synthetic cleanup rejected';
  end if;

  select pg_catalog.count(*)::integer
    into other_audits
  from public.tejas_learn_audit
  where student_id = p_student
    and id <> p_audit;
  if other_audits <> 0 then
    raise exception 'synthetic cleanup rejected';
  end if;

  if not exists (
    select 1
    from public.tejas_learn_audit
    where id = p_audit
      and student_id = p_student
      and action_name = 'correct-stream'
      and actor = p_actor
      and reason = p_reason
      and after_state->>'grantedEntitlementId' = p_grant::text
      and after_state->>'sourceEntitlementId' = p_source::text
  ) then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_audit
  where id = p_audit
    and student_id = p_student
    and action_name = 'correct-stream'
    and actor = p_actor
    and reason = p_reason;
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;

  delete from public.tejas_learn_entitlements
  where id = p_grant
    and student_id = p_student
    and correction_source_entitlement_id = p_source
    and correction_mode = 'move';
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
    and email = p_email;
  get diagnostics deleted = row_count;
  if deleted <> 1 then
    raise exception 'synthetic cleanup rejected';
  end if;
end;
$$;

revoke all on function public.tejas_learn_preview_service_identity() from public;
revoke all on function public.tejas_learn_preview_synthetic_audit_id(uuid, uuid, text, text) from public;
revoke all on function public.tejas_learn_preview_synthetic_cleanup(uuid, uuid, uuid, uuid, text, text, text) from public;

do $revoke_api_roles$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.tejas_learn_preview_service_identity() from anon';
    execute 'revoke all on function public.tejas_learn_preview_synthetic_audit_id(uuid, uuid, text, text) from anon';
    execute 'revoke all on function public.tejas_learn_preview_synthetic_cleanup(uuid, uuid, uuid, uuid, text, text, text) from anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.tejas_learn_preview_service_identity() from authenticated';
    execute 'revoke all on function public.tejas_learn_preview_synthetic_audit_id(uuid, uuid, text, text) from authenticated';
    execute 'revoke all on function public.tejas_learn_preview_synthetic_cleanup(uuid, uuid, uuid, uuid, text, text, text) from authenticated';
  end if;
end
$revoke_api_roles$;

do $grant_service_role$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'grant execute on function public.tejas_learn_preview_service_identity() to service_role';
    execute 'grant execute on function public.tejas_learn_preview_synthetic_audit_id(uuid, uuid, text, text) to service_role';
    execute 'grant execute on function public.tejas_learn_preview_synthetic_cleanup(uuid, uuid, uuid, uuid, text, text, text) to service_role';
  end if;
end
$grant_service_role$;

commit;
