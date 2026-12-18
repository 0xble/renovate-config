# Renovate Presets

Shared dependency-update policy for Brian's repositories.

## Default

```json
{
  "extends": ["local>0xble/renovate-config"]
}
```

Routine updates run Mondays from 12 AM to 7 AM America/Los_Angeles after a 3-day release hold. `internalChecksFilter` is `strict`, so Renovate creates no branch or PR for an update until its release hold has passed. Non-major library updates share 1 PR labeled `renovate/automerge`. Renovate enables GitHub platform automerge on it, and the repository's Mergify queue merges it only after the queue's full exact-head gate. Lockfile maintenance runs on the first day of each month and follows the same route.

Never automerged, each in its own weekly group:

- `runtimes and major updates`: 1 branch with every major update, plus node, python, bun, uv, ansible, docker and container image updates at any version. When a runtime has both a minor and a major update, the branch carries the minor first and the major the next week. Python 3.12 to 3.15 can never ride in the library group.
- `trigger.dev`: `@trigger.dev/*` and the `trigger.dev` CLI, including the CLI pinned as `trigger.dev@x.y.z` in `package.json` scripts and workflows, move as 1 version. Repositories that deploy Trigger.dev also carry the CLI-equals-SDK drift test.

Also grouped: `oxlint` with `@oxlint/plugins`, and `supabase cli` (the `supabase/setup-cli` action, its `version:` input and a pinned release tarball URL) on 2.x only.

GitHub Dependabot alerts and OSV alerts bypass the weekly window and release hold. Security fixes share 1 PR per repository, carry the `renovate/automerge` and `security` labels, and automerge through the repository's queue after its full gate. Go toolchain patch releases (`go` in `go.mod`, `mise` and GitHub Actions) follow the same route in the `go toolchain + security` group at any time with no release hold. Go minor and major updates stay in the weekly non-automerge group. Go module updates, security fixes included, run `go mod tidy` so `go.sum` drops superseded checksums and passes each repository's `go mod tidy -diff` check. Renovate skips the tidy for a module without `go.sum` and for major updates unless `gomodUpdateImportPaths` is also set. Up to 3 Renovate PRs may be open at once. The Dependency Dashboard issue is on.

A repository whose merges need a person sets `automerge` to `false` in its own `renovate.json` and extends this preset otherwise.

## Security Only

```json
{
  "extends": ["local>0xble/renovate-config:security-only"]
}
```

Disables routine updates and lockfile maintenance. GitHub and OSV vulnerability fixes remain enabled, grouped into 1 PR per repository, but this no-required-check preset explicitly never automerges them (or any other update).

## Repository Setup

Install the Mend Renovate GitHub App on the repository. Enable the dependency graph and Dependabot alerts. Enable GitHub auto-merge and protect the default branch with its required qualification checks before opting into automatic merges.

## Validation

```sh
npx --yes --package=renovate@44.181.0 renovate-config-validator --no-global --strict default.json security-only.json
node test/security-only-policy.mjs
```

Policy option reference: <https://docs.renovatebot.com/configuration-options/>.
