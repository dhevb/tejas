-- HELD MIGRATION DRAFT — Phase 10 (Vinayak email correction). DO NOT APPLY
-- without a separate Owner approval and a reviewed deployment. Applying this
-- draft only creates the RPC used by POST /api/learn/staff/student-email;
-- it changes no existing rows by itself.
--
-- Corrects a student's login email after out-of-band ownership verification.
-- Mirrors tejas_learn_correct_registration: security definer, service_role
-- only, appends a tejas_learn_audit row with both emails masked.
--
-- Rollback: drop function public.tejas_learn_correct_email(uuid, text, text, text);
-- (The function only acts when called; dropping it fully removes the feature
-- and cannot affect existing student rows.)

create or replace function public.tejas_learn_correct_email(
  p_student uuid,
  p_email text,
  p_actor text,
  p_reason text
) returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  old_email text;
begin
  if p_reason is null or pg_catalog.length(pg_catalog.btrim(p_reason)) < 10 then
    raise exception 'an ownership-verification reason is required';
  end if;
  if p_email is null or p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
    raise exception 'a valid email address is required';
  end if;

  select email into old_email
  from public.tejas_learn_students
  where id = p_student
  for update;
  if old_email is null then
    raise exception 'student not found';
  end if;
  if old_email = lower(p_email) then
    raise exception 'that is already the account email';
  end if;
  if exists (
    select 1 from public.tejas_learn_students
    where id <> p_student and lower(email) = lower(p_email)
  ) then
    raise exception 'another account already uses that email';
  end if;

  update public.tejas_learn_students
  set email = lower(p_email)
  where id = p_student;

  insert into public.tejas_learn_audit (actor, action_name, reason, student_id, before_state, after_state)
  values (
    p_actor, 'correct-email', p_reason, p_student,
    pg_catalog.jsonb_build_object('email', pg_catalog.left(old_email, 2) || '***@' || pg_catalog.split_part(old_email, '@', 2)),
    pg_catalog.jsonb_build_object('email', pg_catalog.left(lower(p_email), 2) || '***@' || pg_catalog.split_part(lower(p_email), '@', 2))
  );
end;
$$;

revoke all on function public.tejas_learn_correct_email(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.tejas_learn_correct_email(uuid, text, text, text) to service_role;
