-- ============================================================================
-- HELD DRAFT — DO NOT APPLY. Phase 5 (Bracket System), 3 Dec 2026.
--
-- Proposed schema for a future bracket feature. It is intentionally parked in
-- supabase/held-migrations/: no migration tooling runs this directory, and the
-- Owner has NOT approved bracket rules (qualification, format, seeding,
-- tie-breaks) or this schema. Apply only after separate Owner authorization,
-- together with the wiring in lib/bracket/core.ts.
--
-- Security posture mirrors the existing portal migrations exactly:
-- RLS enabled, no public policies, all access revoked from public/anon/
-- authenticated, service_role only (server-side, Owner-gated routes).
--
-- Rollback: drop the four tables (they hold no other system's data):
--   drop table if exists public.tejas_bracket_events;
--   drop table if exists public.tejas_bracket_matches;
--   drop table if exists public.tejas_bracket_entrants;
--   drop table if exists public.tejas_brackets;
-- ============================================================================

create table if not exists public.tejas_brackets (
  id text primary key,
  title text not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'closed')),
  created_at timestamptz not null default now(),
  created_by text not null
);

create table if not exists public.tejas_bracket_entrants (
  bracket_id text not null references public.tejas_brackets (id),
  entrant_id text not null,
  -- Provenance of qualification is an Owner decision; stored as free text for now.
  qualification_note text,
  primary key (bracket_id, entrant_id)
);

create table if not exists public.tejas_bracket_matches (
  id text primary key,
  bracket_id text not null references public.tejas_brackets (id),
  label text not null,
  slot_a_entrant text,
  slot_b_entrant text,
  winner_entrant text,
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'verified')),
  -- Idempotency: one accepted completion per match, keyed by the client request.
  completion_key text unique,
  check (slot_a_entrant is null or slot_b_entrant is null or slot_a_entrant <> slot_b_entrant),
  check (winner_entrant is null or winner_entrant = slot_a_entrant or winner_entrant = slot_b_entrant),
  check (status = 'scheduled' or winner_entrant is not null)
);

create table if not exists public.tejas_bracket_events (
  id bigint generated always as identity primary key,
  bracket_id text not null references public.tejas_brackets (id),
  match_id text not null,
  actor_id text not null,
  actor_role text not null check (actor_role in ('owner', 'staff', 'student')),
  action text not null check (action in ('complete', 'verify', 'advance')),
  detail text not null,
  created_at timestamptz not null default now()
);

alter table public.tejas_brackets enable row level security;
alter table public.tejas_bracket_entrants enable row level security;
alter table public.tejas_bracket_matches enable row level security;
alter table public.tejas_bracket_events enable row level security;

revoke all on table public.tejas_brackets from public, anon, authenticated;
revoke all on table public.tejas_bracket_entrants from public, anon, authenticated;
revoke all on table public.tejas_bracket_matches from public, anon, authenticated;
revoke all on table public.tejas_bracket_events from public, anon, authenticated;

grant select, insert, update, delete on table public.tejas_brackets to service_role;
grant select, insert, update, delete on table public.tejas_bracket_entrants to service_role;
grant select, insert, update, delete on table public.tejas_bracket_matches to service_role;
grant select, insert on table public.tejas_bracket_events to service_role;
