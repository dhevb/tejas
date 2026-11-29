-- TEJAS individual PAN nullability — ROLLBACK
-- Restores NOT NULL + original format CHECK.
-- Fails if any pan IS NULL (expected after individual saves). Inspect aggregates first.
-- Does not delete registration rows.

begin;

-- Abort rollback if null PANs exist (cannot restore NOT NULL without data change).
do $$
begin
  if exists (select 1 from public.tejas_schools where pan is null) then
    raise exception 'rollback blocked: tejas_schools.pan contains null rows; Owner must decide data handling first';
  end if;
end $$;

alter table public.tejas_schools
  drop constraint if exists tejas_schools_pan_check;

alter table public.tejas_schools
  alter column pan set not null;

alter table public.tejas_schools
  add constraint tejas_schools_pan_check
  check (pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$');

commit;
