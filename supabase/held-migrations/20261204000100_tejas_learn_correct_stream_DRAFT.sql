-- HELD MIGRATION DRAFT — Phase 53 stream-correction safety. DO NOT APPLY
-- without separate Owner approval and a reviewed release. This file only
-- creates the atomic RPC used by the application; it changes no student row
-- until the service-role-only function is explicitly called.
--
-- Rollback:
-- drop function public.tejas_learn_correct_stream(uuid, uuid, text, integer, text, integer, boolean, text, text);

create or replace function public.tejas_learn_correct_stream(
  p_student uuid,
  p_source_entitlement uuid,
  p_stream text,
  p_class integer,
  p_target_book text,
  p_included integer,
  p_keep_original boolean,
  p_actor text,
  p_reason text
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  old_stream text;
  old_class integer;
  source_student uuid;
  source_book text;
  source_status text;
  source_amount integer;
  source_reference text;
  source_note text;
  grant_id uuid := pg_catalog.gen_random_uuid();
  grant_reference text;
  clean_reason text;
  capacity_units integer;
  consumed_units_before integer;
  consumed_units_after integer;
  source_reference_masked text;
begin
  clean_reason := pg_catalog.left(
    pg_catalog.btrim(pg_catalog.regexp_replace(coalesce(p_reason, ''), '[[:cntrl:]]', '', 'g')),
    500
  );
  if pg_catalog.char_length(clean_reason) < 10 then
    raise exception 'record a correction reason of at least 10 characters';
  end if;
  if p_actor is null or pg_catalog.btrim(p_actor) = '' then
    raise exception 'an actor is required';
  end if;
  if p_source_entitlement is null then
    raise exception 'the selected source payment does not belong to this student';
  end if;
  if p_keep_original is null then
    raise exception 'keep-original choice is required';
  end if;

  select stream_id, class_level
    into old_stream, old_class
  from public.tejas_learn_students
  where id = p_student
  for update;
  if not found then
    raise exception 'student not found';
  end if;
  if p_stream = old_stream and p_class = old_class then
    raise exception 'the account is already on that stream and class';
  end if;
  if p_stream not in ('english', 'mathematics', 'technology')
     or p_class is null
     or p_class < 3
     or p_class > 10
     or (p_stream = 'technology' and p_class < 6) then
    raise exception 'that class is not offered for the selected stream';
  end if;
  if p_target_book is null or not exists (
    select 1
    from public.tejas_learn_books as books
    join public.tejas_learn_book_classes as classes
      on classes.book_id = books.id
     and classes.class_level = p_class
    where books.id = p_target_book
      and books.stream_id = p_stream
      and books.fee_inr = 49
      and books.mock_test_fee_inr = 0
  ) then
    raise exception 'the target book is not valid for the selected stream and class';
  end if;

  -- Serialise every correction for this student/source before capacity and
  -- duplicate checks. Subsequent statements see any transaction that waited.
  perform 1
  from public.tejas_learn_entitlements
  where student_id = p_student
  for update;

  select student_id, book_id, status, amount_inr, transaction_reference, note
    into source_student, source_book, source_status, source_amount, source_reference, source_note
  from public.tejas_learn_entitlements
  where id = p_source_entitlement
  for update;
  if not found or source_student <> p_student then
    raise exception 'the selected source payment does not belong to this student';
  end if;
  if source_status <> 'verified' then
    raise exception 'the selected source payment is not verified';
  end if;
  if source_reference like 'CORR-%' then
    raise exception 'a correction grant cannot be reused as the source for another correction';
  end if;
  if source_reference is null then
    raise exception 'the selected source has no verified payment reference';
  end if;
  if exists (
    select 1
    from public.tejas_learn_entitlements
    where student_id = p_student
      and book_id = p_target_book
      and status <> 'superseded'
  ) then
    raise exception 'the student already has an active entitlement for the target book';
  end if;

  capacity_units := greatest(1, pg_catalog.floor(source_amount::numeric / 49)::integer);
  select
    1 + pg_catalog.count(*)::integer
    into consumed_units_before
  from public.tejas_learn_entitlements
  where student_id = p_student
    and status = 'verified'
    and transaction_reference like 'CORR-%'
    and pg_catalog.strpos(
      coalesce(note, ''),
      'sourceEntitlementId=' || p_source_entitlement::text
    ) > 0;

  if consumed_units_before > capacity_units then
    raise exception 'the selected payment''s correction capacity is already over-allocated';
  end if;
  consumed_units_after := consumed_units_before + case when p_keep_original then 1 else 0 end;
  if consumed_units_after > capacity_units then
    raise exception 'keeping the original book needs another payment unit; choose move mode instead';
  end if;

  grant_reference := 'CORR-' || pg_catalog.replace(grant_id::text, '-', '');
  source_reference_masked := pg_catalog.left(source_reference, 4) || '••••';

  if not p_keep_original then
    update public.tejas_learn_entitlements
    set status = 'superseded',
        note = case
          when source_note is null or source_note = ''
            then 'Re-allocated by Owner stream correction to ' || p_target_book || '; payment history preserved.'
          else source_note || ' Re-allocated by Owner stream correction to ' || p_target_book || '; payment history preserved.'
        end
    where id = p_source_entitlement;
  end if;

  insert into public.tejas_learn_entitlements (
    id, student_id, book_id, amount_inr, included_mock_tests,
    mock_test_amount_inr, status, transaction_reference, reported_at,
    verified_at, verified_by, note
  ) values (
    grant_id, p_student, p_target_book, 49, p_included,
    0, 'verified', grant_reference, null,
    pg_catalog.now(), p_actor,
    'Owner stream correction: sourceEntitlementId=' || p_source_entitlement::text ||
      '; covered by the verified payment on ' || source_book || '. Not a new payment.'
  );

  update public.tejas_learn_students
  set stream_id = p_stream,
      class_level = p_class
  where id = p_student;

  insert into public.tejas_learn_audit (
    actor, action_name, reason, student_id, before_state, after_state
  ) values (
    p_actor,
    'correct-stream',
    clean_reason,
    p_student,
    pg_catalog.jsonb_build_object('streamId', old_stream, 'classLevel', old_class),
    pg_catalog.jsonb_build_object(
      'streamId', p_stream,
      'classLevel', p_class,
      'grantedBookId', p_target_book,
      'grantedEntitlementId', grant_id,
      'sourceEntitlementId', p_source_entitlement,
      'sourceBookId', source_book,
      'sourceReferenceMasked', source_reference_masked,
      'keepOriginal', p_keep_original,
      'capacityUnits', capacity_units,
      'consumedUnitsAfter', consumed_units_after
    )
  );

  return pg_catalog.jsonb_build_object(
    'grantedBookId', p_target_book,
    'grantedEntitlementId', grant_id,
    'sourceBookId', source_book,
    'sourceEntitlementId', p_source_entitlement
  );
end;
$$;

revoke all on function public.tejas_learn_correct_stream(uuid, uuid, text, integer, text, integer, boolean, text, text)
  from public, anon, authenticated;
grant execute on function public.tejas_learn_correct_stream(uuid, uuid, text, integer, text, integer, boolean, text, text)
  to service_role;
