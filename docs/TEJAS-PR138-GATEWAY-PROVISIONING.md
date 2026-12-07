# PR #138 — Gateway provisioning package

Status: prepared locally. Not executed. The password for `tejas_gate9_gateway` has no verified secret-safe provisioning interface, so Gate 10 stays **BLOCKED** until Supabase Support confirms that operation in writing. Gate 12 is **NOT APPLICABLE TO THE RELEASE PATH — NOT PASS**; its identity proof is `session_user = tejas_gate9_gateway` through this gate. Gate 15 is **BLOCKED** and is not passed. The Preview backup proposal is the local revision of `docs/TEJAS-PR138-PREVIEW-BACKUP-DESIGN.md`. It is not in commit `597406efe977e7f7698008902f5013a6183b8ca0`, and its database path does not use `tejas_gate9_gateway`. PR #138 stays open under merge hold.

Target, when a later authorization exists: Preview project `tejas-preview-pr65`, ref `nbeslngnrsagarosuaab` only. Production project `zapccpipwxduzlnvjdmy` is out of scope. The CLI label “production” on the Preview project is that project’s primary database, not the Production project.

This package does not contain a password, a connection string, a key, or a ticket. It does not set `TEJAS_GATEWAY_DATABASE_URL`.

## Security boundary

`tejas_learn_gateway_mint`, `tejas_learn_gateway_identity`, and `tejas_learn_gateway_cleanup` accept a session only when `session_user` is `tejas_gate9_gateway`.

`SET ROLE` changes `current_user` only. `SECURITY DEFINER` changes `current_user` to the function owner and leaves `session_user` unchanged. PostgREST connects as `authenticator` and then uses `SET ROLE`, so `anon`, `authenticated`, and `service_role` are not the gateway login. A caller-supplied HMAC or JWT claim is not accepted.

The trusted server must open its own connection as `tejas_gate9_gateway` and run mint and cleanup in one transaction. The ticket stores `pg_backend_pid()` and is consumed once.

## Current Preview state, already installed and dormant

These facts come from the earlier Preview installation. This package does not re-query Preview.

- `tejas_gate9_owner` and `tejas_gate9_gateway` exist and are `NOLOGIN`.
- The installed `ticket_mac` calls `hmac` without the `extensions` schema qualification. Preview’s `hmac` is in schema `extensions`.
- No key row and no ticket row were inserted.
- `postgres` is not a superuser. It holds admin membership on both roles. For the gateway role, inherit is false and set-role is false.
- The application module does not open a connection.

## Candidate files

Apply these only under a later authorization, in one transaction, on `nbeslngnrsagarosuaab`:

- `lib/portal/gateway-identity.sql`
- `lib/portal/gateway-cleanup.sql`

They do not create a role, do not change `LOGIN`, and do not set a password. `lib/portal/gateway-server.ts` stays disabled.

## Ownership and grant matrix

| Object | Owner | `tejas_gate9_gateway` | `public`, `anon`, `authenticated`, `service_role`, `authenticator` |
|---|---|---|---|
| `tejas_gate9` schema | `tejas_gate9_owner` | no usage | no usage |
| `tejas_gate9.gateway_key` | `tejas_gate9_owner` | no table privilege | no table privilege |
| `tejas_gate9.tickets` | `tejas_gate9_owner` | no table privilege | no table privilege |
| `tejas_gate9.ticket_mac(text, integer, timestamptz)` | `tejas_gate9_owner` | no execute | no execute |
| `tejas_learn_gateway_mint(integer)` | `tejas_gate9_owner` | execute | no execute |
| `tejas_learn_gateway_identity()` | `tejas_gate9_owner` | execute | no execute |
| `tejas_learn_gateway_cleanup(uuid, uuid, text)` | installing `session_user` (`postgres` on Preview) | execute | no execute |
| `extensions.hmac` | extension owner | no added grant | existing extension grants are left unchanged; execute is added for `tejas_gate9_owner` only |

Role membership: the candidate SQL revokes `tejas_gate9_gateway` and `tejas_gate9_owner` from `anon`, `authenticated`, `service_role`, and `authenticator`. It does not grant either role to those roles. It does not remove the `postgres` creator admin membership. That membership must keep set-role false for `tejas_gate9_gateway`.

`tejas_gate9_owner` remains `NOLOGIN`. `CREATE` on schema `public` is granted only for the duration of `gateway-identity.sql` and is revoked before that file ends.

Cleanup runs as the table owner so it can see student rows after the identity check. The gateway role is not granted those tables.

## Provisioning sequence

Do not run this sequence in the current authorization.

| Step | Action | Actor | Interface | State |
|---|---|---|---|---|
| 1 | Confirm the dashboard project name is `tejas-preview-pr65` and the ref is `nbeslngnrsagarosuaab`. Stop if the ref is `zapccpipwxduzlnvjdmy`. | Owner | Supabase Dashboard, visual check | Required before any later SQL |
| 2 | Run the read-only checklist below. Record only booleans, role names, and counts. | Owner | SQL Editor on that project | Prepared, not run |
| 3 | In one SQL Editor transaction, run `gateway-identity.sql` and then `gateway-cleanup.sql`. Do not insert a key or a ticket. | Owner | SQL Editor | Prepared, not authorized |
| 4 | Run the checklist again. Continue only if every expected value below matches. | Owner | SQL Editor | Prepared, not run |
| 5 | `alter role tejas_gate9_gateway login;` with no password clause. | Owner | SQL Editor | Stays unauthorized while step 6 is unresolved. |
| 6 | Set a password for that login. | Owner | No verified secret-safe interface. See credential research. | Blocked. The blocker is unresolved. |
| 7 | Store the connection string as `TEJAS_GATEWAY_DATABASE_URL` for one Vercel Preview target. | Owner | Vercel dashboard, type Secret. | Do not set it. A password and a reviewed opener are both missing. |
| 8 | Add a reviewed connection opener that uses only that variable. | Separate code change | Application code | Not in this package |

## Credential research

Checked on 2026-12-06. No password was created, retrieved, or submitted. The live Database > Roles page was not opened, and no control on it was clicked. The Studio behavior below is from the current default-branch source, not from operating `nbeslngnrsagarosuaab`.

A later read of the public docs on the same date did not add a custom-role password operation. `PATCH /v1/projects/{ref}/database/password` still updates only the project database password. The roles guide still tells the reader to put a custom-role password in SQL. Database token access does not set that password: a role without `LOGIN` is refused, and a Vercel resource token is minted only for `postgres` or `supabase_read_only_user`. It was not enabled.

### Interfaces checked

| Interface | What it can set | Result for `tejas_gate9_gateway` |
|---|---|---|
| Dashboard Database Settings, and Connect → Reset database password | Password of the project `postgres` role. A change also updates PostgREST, the pooler, and other managed services. | Wrong role. Do not use it. Source: [Postgres roles](https://supabase.com/docs/guides/database/postgres/roles), section “Changing your project password”; [Connect to your database](https://supabase.com/docs/guides/database/connecting-to-postgres). |
| Management API `PATCH /v1/projects/{ref}/database/password` | The same project database password. OAuth scope `database:write`, or fine-grained `database_config_write`. | No custom-role field. Source: [Update database password](https://supabase.com/docs/reference/api/v1-update-database-password). |
| SQL Editor `ALTER ROLE ... PASSWORD` | A custom role, including this one. The published roles guide and the backup-restore guide still show this statement as the custom-role method. | Not secret-safe. The SQL Editor keeps executed queries, and a saved snippet stores the statement. Source: [SQL Editor](https://supabase.com/features/sql-editor); [Backup and restore](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore). |
| Database > Roles → Reset password | A custom role that can log in. Merged in Studio pull request 52506 on 2026-11-02. Disabled for system roles and for roles that cannot log in. | Not a verified safe procedure. The current source still builds SQL. Detail below. |
| `psql` `\password` | Client-side prompt, then an `ALTER ROLE` statement. Supabase documents it as the interactive SQL fallback. | Not used. It needs an interactive session as a role that can alter this login, and the resulting statement is still SQL. |
| Supabase Vault `vault.create_secret` | An application secret stored in the database. | Does not set a PostgreSQL login password. Calling it from the SQL Editor would still place the value in a snippet. |
| Database token access | A team member, approved OAuth app, or Vercel Marketplace resource connects with an access token instead of a role password. Public alpha. Enabling it closes existing shared-pooler connections. A Vercel resource token is minted only for `postgres` or `supabase_read_only_user`. | Does not provision this role’s password and is not a dedicated server login. Source: [Database token access](https://supabase.com/docs/guides/platform/database-token-access). |
| Vercel project environment variable, type Secret, target Preview | Stores a value the deployment can read. After save, the dashboard does not show the value. Members cannot read it back. Build logs redact a Secret of 32 characters or longer when that value appears there. | Can receive a connection string later without putting the value in this report. It cannot be set now. Source: [Config and Secret environment variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables). |

### Why the Roles reset is not the procedure

Studio master, read as raw source on this date:

- `apps/studio/components/interfaces/Database/Roles/ResetRolePasswordDialog.tsx` submits the dialog password through `useDatabaseRoleUpdateMutation`.
- `apps/studio/data/database-roles/database-role-update-mutation.ts` calls `getRolePasswordForSql`, then `pgMeta.roles.update`, then `executeSql` with `queryName: 'roles-update'`. That path is not the SQL Editor snippet store.
- `apps/studio/lib/scram-sha-256.ts`: on an HTTPS page, an ASCII password is replaced with a `SCRAM-SHA-256` verifier before it is placed in SQL. Any other password is placed in SQL as entered. The hosted dashboard is HTTPS. The verifier is still credential material.
- `packages/pg-meta/src/pg-meta-roles.ts` `update()` embeds that value with `literal()` inside a `DO` block and runs `EXECUTE format('alter role %I ... password %L', ...)`.

[Provisioning credentials without exposing them in logs](https://supabase.com/kb/troubleshooting/provisioning-credentials-without-log-exposure) (updated 2026-11-04) says the reliable method is a Dashboard or Management API action that does not create a password statement. The same page says a password placed in a `DO` / `EXECUTE` string can appear in an error context if the inner statement fails, and that `pg_stat_statements` keeps the password text of `CREATE` / `ALTER ROLE` statements. Statement-log masking applies to a direct single-quoted `ALTER ROLE ... PASSWORD` statement. It is not documented for this `DO` block. The Roles dialog therefore avoids the SQL Editor and the shell, and it avoids sending an ASCII plaintext password to Postgres, but it does not meet the published “no password statement” bar.

The published roles guide does not document this dialog. It still tells the reader to put a custom-role password in SQL.

### Missing Owner capability

No supported interface was verified that sets the password of `tejas_gate9_gateway` while keeping that password, and its verifier, out of SQL text, SQL Editor history, SQL output, terminal history, Postgres logs, `pg_stat_statements`, source files, and reports.

The missing capability is a custom-role equivalent of `PATCH /v1/projects/{ref}/database/password`: an Owner-only Dashboard or Management API action that updates one named login role and does not emit a password statement. The existing password endpoint and the Database Settings screen update only `postgres`.

Until that interface exists, step 6 stays unresolved. Do not enable `LOGIN` in step 5 in order to unlock the Roles dialog. Do not type a password into the SQL Editor. Do not submit the Roles reset dialog. Do not call the Management API. Do not enable database token access. Do not store the gateway password in Vault. Do not invent a client-side hash, a parameterized statement, or a transaction that disables logging.

### Vercel, after a safe password interface exists

The Owner can then type the connection string into the Vercel dashboard as a Secret on the Preview target, limited to git branch `phase65-enforce-move-only`. Do not also target Production. Do not pass the value with `vercel env add --value`, and do not run `vercel env pull`. Those put the value in shell history or in a file. The dashboard path does not print the saved value back.

That storage step is still forbidden now. `gatewayProvisioningStatus()` ignores `TEJAS_GATEWAY_DATABASE_URL`, and `openGatewayConnection()` throws `gateway path disabled`. Setting the variable would not open the gateway.

### Connection the future string must use

The database must authenticate the connection as `tejas_gate9_gateway`, so `session_user` is that role. Mint and cleanup run in one transaction on that same connection because the ticket stores `pg_backend_pid()`.

From [Connect to your database](https://supabase.com/docs/guides/database/connecting-to-postgres):

- Direct connection: port `5432`, username `tejas_gate9_gateway`. On the Free plan this endpoint is IPv6 unless a paid IPv4 add-on is enabled. Do not add that add-on for this package.
- Shared pooler, session mode: port `5432`, username `tejas_gate9_gateway.nbeslngnrsagarosuaab`. Copy the pooler host from the Connect dialog. It is not derived from the region. This mode is IPv4 on every plan and holds the backend for the connection.
- Shared pooler transaction mode and the dedicated pooler use port `6543`. Transaction mode returns the backend at the end of a transaction, and the dedicated pooler is transaction mode only and is not on the Free plan. Neither is accepted.
- The `postgres` connection string, the service-role URL, and PostgREST are not this login.

Percent-encode reserved characters in the password portion. This document does not contain that password or the assembled string.

Hosted `postgres` can run steps 3 and 5 because it has admin on the roles and `CREATEROLE`. It cannot use `SET SESSION AUTHORIZATION`. The candidate SQL switches to `tejas_gate9_owner` only where that role must own the new objects, then resets the role.

## Failure handling

Run step 3 as:

```sql
begin;
-- contents of lib/portal/gateway-identity.sql
-- contents of lib/portal/gateway-cleanup.sql
-- checklist query
commit;
```

The SQL files do not commit by themselves. If any statement errors, run `rollback` and stop. Do not run step 5. A rolled-back script leaves the previously installed functions in place. There is no down script. Do not call mint or cleanup to test the rollback.

The server script for a later cleanup is one transaction: identity check, `tejas_learn_gateway_mint(30)`, then `tejas_learn_gateway_cleanup`. An error aborts that transaction, so a failed cleanup does not leave a partial delete or a committed ticket.

## Verification checklist

Run this on `nbeslngnrsagarosuaab` only. It returns booleans, names, and counts. It does not return a key, a ticket MAC, a password, or a connection string.

```sql
select json_build_object(
  'gateway_login', (select rolcanlogin from pg_roles where rolname = 'tejas_gate9_gateway'),
  'owner_login', (select rolcanlogin from pg_roles where rolname = 'tejas_gate9_owner'),
  'gateway_super', (select rolsuper from pg_roles where rolname = 'tejas_gate9_gateway'),
  'owner_create_public', has_schema_privilege('tejas_gate9_owner', 'public', 'create'),
  'functions', (
    select coalesce(json_agg(json_build_object(
      'name', p.proname,
      'owner', p.proowner::regrole::text,
      'gateway', has_function_privilege('tejas_gate9_gateway', p.oid, 'execute'),
      'public', has_function_privilege('public', p.oid, 'execute'),
      'anon', has_function_privilege('anon', p.oid, 'execute'),
      'authenticated', has_function_privilege('authenticated', p.oid, 'execute'),
      'service_role', has_function_privilege('service_role', p.oid, 'execute'),
      'authenticator', has_function_privilege('authenticator', p.oid, 'execute'),
      'extensions_hmac', pg_get_functiondef(p.oid) like '%extensions.hmac%',
      'public_hmac', pg_get_functiondef(p.oid) like '%public.hmac%'
    ) order by p.proname), '[]'::json)
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where p.proname in (
      'tejas_learn_gateway_mint',
      'tejas_learn_gateway_identity',
      'tejas_learn_gateway_cleanup',
      'ticket_mac'
    )
  ),
  'api_schema', (
    select coalesce(json_agg(json_build_object(
      'role', role_name,
      'schema', has_schema_privilege(role_name, 'tejas_gate9', 'usage'),
      'key', has_table_privilege(role_name, 'tejas_gate9.gateway_key', 'select'),
      'tickets', has_table_privilege(role_name, 'tejas_gate9.tickets', 'select')
    ) order by role_name), '[]'::json)
    from (values ('anon'), ('authenticated'), ('service_role'), ('authenticator'), ('tejas_gate9_gateway')) as roles(role_name)
  ),
  'api_members', (
    select count(*)
    from pg_auth_members am
    join pg_roles granted on granted.oid = am.roleid
    join pg_roles member on member.oid = am.member
    where granted.rolname in ('tejas_gate9_gateway', 'tejas_gate9_owner')
      and member.rolname in ('anon', 'authenticated', 'service_role', 'authenticator')
  ),
  'gateway_set_by_postgres', (
    select coalesce(bool_or(am.set_option), false)
    from pg_auth_members am
    join pg_roles granted on granted.oid = am.roleid
    join pg_roles member on member.oid = am.member
    where granted.rolname = 'tejas_gate9_gateway'
      and member.rolname = 'postgres'
  ),
  'keys', (select count(*) from tejas_gate9.gateway_key),
  'tickets', (select count(*) from tejas_gate9.tickets)
) as report;
```

Expected after step 3, before step 5:

- `gateway_login` false, `owner_login` false, `gateway_super` false.
- `owner_create_public` false.
- `ticket_mac`: owner `tejas_gate9_owner`, every execute flag false, `extensions_hmac` true, `public_hmac` false.
- `tejas_learn_gateway_mint` and `tejas_learn_gateway_identity`: owner `tejas_gate9_owner`, `gateway` true, the five API flags false, both hmac flags false.
- `tejas_learn_gateway_cleanup`: owner `postgres`, `gateway` true, the five API flags false, both hmac flags false.
- Every `api_schema` usage, key, and ticket flag false, including `tejas_gate9_gateway`.
- `api_members` 0.
- `gateway_set_by_postgres` false.
- `keys` 0 and `tickets` 0.

Before step 3, the installed `ticket_mac` still has `public_hmac` true and `extensions_hmac` false. That is the dormant install. Do not treat it as this package’s pass condition.

## Application gate

`openGatewayConnection()` throws `gateway path disabled`. `gatewayProvisioningStatus()` returns `enabled: false` when the variable is absent and when it is present. The status object does not include the variable’s value. No route imports the module.
