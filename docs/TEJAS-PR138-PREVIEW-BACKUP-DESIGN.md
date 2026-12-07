# PR #138 — Preview-only backup design

Status: revised proposal for Owner review. Not implemented. Not dispatched. Not restored. Gate 15 stays **BLOCKED** and is not PASS.

This revision replaces the earlier draft that required the pooler hostname to contain the Preview ref and treated a client read-only setting as sufficient. Those two claims are withdrawn.

Owner authorization, 6 December 2026: documentation only. `.github/workflows/recovery-backup.yml` remains Production-targeted and must not be dispatched. This file is a local uncommitted revision. It is not part of published commit `597406efe977e7f7698008902f5013a6183b8ca0`. PR #138 stays open under MERGE HOLD.

Preview project: `nbeslngnrsagarosuaab`. Production project `zapccpipwxduzlnvjdmy` is out of scope. This document contains no secret value and no connection string.

## Documented facts and assumptions

Documented in `docs/TEJAS-PR138-GATEWAY-PROVISIONING.md` from the official connection guide:

- Session-mode pooler uses port `5432`. The username carries the project ref. The host is copied from the Connect dialog and is not derived from the region.
- Direct connection on the Free plan is IPv6 unless a paid IPv4 add-on is enabled. This design does not use that add-on.
- Port `6543` is transaction mode, or the dedicated pooler, and is not accepted.
- The session pooler is the IPv4 path on the Free plan.

Not documented in this repository: the exact session-pooler hostname for `nbeslngnrsagarosuaab`. An earlier dashboard check recorded region `ap-southeast-2`. That region is not a hostname. No hostname is inferred from it.

`scripts/recovery/seal_backup.py` reads a complete plaintext input file and writes a sealed file. `scripts/recovery/backup_pipeline.py` writes `plain.dump` before sealing. `scripts/recovery/rclone_remote.py` accepts a config that contains remote `tejasdrive` and then runs `rclone listremotes` and `rclone lsf`. Those are Production-path behaviors. They are not a Preview control.

## Separation

Database scope and Storage object bytes are separate paths. Both stay blocked independently below.

A later implementation, if one is ever authorized, is a new workflow and new scripts. It does not add a project argument to `scripts/recovery/backup_pipeline.py`. That file fixes `PROJECT_REF` to `zapccpipwxduzlnvjdmy`. `scripts/recovery/retention.py` fixes the destination to `tejasdrive:TEJAS_PRODUCTION_SECURE_BACKUPS/DATABASE_BACKUPS/`.

The four Production secret names stay unused:

- `SUPABASE_BACKUP_DB_URL`
- `TEJAS_BACKUP_ENCRYPTION_PASSPHRASE`
- `TEJAS_BACKUP_DESTINATION`
- `TEJAS_RCLONE_CONFIG_B64`

No Pro upgrade, Point-in-time Recovery add-on, dedicated pooler, or paid IPv4 add-on is part of this design.

## 1. Pooler hostname — BLOCKED

The Preview session-pooler allowlist is empty. While it is empty, no database connection is attempted.

A future allowlist may contain one exact hostname string, and only after the Owner copies that string from the Preview Connect dialog in a separate authorization. Acceptance is exact string equality with that entry. A hostname is refused when it merely contains `pooler.supabase.com`, matches a region pattern, or looks plausible.

Required checks, none of which can succeed until the allowlist has that one verified entry:

- Username is exactly `postgres.nbeslngnrsagarosuaab`.
- Username and host must not contain `zapccpipwxduzlnvjdmy`.
- Port is present and is `5432`. An omitted port is refused rather than defaulted.
- Host `db.nbeslngnrsagarosuaab.supabase.co` is refused.
- Port `6543` is refused.

Owner action: record the exact official hostname in a later reviewed edit of this allowlist. Do not derive it. Do not print a connection string. Until that edit exists, this part stays **BLOCKED**.

## 2. Read-only dump connection — BLOCKED

A startup option or a `SET default_transaction_read_only` statement is not proof that the dump cannot modify data.

`default_transaction_read_only` is a session setting. The role that owns the session can change it unless the server enforces a restriction that role cannot clear. The Supabase `postgres` role is the project database owner. This design does not claim that role lacks the ability to turn the setting off. The existing Production pipeline checks the setting in one `psql` session and then runs `pg_dump` as another connection. That does not bind the dump connection.

Whether the session pooler keeps or drops a startup option is not verified. That behavior is not used as evidence.

Prerequisite, not met: a login whose server-enforced privileges cannot modify data and cannot clear the read-only setting, with `SELECT` only on the in-scope relations in section 4. No such login is verified on Preview. `supabase_read_only_user` is named in the token-access note as a token subject. It is not demonstrated here as a dump identity. Creating or altering a role is not authorized.

Owner action: do not create a role and do not run `pg_dump`. The database backup path stays **BLOCKED** until a supported server-enforced control is identified and separately authorized.

## 3. Storage credential — BLOCKED

`TEJAS_PREVIEW_STORAGE_SECRET` is not assumed to be list/download-only. It is not created and its value is not read.

The only approved Storage endpoint host is `nbeslngnrsagarosuaab.supabase.co`. A future client must disable redirects. On any redirect it stops, and it does not send the credential to the redirected host.

Least-privilege prerequisite, not met: a credential that can list and download objects on that host and cannot insert, update, delete, or administer buckets. No such restriction is verified. A service-role or other administrative secret is refused. There is no verified safe wrapper in this repository that removes those permissions.

Owner action: do not create or read the secret. Storage backup stays **BLOCKED** until that restriction is demonstrated without exposing the secret.

## 4. Database dump scope and plaintext — BLOCKED

In scope for a future database dump, and not dumped now:

- schema `public`
- `storage.buckets`
- metadata rows in `storage.objects`

Out of scope:

- schema `auth`
- schema `vault`
- schema `pgsodium`
- every other schema
- Storage object bytes, which belong only to the separate Storage path
- any relation whose purpose is a password, token, key, or other secret

`public` can still contain student, parent, PAN, and payment data. Those values stay inside a future sealed archive. Logs do not print them. Their inclusion is application data, not an approval to include `auth` or Vault.

The current sealer and Production pipeline write an unsealed dump file before encryption. Reusing that shape on a GitHub-hosted runner would leave those bytes on disk. The required future shape is a pipe from `pg_dump` stdout into a sealer that writes only the sealed file, mode `0600`, and never creates `plain.dump`. That streaming sealer is not in the repository, so this protection is not demonstrated.

Owner action: do not run `pg_dump`. The database backup path stays **BLOCKED** on the empty hostname allowlist, the missing server-enforced read-only login, and the undemonstrated streaming seal.

## 5. Storage completeness

These rules apply only after section 3 is no longer blocked. They are not implemented.

- Every list page is requested until a short page ends the list.
- Each page token, whether an offset or a cursor, is recorded.
- A repeated token, a token that does not advance, or a page whose object identities repeat the previous page fails the run.
- A missing byte length for any object fails the run.
- The downloaded object count must equal the listed object count.
- The sum of downloaded byte lengths must equal the sum of listed byte lengths.
- The client computes SHA-256 for each downloaded object and for the sealed archive.

A local SHA-256 shows that the bytes just hashed match the digest that was stored. It does not show that the Storage service returned the complete object, and it does not show that the object on the service was unmodified. No trusted server-provided SHA-256 was verified for this project's Storage API. An `eTag` is not treated as that checksum.

Source integrity for Storage objects stays **BLOCKED** on that limitation. Count and length comparison remains a required check, not a substitute for a server checksum.

## 6. Remote configuration — BLOCKED

Rejecting only the destination string is not enough. `scripts/recovery/rclone_remote.py` is the Production parser: it looks for `tejasdrive`, does not reject an additional remote, and then contacts the network. It must not be used for Preview.

Required local preflight, not implemented:

- Parse remote names from the configuration without printing the configuration.
- The only allowed remote name is `tejaspreview`.
- Any other remote, including `tejasdrive`, is rejected.
- Any configuration text containing `TEJAS_PRODUCTION_SECURE_BACKUPS` or `zapccpipwxduzlnvjdmy` is rejected.
- The destination must equal `tejaspreview:TEJAS_PREVIEW_SECURE_BACKUPS/nbeslngnrsagarosuaab/`.
- Failure text is only `rclone configuration was rejected` or `destination was rejected`.
- No rclone process and no network call run before this parse succeeds.

Owner action: do not create `TEJAS_PREVIEW_RCLONE_CONFIG_B64` and do not call the remote. Remote backup stays **BLOCKED** until that local parser is reviewed.

## 7. Storage restore paths — BLOCKED

Database restore, if it is ever separately authorized, stays on host `127.0.0.1`, `::1`, or `/var/run/postgresql`, in database `tejas_preview_restore_drill`. Database name `postgres` is refused. A host containing `supabase.co`, `nbeslngnrsagarosuaab`, or `zapccpipwxduzlnvjdmy` is refused. This does not restore into live Preview or Production.

Storage extraction is a separate path. `scripts/recovery/safe_extract.py` refuses symlink destinations, absolute names, and path traversal for tar members. It is not the Storage restore tool, and it is not authorized as one.

A future Storage extract must:

- use one explicitly approved disposable directory as its root
- resolve the canonical path of every output file
- refuse symlinks, `..`, absolute names, and any path outside that root
- check object count and SHA-256 against the sealed manifest before those files are treated as restored
- remove the plaintext directory after that check
- not upload to Preview Storage or Production Storage

Owner action: do not restore and do not delete files under this proposal. Storage restore stays **BLOCKED**.

## Secrets by name

These names are not created now, and their values are not read. Each stays unused while the matching section above is BLOCKED.

| Name | Intended scope | Current state |
|---|---|---|
| `TEJAS_PREVIEW_BACKUP_DB_URL` | Preview session-mode pooler only, after sections 1 and 2 are unblocked. | Not created. |
| `TEJAS_PREVIEW_BACKUP_ENCRYPTION_PASSPHRASE` | Preview seal only, distinct from the Production passphrase. | Not created. |
| `TEJAS_PREVIEW_BACKUP_DESTINATION` | The exact `tejaspreview` prefix in section 6. | Not created. |
| `TEJAS_PREVIEW_RCLONE_CONFIG_B64` | One remote, `tejaspreview`, after section 6 is unblocked. | Not created. |
| `TEJAS_PREVIEW_STORAGE_SECRET` | List and download on the approved Preview Storage host, after section 3 is unblocked. | Not created. |

None of these is a Gate 10 gateway credential. None of them enables `LOGIN` on `tejas_gate9_gateway`.

## Free plan

The Free plan has no scheduled project backups and no Point-in-time Recovery. This design does not ask for them. The session pooler is the documented IPv4 path. The direct IPv6 host stays refused so the paid IPv4 add-on is not a dependency. If a future archive does not fit on a runner, the job fails. That failure is not a reason to buy disk or a plan upgrade.

## Not authorized

- Dispatch of `.github/workflows/recovery-backup.yml`
- A new workflow, script, or test
- SQL, a role change, a password, or a Vercel secret
- Creating or reading the secrets named above
- `pg_dump`, a backup upload, a restore, or deletion of restore files
- A Production backup
- Marking Gate 15 PASS

## Effect on Gate 15

Gate 15 stays **BLOCKED**. Sections 1, 2, 3, 4, 6, and 7 are blocked prerequisites. Section 5 states the completeness rules and records that a local hash is not source integrity. This revision is ready for Owner review of those blockers. It is not ready for implementation.
