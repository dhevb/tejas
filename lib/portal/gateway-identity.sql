-- Local-only preview gateway identity. Not a migration. Do not install on Preview or Production.
--
-- The caller never supplies a proof. tejas_learn_gateway_mint inserts a short-lived ticket for
-- this database backend. tejas_learn_gateway_identity consumes that ticket. A second call is a
-- replay. An expired ticket is rejected. request.jwt.claims is never read.
--
-- PostgreSQL plpgsql has no supported constant-time MAC compare. This design does not compare a
-- caller-supplied MAC, so that limitation is not used as a bearer-credential check. The HMAC is
-- computed and checked only for a row this server inserted.
--
-- Roles: tejas_gate9_owner owns the key and is NOLOGIN. tejas_gate9_gateway is the only EXECUTE
-- grantee. public, anon, authenticated, service_role, and authenticator cannot execute these
-- functions or use schema tejas_gate9.
--
-- The identity check reads session_user, the role that authenticated the connection.
-- SET ROLE changes current_user only. SECURITY DEFINER changes current_user to the function
-- owner and leaves session_user unchanged. PostgREST connects as authenticator and then
-- SET ROLE, so anon, authenticated, and service_role are not the gateway login.
-- A trusted server must open its own connection as tejas_gate9_gateway and run mint plus the
-- following statement in one transaction. This file does not create that login or a password.
-- Hosted pgcrypto provides hmac in schema extensions. The MAC call is schema-qualified so a
-- function of the same name in schema public cannot be selected.
-- This file does not create a login, set a password, or grant the gateway role to any API role.
--
-- Rotation: replace tejas_gate9.gateway_key.secret as tejas_gate9_owner. Unconsumed tickets then
-- fail the internal HMAC and are marked consumed. New tickets use the new secret. There is no
-- overlap window. Every failure raises 'gateway identity rejected' and writes nothing outside
-- the ticket row.
--
-- Expiry: mint accepts 1 to 60 seconds and defaults to 30. Identity requires expires_at later
-- than clock_timestamp().

create schema if not exists extensions;

do $pgcrypto_schema$
begin
  if not exists (select 1 from pg_catalog.pg_extension where extname = 'pgcrypto') then
    execute 'create extension pgcrypto with schema extensions';
  elsif not exists (
    select 1
    from pg_catalog.pg_proc as proc
    join pg_catalog.pg_namespace as namespace on namespace.oid = proc.pronamespace
    where namespace.nspname = 'extensions'
      and proc.proname = 'hmac'
  ) then
    execute 'alter extension pgcrypto set schema extensions';
  end if;
end
$pgcrypto_schema$;

do $grant_hmac$
declare
  signature text;
begin
  grant usage on schema extensions to tejas_gate9_owner;
  for signature in
    select proc.oid::regprocedure::text
    from pg_catalog.pg_proc as proc
    join pg_catalog.pg_namespace as namespace on namespace.oid = proc.pronamespace
    where namespace.nspname = 'extensions'
      and proc.proname = 'hmac'
  loop
    execute format('grant execute on function %s to tejas_gate9_owner', signature);
  end loop;
end
$grant_hmac$;

grant create on schema public to tejas_gate9_owner;

drop function if exists public.tejas_learn_gateway_identity(text);

create schema if not exists tejas_gate9;
alter schema tejas_gate9 owner to tejas_gate9_owner;
revoke all on schema tejas_gate9 from public;

set role tejas_gate9_owner;

create table if not exists tejas_gate9.gateway_key (
  id integer primary key check (id = 1),
  secret text not null
);
alter table tejas_gate9.gateway_key owner to tejas_gate9_owner;
revoke all on tejas_gate9.gateway_key from public;

create table if not exists tejas_gate9.tickets (
  id uuid primary key default gen_random_uuid(),
  project_ref text not null,
  backend_pid integer not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  mac text not null
);
alter table tejas_gate9.tickets owner to tejas_gate9_owner;
revoke all on tejas_gate9.tickets from public;

create or replace function tejas_gate9.ticket_mac(p_project text, p_pid integer, p_expires timestamptz)
returns text
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  secret text;
  payload text;
begin
  select gateway_key.secret into secret
  from tejas_gate9.gateway_key as gateway_key
  where gateway_key.id = 1;
  if secret is null or pg_catalog.btrim(secret) = '' then
    raise exception 'gateway identity rejected';
  end if;
  payload := p_project || '|' || p_pid::text || '|' || pg_catalog.to_char(p_expires, 'YYYY-MM-DD"T"HH24:MI:SS.USOF');
  return pg_catalog.encode(
    extensions.hmac(pg_catalog.convert_to(payload, 'utf8'), pg_catalog.convert_to(secret, 'utf8'), 'sha256'),
    'hex'
  );
end;
$$;

alter function tejas_gate9.ticket_mac(text, integer, timestamptz) owner to tejas_gate9_owner;
reset role;

create or replace function public.tejas_learn_gateway_mint(p_ttl_seconds integer default 30)
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  exp timestamptz;
  pid integer;
  project_ref text := 'nbeslngnrsagarosuaab';
begin
  if session_user is distinct from 'tejas_gate9_gateway' then
    raise exception 'gateway identity rejected';
  end if;
  if p_ttl_seconds is null or p_ttl_seconds < 1 or p_ttl_seconds > 60 then
    raise exception 'gateway identity rejected';
  end if;
  pid := pg_catalog.pg_backend_pid();
  exp := pg_catalog.clock_timestamp() + pg_catalog.make_interval(secs => p_ttl_seconds);
  insert into tejas_gate9.tickets (project_ref, backend_pid, expires_at, mac)
  values (project_ref, pid, exp, tejas_gate9.ticket_mac(project_ref, pid, exp));
end;
$$;

create or replace function public.tejas_learn_gateway_identity()
returns void
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  ticket_id uuid;
  project_ref text;
  exp timestamptz;
  presented text;
  expected text;
  pid integer;
begin
  if session_user is distinct from 'tejas_gate9_gateway' then
    raise exception 'gateway identity rejected';
  end if;
  pid := pg_catalog.pg_backend_pid();
  select tickets.id, tickets.project_ref, tickets.expires_at, tickets.mac
    into ticket_id, project_ref, exp, presented
  from tejas_gate9.tickets as tickets
  where tickets.backend_pid = pid
    and tickets.consumed_at is null
    and tickets.expires_at > pg_catalog.clock_timestamp()
  order by tickets.expires_at
  limit 1
  for update;
  if ticket_id is null then
    raise exception 'gateway identity rejected';
  end if;
  if project_ref is distinct from 'nbeslngnrsagarosuaab' then
    update tejas_gate9.tickets set consumed_at = pg_catalog.clock_timestamp() where id = ticket_id;
    raise exception 'gateway identity rejected';
  end if;
  expected := tejas_gate9.ticket_mac(project_ref, pid, exp);
  if presented is distinct from expected then
    update tejas_gate9.tickets set consumed_at = pg_catalog.clock_timestamp() where id = ticket_id;
    raise exception 'gateway identity rejected';
  end if;
  update tejas_gate9.tickets
  set consumed_at = pg_catalog.clock_timestamp()
  where id = ticket_id
    and consumed_at is null;
  if not found then
    raise exception 'gateway identity rejected';
  end if;
end;
$$;

alter function public.tejas_learn_gateway_mint(integer) owner to tejas_gate9_owner;
alter function public.tejas_learn_gateway_identity() owner to tejas_gate9_owner;

set role tejas_gate9_owner;

revoke all on function tejas_gate9.ticket_mac(text, integer, timestamptz) from public;
revoke all on function public.tejas_learn_gateway_mint(integer) from public;
revoke all on function public.tejas_learn_gateway_identity() from public;

do $revoke_api$
begin
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.tejas_learn_gateway_mint(integer) from anon';
    execute 'revoke all on function public.tejas_learn_gateway_identity() from anon';
    execute 'revoke all on function tejas_gate9.ticket_mac(text, integer, timestamptz) from anon';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticated') then
    execute 'revoke all on function public.tejas_learn_gateway_mint(integer) from authenticated';
    execute 'revoke all on function public.tejas_learn_gateway_identity() from authenticated';
    execute 'revoke all on function tejas_gate9.ticket_mac(text, integer, timestamptz) from authenticated';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'service_role') then
    execute 'revoke all on function public.tejas_learn_gateway_mint(integer) from service_role';
    execute 'revoke all on function public.tejas_learn_gateway_identity() from service_role';
    execute 'revoke all on function tejas_gate9.ticket_mac(text, integer, timestamptz) from service_role';
  end if;
  if exists (select 1 from pg_catalog.pg_roles where rolname = 'authenticator') then
    execute 'revoke all on function public.tejas_learn_gateway_mint(integer) from authenticator';
    execute 'revoke all on function public.tejas_learn_gateway_identity() from authenticator';
    execute 'revoke all on function tejas_gate9.ticket_mac(text, integer, timestamptz) from authenticator';
  end if;
end
$revoke_api$;

do $revoke_surface$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated', 'service_role', 'authenticator']
  loop
    if exists (select 1 from pg_catalog.pg_roles where rolname = role_name) then
      execute format('revoke all on schema tejas_gate9 from %I', role_name);
      execute format('revoke all on table tejas_gate9.gateway_key from %I', role_name);
      execute format('revoke all on table tejas_gate9.tickets from %I', role_name);
    end if;
  end loop;
end
$revoke_surface$;

grant execute on function public.tejas_learn_gateway_mint(integer) to tejas_gate9_gateway;
grant execute on function public.tejas_learn_gateway_identity() to tejas_gate9_gateway;
reset role;

do $revoke_membership$
declare
  role_name text;
begin
  foreach role_name in array array['anon', 'authenticated', 'service_role', 'authenticator']
  loop
    if exists (select 1 from pg_catalog.pg_roles where rolname = role_name) then
      execute format('revoke tejas_gate9_gateway from %I', role_name);
      execute format('revoke tejas_gate9_owner from %I', role_name);
    end if;
  end loop;
end
$revoke_membership$;

revoke create on schema public from tejas_gate9_owner;
