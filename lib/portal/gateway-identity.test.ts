import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import test from "node:test";

const psql = "C:\\Users\\Admin\\AppData\\Local\\tejas-pg17\\pgsql\\bin\\psql.exe";
const secret = randomBytes(32).toString("hex");

function psqlAs(user: string, args: string[], sql?: string): { status: number; text: string } {
  const result = spawnSync(psql, ["-h", "127.0.0.1", "-p", "54329", "-U", user, "-d", "postgres", "-v", "ON_ERROR_STOP=1", ...args, ...(sql ? ["-c", sql] : [])], {
    encoding: "utf8",
  });
  return { status: result.status ?? 1, text: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

function ensureRole(name: string, extra: string) {
  const found = psqlAs("postgres", [], `select 1 from pg_roles where rolname = '${name}'`);
  if (found.text.includes("(0 rows)")) {
    const created = psqlAs("postgres", [], `create role ${name} ${extra}`);
    assert.equal(created.status, 0, created.text.slice(0, 200));
  }
}

test("gateway identity rejects expired, replayed, forged, missing, claimed, and production tickets", () => {
  try {
    const addr = psqlAs("postgres", [], "select inet_server_addr()::text;");
    assert.match(addr.text, /127\.0\.0\.1/);
    ensureRole("tejas_gate9_owner", "nologin nosuperuser nocreatedb nocreaterole noinherit");
    ensureRole("tejas_gate9_gateway", "login nosuperuser nocreatedb nocreaterole noinherit");
    const installed = psqlAs("postgres", ["-f", "lib/portal/gateway-identity.sql"]);
    assert.equal(installed.status, 0, installed.text.slice(0, 500));
    const saved = psqlAs("postgres", [], `insert into tejas_gate9.gateway_key (id, secret) values (1, '${secret}') on conflict (id) do update set secret = excluded.secret;`);
    assert.equal(saved.status, 0, saved.text.slice(0, 200));
    const plant = psqlAs("postgres", [], `
      create or replace function public.tejas_gate9_plant_ticket(p_project text, p_mac text, p_ttl integer)
      returns void language plpgsql security definer set search_path = pg_catalog as $fn$
      begin
        if session_user is distinct from 'tejas_gate9_gateway' then
          raise exception 'gateway identity rejected';
        end if;
        insert into tejas_gate9.tickets (project_ref, backend_pid, expires_at, mac)
        values (p_project, pg_catalog.pg_backend_pid(), pg_catalog.clock_timestamp() + make_interval(secs => p_ttl), p_mac);
      end
      $fn$;
      alter function public.tejas_gate9_plant_ticket(text, text, integer) owner to tejas_gate9_owner;
      revoke all on function public.tejas_gate9_plant_ticket(text, text, integer) from public;
      grant execute on function public.tejas_gate9_plant_ticket(text, text, integer) to tejas_gate9_gateway;
    `);
    assert.equal(plant.status, 0, plant.text.slice(0, 400));

    const cases = psqlAs("tejas_gate9_gateway", ["-f", "lib/portal/gateway-identity.cases.sql"]);
    assert.equal(cases.status, 0, cases.text.slice(0, 800));
    assert.match(cases.text, /"missing"\s*:\s*"rejected"/);
    assert.match(cases.text, /"caller_claims"\s*:\s*"rejected"/);
    assert.match(cases.text, /"valid"\s*:\s*"accepted"/);
    assert.match(cases.text, /"replay"\s*:\s*"rejected"/);
    assert.match(cases.text, /"expired"\s*:\s*"rejected"/);
    assert.match(cases.text, /"forged"\s*:\s*"rejected"/);
    assert.match(cases.text, /"production"\s*:\s*"rejected"/);
    assert.match(cases.text, /"key_read"\s*:\s*"denied"/);
    assert.equal(cases.text.includes(secret), false);

    const decoy = psqlAs("postgres", [], `
      create or replace function public.hmac(data bytea, key bytea, type text)
      returns bytea language sql immutable as $decoy$ select decode('00', 'hex') $decoy$;
    `);
    assert.equal(decoy.status, 0, decoy.text.slice(0, 300));
    const hmacSchema = psqlAs("postgres", [], `
      with input as (
        select 'nbeslngnrsagarosuaab'::text as project, 1 as pid, timestamptz '2026-06-01 00:00:00+00' as expires
      ), payload as (
        select pg_catalog.convert_to(project || '|' || pid::text || '|' || pg_catalog.to_char(expires, 'YYYY-MM-DD"T"HH24:MI:SS.USOF'), 'utf8') as data,
               pg_catalog.convert_to(gateway_key.secret, 'utf8') as key,
               expires, project, pid
        from input
        cross join tejas_gate9.gateway_key as gateway_key
        where gateway_key.id = 1
      )
      select case
        when tejas_gate9.ticket_mac(project, pid, expires) = pg_catalog.encode(extensions.hmac(data, key, 'sha256'), 'hex')
         and tejas_gate9.ticket_mac(project, pid, expires) is distinct from pg_catalog.encode(public.hmac(data, key, 'sha256'), 'hex')
         and pg_catalog.strpos(pg_catalog.pg_get_functiondef('tejas_gate9.ticket_mac(text,integer,timestamptz)'::regprocedure), 'extensions.hmac') > 0
         and pg_catalog.strpos(pg_catalog.pg_get_functiondef('tejas_gate9.ticket_mac(text,integer,timestamptz)'::regprocedure), 'public.hmac') = 0
        then 'extensions'
        else 'wrong-schema'
      end as hmac_schema
      from payload;
    `);
    assert.equal(hmacSchema.status, 0, hmacSchema.text.slice(0, 500));
    assert.match(hmacSchema.text, /\bextensions\b/);
    assert.equal(hmacSchema.text.includes("wrong-schema"), false);
    assert.equal(hmacSchema.text.includes(secret), false);

    const grants = psqlAs("postgres", [], `
      select case
        when not has_function_privilege('anon', 'public.tejas_learn_gateway_mint(integer)', 'execute')
         and not has_function_privilege('authenticated', 'public.tejas_learn_gateway_identity()', 'execute')
         and not has_function_privilege('service_role', 'public.tejas_learn_gateway_mint(integer)', 'execute')
         and not has_function_privilege('tejas_gate9_gateway', 'tejas_gate9.ticket_mac(text,integer,timestamptz)', 'execute')
         and not has_schema_privilege('anon', 'tejas_gate9', 'usage')
         and not has_schema_privilege('service_role', 'tejas_gate9', 'usage')
         and not has_table_privilege('anon', 'tejas_gate9.gateway_key', 'select')
         and not has_table_privilege('service_role', 'tejas_gate9.tickets', 'select')
         and has_function_privilege('tejas_gate9_gateway', 'public.tejas_learn_gateway_mint(integer)', 'execute')
         and has_function_privilege('tejas_gate9_gateway', 'public.tejas_learn_gateway_identity()', 'execute')
         and not has_schema_privilege('tejas_gate9_owner', 'public', 'create')
        then 'grants-ok'
        else 'grants-bad'
      end as grants;
    `);
    assert.equal(grants.status, 0, grants.text.slice(0, 400));
    assert.match(grants.text, /grants-ok/);

    const setRoleDenied = psqlAs("postgres", [], "set role tejas_gate9_gateway; select public.tejas_learn_gateway_identity();");
    assert.notEqual(setRoleDenied.status, 0);
    assert.match(setRoleDenied.text, /gateway identity rejected/);

    const apiDenied = psqlAs("postgres", [], "set role service_role; select public.tejas_learn_gateway_identity();");
    assert.notEqual(apiDenied.status, 0);
    assert.match(apiDenied.text, /permission denied/);

    ensureRole("authenticator", "login nosuperuser nocreatedb nocreaterole noinherit");
    const postgrest = psqlAs("postgres", [], `
      grant service_role to authenticator;
      grant execute on function public.tejas_learn_gateway_identity() to service_role;
    `);
    assert.equal(postgrest.status, 0, postgrest.text.slice(0, 300));
    const browserRole = psqlAs("authenticator", [], "set role service_role; select public.tejas_learn_gateway_identity();");
    assert.notEqual(browserRole.status, 0);
    assert.match(browserRole.text, /gateway identity rejected/);
    const revoked = psqlAs("postgres", [], "revoke all on function public.tejas_learn_gateway_identity() from service_role;");
    assert.equal(revoked.status, 0, revoked.text.slice(0, 200));

    const acls = psqlAs("postgres", [], "select proname, proacl::text from pg_proc where proname in ('tejas_learn_gateway_identity', 'tejas_learn_gateway_mint') order by 1;");
    assert.equal(acls.status, 0, acls.text.slice(0, 300));
    assert.equal(acls.text.includes("service_role"), false);
    assert.equal(acls.text.includes("anon"), false);
    assert.equal(acls.text.includes("authenticator"), false);
    assert.match(acls.text, /tejas_gate9_gateway=X/);
    console.log(cases.text.match(/\{[^{}]*"missing"[^{}]*\}/)?.[0] ?? "no-json");
  } finally {
    psqlAs("postgres", [], `
      delete from tejas_gate9.gateway_key;
      delete from tejas_gate9.tickets;
      drop function if exists public.tejas_gate9_plant_ticket(text, text, integer);
      drop function if exists public.hmac(bytea, bytea, text);
      drop role if exists authenticator;
    `);
  }
});
