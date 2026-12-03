-- HELD MIGRATION DRAFT — Phase 12 (PR #105 race fix). DO NOT APPLY without a
-- separate Owner approval and a reviewed deployment. Applying this draft only
-- creates the atomic redemption RPC; it changes no existing rows by itself.
--
-- Problem: the legacy remote redemption reads the audit trail, decides, then
-- writes. Two simultaneous requests can both pass the check before either
-- writes its "completed" event, so one token could be redeemed twice.
--
-- Fix: redemption runs inside one transaction. A transaction-scoped advisory
-- lock serialises all redemptions; the second caller then sees the first
-- caller's committed "password-reset-completed" event and is rejected.
-- Token rules are unchanged: hash-only storage, 30-minute expiry, single-use,
-- newer issues supersede older tokens, session version is bumped (existing
-- sessions invalidated). Password hashing stays in the application; only the
-- resulting hash+salt are passed in. Plaintext passwords never reach the DB.
--
-- Rollback: drop function public.tejas_learn_redeem_password_reset(text, text, text);

create or replace function public.tejas_learn_redeem_password_reset(
  p_token_hash text,
  p_password_hash text,
  p_password_salt text
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_student uuid;
  v_issued_at timestamptz;
  v_expires timestamptz;
begin
  -- Serialise redemptions of THIS token: exactly one transaction can claim
  -- it, while unrelated tokens are not blocked behind a single global lock.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('tejas-learn-password-reset:' || p_token_hash, 0)
  );

  select student_id, created_at, (after_state ->> 'expiresAt')::timestamptz
    into v_student, v_issued_at, v_expires
  from public.tejas_learn_audit
  where action_name = 'password-reset-issued'
    and after_state ->> 'tokenHash' = p_token_hash
  order by created_at desc
  limit 1;

  if v_student is null then
    raise exception 'invalid or expired reset token';
  end if;
  if v_expires is null or v_expires <= pg_catalog.now() then
    raise exception 'invalid or expired reset token';
  end if;
  -- A newer issue for the same student supersedes this token.
  if exists (
    select 1 from public.tejas_learn_audit
    where action_name = 'password-reset-issued'
      and student_id = v_student
      and created_at > v_issued_at
  ) then
    raise exception 'invalid or expired reset token';
  end if;
  -- Single-use: a completed redemption for this token already exists.
  if exists (
    select 1 from public.tejas_learn_audit
    where action_name = 'password-reset-completed'
      and after_state ->> 'tokenHash' = p_token_hash
  ) then
    raise exception 'invalid or expired reset token';
  end if;

  update public.tejas_learn_students
  set password_hash = p_password_hash,
      password_salt = p_password_salt,
      session_version = session_version + 1
  where id = v_student;
  if not found then
    -- The account vanished after issue: fail closed, consume nothing.
    raise exception 'invalid or expired reset token';
  end if;

  insert into public.tejas_learn_audit (actor, action_name, reason, student_id, after_state)
  values (
    'student', 'password-reset-completed',
    'Password reset completed with a staff-issued link.', v_student,
    pg_catalog.jsonb_build_object('tokenHash', p_token_hash)
  );

  return v_student;
end;
$$;

revoke all on function public.tejas_learn_redeem_password_reset(text, text, text) from public, anon, authenticated;
grant execute on function public.tejas_learn_redeem_password_reset(text, text, text) to service_role;
