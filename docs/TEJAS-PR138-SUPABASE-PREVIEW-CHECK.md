# PR #138 — Supabase Preview check

Status: skipped. Not PASS. No repository change can turn this check into a verification of Preview project `nbeslngnrsagarosuaab`.

## Observed check

Commit: `cbb9624a5a7a6a81f63bf15dec9f439f1c3ef941`

This is the historical checkpoint of the observed check. Later local commits do not change the skipped result.

| Fact | Value |
|---|---|
| Check name | `Supabase Preview` |
| App | `supabase` GitHub App |
| Conclusion | skipped |
| Summary | This git branch is not associated with any Supabase Branch. You can open a PR to create a new branch. |
| Details target | Production project `zapccpipwxduzlnvjdmy`, branches page |
| Repository workflow | None. `.github/workflows` does not define this check. |

`gh secret list` and `gh variable list` returned no names. No secret values were read.

## Root cause

This is the Supabase Branching integration attached to Production project `zapccpipwxduzlnvjdmy`. It looks for a Supabase Branch linked to git branch `phase65-enforce-move-only`. That link does not exist.

The dedicated Preview project `nbeslngnrsagarosuaab` is a separate Supabase project. It is not a branch of Production, and this check does not select it. The repository has no `supabase/config.toml`. Files under `supabase/migrations` are the migration set a new Supabase Branch would be able to apply. They must not be applied by creating a Production preview branch.

## Options

| Option | Preview project | Database branch or migration | Production | Credentials | Paid feature | Owner approval |
|---|---|---|---|---|---|---|
| A. Create or associate a Supabase Branch from the Production branches page | Does not use `nbeslngnrsagarosuaab` | Can create a branch from Production and apply `supabase/migrations` | The integration is already the Production project. A branch or merge path can affect it | Dashboard access | Branching can require a paid plan and branch compute | Required. Not granted |
| B. Add a GitHub Actions check for the standalone Preview project | Can name `nbeslngnrsagarosuaab` and reject `zapccpipwxduzlnvjdmy` | Safe only if the workflow performs no migration, branch create, or branch delete | Safe only if a mismatched ref fails closed before any call | A live read needs a new Preview-scoped credential. None is available | Not required for a static guard. A live read must not add paid infrastructure | Required before any credential or live call |
| C. Leave the skipped check and record this limit | Unchanged | None | Unchanged | None | None | None for this choice |

## Decision

Option C is the safe choice. Option A does not verify the dedicated Preview project and can create a database branch from Production. Option B cannot verify the live Preview project until a Preview-scoped read credential exists, and a static workflow must not be presented as a PASS for `Supabase Preview`.

No workflow file is added. No Supabase branch is created. No migration is run. Production and Preview databases are not contacted.
