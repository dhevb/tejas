-- =============================================================================
-- STOP — OWNER APPROVAL REQUIRED. DO NOT APPLY. DRAFT / DESIGN ONLY.
-- =============================================================================
-- TEJAS P8 results readiness: additive tables for TEJAS roll numbers, results,
-- and public verification codes.
--
--  * NOT applied to Preview. NOT applied to Production. No Production SQL is authorised.
--  * Kept in supabase/held-migrations/ on purpose, NOT in supabase/migrations/.
--  * Ends with ROLLBACK so an accidental run changes nothing. To apply, the owner must
--    (1) resolve the D7 decisions in docs/TEJAS-P8-RESULTS-READINESS-DESIGN.md,
--    (2) approve in writing, (3) take a verified backup, (4) rehearse on Preview first,
--    (5) only then replace the final ROLLBACK with COMMIT in a reviewed copy.
--  * Additive only: new tables, no ALTER of tejas_students / tejas_registrations / payments,
--    and no destructive statements of any kind. Registration freeze is respected.
--
-- Open D7 items that change this schema (BLOCKED, not decided here):
--   * Tie rule (affects tejas_results.award_rank_basis and whether ties share a medal)
--   * Lookup method (roll number only? roll number + something else?)
--   * Marks vs awards on the public side (marks_internal below is NEVER public)
--   * Signatories (not stored here; certificate template placeholders only)
--   * OMR file format (decides how tejas_results rows would be loaded; no loader exists)
--   * Real verification code format (public_code check below is a placeholder pattern)
--
-- Note: tejas_students.roll_number already exists and is the SCHOOL-supplied roll number.
-- tejas_roll_number below is a separate TEJAS-issued identifier and must not replace it.
-- =============================================================================

begin;

-- 1. TEJAS-issued roll numbers (one per student, issued by TEJAS, not by the school).
create table if not exists public.tejas_roll_numbers (
  student_id uuid primary key references public.tejas_students(id),
  tejas_roll_number text not null unique
    check (tejas_roll_number ~ '^[A-Z0-9-]{6,20}$'),  -- placeholder format, owner to confirm
  issued_at timestamptz not null default now()
);

-- 2. Results. One row per student per stream.
create table if not exists public.tejas_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.tejas_students(id),
  stream_name text not null
    check (stream_name in ('TEJAS English', 'TEJAS Mathematics', 'TEJAS Future Tech')),
  -- Internal only. Never exposed publicly (see RLS below). Remove entirely if owner chooses awards-only (D7).
  marks_internal numeric(6, 2) check (marks_internal is null or marks_internal >= 0),
  award_kind text not null default 'participation'
    check (award_kind in ('participation', 'merit', 'medal')),
  medal_tier text check (medal_tier is null or medal_tier in ('gold', 'silver', 'bronze')),
  award_rank_basis text,                -- reserved for the tie rule decision (D7); unused until decided
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (student_id, stream_name),
  check ((award_kind = 'medal') = (medal_tier is not null)),
  check (published = false or published_at is not null)
);

-- 3. Public verification codes. Separate from results so a code can be revoked without touching marks.
create table if not exists public.tejas_result_verifications (
  public_code text primary key
    check (public_code ~ '^[A-Z0-9-]{8,24}$'),  -- placeholder pattern; real format is a D7 decision
  result_id uuid not null unique references public.tejas_results(id),
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

-- Row level security: enabled with NO policies => anon/authenticated roles can read nothing.
-- Public verification, if approved, must go through a server route using a narrow
-- security-definer function that returns ONLY name/class/stream/school/award for a published,
-- non-revoked code. That function is intentionally NOT drafted until D7 is decided.
alter table public.tejas_roll_numbers enable row level security;
alter table public.tejas_results enable row level security;
alter table public.tejas_result_verifications enable row level security;

revoke all on public.tejas_roll_numbers from anon, authenticated;
revoke all on public.tejas_results from anon, authenticated;
revoke all on public.tejas_result_verifications from anon, authenticated;

-- STOP: leave as ROLLBACK until the owner approves. Do not change to COMMIT in this file.
rollback;
