-- TEJAS individual PAN nullability — PRODUCTION APPLY
-- Owner-authorized target ONLY: zapccpipwxduzlnvjdmy
-- NEVER run on Preview nbeslngnrsagarosuaab (already applied separately).
-- Confirm browser URL project ref = zapccpipwxduzlnvjdmy before execute.
-- Makes tejas_schools.pan nullable. Non-NULL values must still match the existing format.
-- Does not update, delete, or backfill rows. Does not change RLS or other columns.

begin;

alter table public.tejas_schools
  alter column pan drop not null;

alter table public.tejas_schools
  drop constraint if exists tejas_schools_pan_check;

alter table public.tejas_schools
  add constraint tejas_schools_pan_check
  check (pan is null or pan ~ '^[A-Z]{5}[0-9]{4}[A-Z]$');

commit;
