-- HELD MIGRATION DRAFT — Phase 65 move-only stream-correction enforcement.
-- DO NOT APPLY without separate Owner approval, backup, reviewed release and
-- a Production migration window. This draft is intentionally unapplied.
--
-- Dependency and install order:
--   Apply 20261204000100 immediately before this draft, in the same release.
--   Draft 001 still grants the boolean RPC to service_role, so it is not safe
--   to install alone. This draft revokes that grant and is the only application
--   entry point. The transaction fails closed if the boolean function is absent.
--
-- Security:
--   * revoke every application role from the legacy boolean RPC, including
--     service_role, so no client can request keepOriginal=true;
--   * expose only a new service-role wrapper with no retain parameter;
--   * force the reviewed underlying RPC's keep-original argument to false;
--   * preserve the underlying payment, locking, provenance and audit guards.

begin;

revoke all on function public.tejas_learn_correct_stream(
  uuid, uuid, text, integer, text, boolean, text, text
) from public, anon, authenticated, service_role;

create or replace function public.tejas_learn_correct_stream_move_only(
  p_student uuid,
  p_source_entitlement uuid,
  p_stream text,
  p_class integer,
  p_target_book text,
  p_actor text,
  p_reason text
) returns jsonb
language sql
security definer
set search_path = pg_catalog
as $$
  select public.tejas_learn_correct_stream(
    p_student,
    p_source_entitlement,
    p_stream,
    p_class,
    p_target_book,
    false,
    p_actor,
    p_reason
  );
$$;

revoke all on function public.tejas_learn_correct_stream_move_only(
  uuid, uuid, text, integer, text, text, text
) from public, anon, authenticated;
grant execute on function public.tejas_learn_correct_stream_move_only(
  uuid, uuid, text, integer, text, text, text
) to service_role;

commit;
