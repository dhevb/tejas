-- HELD MIGRATION DRAFT — Phase 56 stream-correction blocker remediation.
-- DO NOT APPLY without separate Owner approval, backup, reviewed release and
-- a Production migration window. This draft is intentionally unapplied.
--
-- Existing-row interpretation:
--   * amount_inr remains the exact ₹49 entitlement fee enforced by
--     tejas_learn_entitlements_fee_49.
--   * existing rows keep payment_capacity_inr NULL. The RPC then uses their
--     constrained amount_inr as capacity (normally exactly ₹49); an anomalous
--     sub-₹49 row therefore remains insufficient instead of being inflated.
--     No historic ₹98 transfer is inferred from notes, UTR shape or evidence.
--   * a genuine ₹98 source is one move, not two. The extra ₹49 is a closed
--     accounting remainder and cannot authorize another book.
--   * ₹98 is accepted only when verifier, timestamp and reason are already
--     stored on the entitlement. This draft does not infer that evidence.
--
-- Install order:
--   * this draft still grants the boolean RPC to service_role, so retain would
--     remain reachable by that role until draft 002 revokes it;
--   * do not install this draft alone;
--   * install draft 002 in the same release, immediately afterwards.
--
-- Transaction/rollback:
--   * PostgreSQL rolls back every schema, function and ACL change below if any
--     statement fails before COMMIT, so there is no intermediate PUBLIC EXECUTE
--     window.
--   * after a successful release, rollback must restore the previously reviewed
--     function bodies in one transaction. Do not remove the legacy paid guard.
--     The additive provenance columns should be retained to avoid deleting
--     accounting history; the new stream RPC may be disabled with:
--       begin;
--       revoke all on function public.tejas_learn_correct_stream(
--         uuid, uuid, text, integer, text, boolean, text, text
--       ) from public, anon, authenticated, service_role;
--       commit;

begin;

alter table public.tejas_learn_entitlements
  add column if not exists payment_capacity_inr integer;
alter table public.tejas_learn_entitlements
  add column if not exists payment_capacity_verified_by text;
alter table public.tejas_learn_entitlements
  add column if not exists payment_capacity_verified_at timestamptz;
alter table public.tejas_learn_entitlements
  add column if not exists payment_capacity_reason text;
alter table public.tejas_learn_entitlements
  add column if not exists correction_source_entitlement_id uuid;
alter table public.tejas_learn_entitlements
  add column if not exists correction_capacity_unit integer;
alter table public.tejas_learn_entitlements
  add column if not exists correction_mode text;

do $capacity_constraints$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'tejas_learn_entitlements_payment_capacity'
      and conrelid = 'public.tejas_learn_entitlements'::pg_catalog.regclass
  ) then
    alter table public.tejas_learn_entitlements
      add constraint tejas_learn_entitlements_payment_capacity
      check (
        payment_capacity_inr is null
        or payment_capacity_inr = 49
        or (
          payment_capacity_inr = 98
          and payment_capacity_verified_by is not null
          and pg_catalog.char_length(pg_catalog.btrim(payment_capacity_verified_by)) between 1 and 120
          and payment_capacity_verified_at is not null
          and payment_capacity_reason is not null
          and pg_catalog.char_length(pg_catalog.btrim(payment_capacity_reason)) between 10 and 500
        )
      );
  end if;

  alter table public.tejas_learn_entitlements
    drop constraint if exists tejas_learn_entitlements_correction_provenance;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'tejas_learn_entitlements_correction_provenance'
      and conrelid = 'public.tejas_learn_entitlements'::pg_catalog.regclass
  ) then
    alter table public.tejas_learn_entitlements
      add constraint tejas_learn_entitlements_correction_provenance
      check (
        (
          correction_source_entitlement_id is null
          and correction_capacity_unit is null
          and correction_mode is null
        )
        or (
          correction_source_entitlement_id is not null
          and correction_capacity_unit = 1
          and correction_mode = 'move'
        )
      );
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'tejas_learn_entitlements_correction_source_fk'
      and conrelid = 'public.tejas_learn_entitlements'::pg_catalog.regclass
  ) then
    alter table public.tejas_learn_entitlements
      add constraint tejas_learn_entitlements_correction_source_fk
      foreign key (correction_source_entitlement_id)
      references public.tejas_learn_entitlements(id);
  end if;
end
$capacity_constraints$;

create index if not exists tejas_learn_entitlements_correction_source_idx
  on public.tejas_learn_entitlements (correction_source_entitlement_id)
  where correction_source_entitlement_id is not null;

-- Replace the legacy RPC in the same held transaction. The application guard
-- remains useful UX, but this database guard is authoritative for direct RPCs.
create or replace function public.tejas_learn_correct_registration(
  p_student uuid,
  p_stream text,
  p_class integer,
  p_book text,
  p_amount integer,
  p_included integer,
  p_actor text,
  p_reason text
) returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  old_stream text;
  old_class integer;
  clean_reason text;
  authoritative_included integer;
begin
  clean_reason := pg_catalog.left(
    pg_catalog.btrim(pg_catalog.regexp_replace(coalesce(p_reason, ''), '[[:cntrl:]]', '', 'g')),
    500
  );
  if pg_catalog.char_length(clean_reason) < 10 then
    raise exception 'record a correction reason of at least 10 characters';
  end if;
  if p_actor is null
     or pg_catalog.char_length(pg_catalog.btrim(p_actor)) < 1
     or pg_catalog.char_length(pg_catalog.btrim(p_actor)) > 120 then
    raise exception 'an actor is required';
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

  -- Safe-unpaid only. Reported, verified, rejected or unknown active states
  -- are payment evidence and fail closed before any student/access mutation.
  perform 1
  from public.tejas_learn_entitlements
  where student_id = p_student
  for update;
  if exists (
    select 1
    from public.tejas_learn_entitlements
    where student_id = p_student
      and status <> 'superseded'
      and status <> 'unpaid'
  ) then
    raise exception 'legacy correction is unavailable unless every active entitlement is safely unpaid';
  end if;

  if p_book is not null then
    if not exists (
      select 1
      from public.tejas_learn_books as books
      join public.tejas_learn_book_classes as classes
        on classes.book_id = books.id
       and classes.class_level = p_class
      where books.id = p_book
        and books.stream_id = p_stream
        and books.fee_inr = 49
        and books.mock_test_fee_inr = 0
    ) then
      raise exception 'book does not match the stream and class';
    end if;
    select pg_catalog.count(*)::integer
      into authoritative_included
    from public.tejas_learn_tests
    where book_id = p_book;
  end if;

  update public.tejas_learn_students
  set stream_id = p_stream,
      class_level = p_class
  where id = p_student;

  update public.tejas_learn_entitlements
  set status = 'superseded',
      note = 'Superseded because staff corrected an unpaid registration.'
  where student_id = p_student
    and status = 'unpaid';

  if p_book is not null then
    insert into public.tejas_learn_entitlements (
      student_id, book_id, amount_inr, included_mock_tests,
      mock_test_amount_inr, status, payment_capacity_inr, note
    ) values (
      p_student, p_book, 49, authoritative_included,
      0, 'unpaid', 49,
      'Created after a staff correction. No paid access was transferred.'
    );
  end if;

  insert into public.tejas_learn_audit (
    actor, action_name, reason, student_id, before_state, after_state
  ) values (
    pg_catalog.btrim(p_actor),
    'correct-registration',
    clean_reason,
    p_student,
    pg_catalog.jsonb_build_object('streamId', old_stream, 'classLevel', old_class),
    pg_catalog.jsonb_build_object('streamId', p_stream, 'classLevel', p_class)
  );
end;
$$;

create or replace function public.tejas_learn_correct_stream(
  p_student uuid,
  p_source_entitlement uuid,
  p_stream text,
  p_class integer,
  p_target_book text,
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
  source_entitlement_amount integer;
  source_payment_capacity_inr integer;
  source_capacity_verified_by text;
  source_capacity_verified_at timestamptz;
  source_capacity_reason text;
  source_reference text;
  source_note text;
  source_correction_source uuid;
  target_included integer;
  grant_id uuid := pg_catalog.gen_random_uuid();
  grant_reference text;
  clean_reason text;
  clean_actor text;
  correction_mode text;
  capacity_units integer;
  consumed_units_before integer;
  consumed_units_after integer;
  remaining_capacity_inr integer;
  closed_remainder_inr integer;
  source_reference_masked text;
begin
  clean_reason := pg_catalog.left(
    pg_catalog.btrim(pg_catalog.regexp_replace(coalesce(p_reason, ''), '[[:cntrl:]]', '', 'g')),
    500
  );
  if pg_catalog.char_length(clean_reason) < 10 then
    raise exception 'record a correction reason of at least 10 characters';
  end if;
  clean_actor := pg_catalog.btrim(coalesce(p_actor, ''));
  if pg_catalog.char_length(clean_actor) < 1 or pg_catalog.char_length(clean_actor) > 120 then
    raise exception 'an actor is required';
  end if;
  if p_source_entitlement is null then
    raise exception 'the selected source payment does not belong to this student';
  end if;
  if p_keep_original is null then
    raise exception 'keep-original choice is required';
  end if;
  if p_keep_original then
    raise exception 'retain mode is disabled. stream corrections must move the verified payment';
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
  select pg_catalog.count(*)::integer
    into target_included
  from public.tejas_learn_tests
  where book_id = p_target_book;

  -- Locks serialize duplicate and concurrent requests for this student/source.
  perform 1
  from public.tejas_learn_entitlements
  where student_id = p_student
  for update;

  select
    student_id,
    book_id,
    status,
    amount_inr,
    payment_capacity_inr,
    payment_capacity_verified_by,
    payment_capacity_verified_at,
    payment_capacity_reason,
    transaction_reference,
    note,
    correction_source_entitlement_id
  into
    source_student,
    source_book,
    source_status,
    source_entitlement_amount,
    source_payment_capacity_inr,
    source_capacity_verified_by,
    source_capacity_verified_at,
    source_capacity_reason,
    source_reference,
    source_note,
    source_correction_source
  from public.tejas_learn_entitlements
  where id = p_source_entitlement
  for update;
  if not found or source_student <> p_student then
    raise exception 'the selected source payment does not belong to this student';
  end if;
  if source_status <> 'verified' then
    raise exception 'the selected source payment is not verified';
  end if;
  if source_reference like 'CORR-%' or source_correction_source is not null then
    raise exception 'a correction grant cannot be reused as the source for another correction';
  end if;
  if source_reference is null then
    raise exception 'the selected source has no verified payment reference';
  end if;
  source_payment_capacity_inr := coalesce(
    source_payment_capacity_inr,
    source_entitlement_amount
  );
  if source_payment_capacity_inr is null or source_payment_capacity_inr < 49 then
    raise exception 'the selected payment has less than 49 INR verified capacity';
  end if;
  if source_payment_capacity_inr not in (49, 98) then
    raise exception 'the selected payment capacity is ambiguous';
  end if;
  if source_payment_capacity_inr = 98
     and not (
       source_capacity_verified_by is not null
       and pg_catalog.char_length(pg_catalog.btrim(source_capacity_verified_by)) between 1 and 120
       and source_capacity_verified_at is not null
       and source_capacity_reason is not null
       and pg_catalog.char_length(pg_catalog.btrim(source_capacity_reason)) between 10 and 500
     ) then
    raise exception 'the selected payment capacity is ambiguous';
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

  capacity_units := 1;
  select 1 + pg_catalog.count(*)::integer
    into consumed_units_before
  from public.tejas_learn_entitlements
  where correction_source_entitlement_id = p_source_entitlement
    and status = 'verified';

  if consumed_units_before <> 1 then
    raise exception 'the selected payment has already been allocated by a correction and cannot be moved again';
  end if;
  consumed_units_after := 1;
  correction_mode := 'move';
  remaining_capacity_inr := 0;
  closed_remainder_inr := case when source_payment_capacity_inr = 98 then 49 else 0 end;
  grant_reference := 'CORR-' || pg_catalog.replace(grant_id::text, '-', '');
  source_reference_masked := '••••' || pg_catalog.right(source_reference, 4);

  update public.tejas_learn_entitlements
  set status = 'superseded',
      note = case
        when source_note is null or source_note = ''
          then 'Re-allocated by Owner stream correction to ' || p_target_book || '; payment history preserved.'
        else source_note || ' Re-allocated by Owner stream correction to ' || p_target_book || '; payment history preserved.'
      end
  where id = p_source_entitlement;

  insert into public.tejas_learn_entitlements (
    id, student_id, book_id, amount_inr, included_mock_tests,
    mock_test_amount_inr, status, transaction_reference, reported_at,
    verified_at, verified_by, note, payment_capacity_inr,
    correction_source_entitlement_id, correction_capacity_unit, correction_mode
  ) values (
    grant_id, p_student, p_target_book, 49, target_included,
    0, 'verified', grant_reference, null,
    pg_catalog.now(), clean_actor,
    'Owner stream correction allocation. Not a new payment.',
    49, p_source_entitlement, consumed_units_after, correction_mode
  );

  update public.tejas_learn_students
  set stream_id = p_stream,
      class_level = p_class
  where id = p_student;

  insert into public.tejas_learn_audit (
    actor, action_name, reason, student_id, before_state, after_state
  ) values (
    clean_actor,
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
      'correctionMode', correction_mode,
      'allocatedAmountInr', 49,
      'paymentCapacityInr', source_payment_capacity_inr,
      'capacityUnits', capacity_units,
      'consumedUnitsAfter', consumed_units_after,
      'remainingCapacityInr', remaining_capacity_inr,
      'closedRemainderInr', closed_remainder_inr
    )
  );

  return pg_catalog.jsonb_build_object(
    'grantedBookId', p_target_book,
    'grantedEntitlementId', grant_id,
    'sourceBookId', source_book,
    'sourceEntitlementId', p_source_entitlement,
    'remainingCapacityInr', remaining_capacity_inr,
    'closedRemainderInr', closed_remainder_inr
  );
end;
$$;

revoke all on function public.tejas_learn_correct_registration(
  uuid, text, integer, text, integer, integer, text, text
) from public, anon, authenticated;
grant execute on function public.tejas_learn_correct_registration(
  uuid, text, integer, text, integer, integer, text, text
) to service_role;

revoke all on function public.tejas_learn_correct_stream(
  uuid, uuid, text, integer, text, boolean, text, text
) from public, anon, authenticated;
grant execute on function public.tejas_learn_correct_stream(
  uuid, uuid, text, integer, text, boolean, text, text
) to service_role;

commit;
