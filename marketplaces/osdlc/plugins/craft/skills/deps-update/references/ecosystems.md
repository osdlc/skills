# Commands by ecosystem

For steps 2 and 8 of /[[deps-update]]. Flags change between versions: when a command here fails, read
the tool's own `--help`.

## Contents

- **Find the files:** every manifest and lockfile, and the pinned tool.
- **Look:** the outdated and audit commands, which change nothing.
- **Move:** how to update, and how to prove the lockfile is right.
- **Age:** how to keep out versions that are too new.
- **Traps:** what has gone wrong before.

## Find the files

`git ls-files` lists the manifests and lockfiles without the installed copies. Leave out test
fixtures: a lockfile that a test reads is data. A lockfile below another project's root is often a
separate project that the root's commands do not cover.

The pinned tool is in `packageManager` in `package.json`, `mise.toml`, `.tool-versions`,
`rust-toolchain.toml`, `go.mod`, or the version that CI installs.

Images in a `Dockerfile`, and actions in `.github/workflows/`, are dependencies too.

## Look

Some of these need the packages installed, and leave out the version in use when they are not. Install
from the lockfile in a throwaway worktree first, and run them there.

| Ecosystem | Outdated | Advisories |
|---|---|---|
| npm | `npm outdated --json` | `npm audit --json` |
| pnpm | `pnpm outdated -r --format json` | `pnpm audit --json` |
| Yarn | v1: `yarn outdated`. Later: compare the lockfile with `yarn npm info <package> --fields version` | v1: `yarn audit`. Later: `yarn npm audit --all --recursive` |
| Bun | `bun outdated`, in each workspace package with `--filter '*'` | `bun audit` |
| Cargo | `cargo update --dry-run --verbose` | `cargo audit` |
| uv | `uv tree --outdated --frozen` | `uv audit --frozen`, or `uvx pip-audit` on an exported requirements file |
| Go | `go list -m -u all` | `govulncheck ./...` |
| GitHub Actions | `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name` for each action | the action repository's security advisories |

Many of these exit with an error when they find something. Read the output, not the exit code.

An audit needs its advisory database. When the network refuses it, say that this ecosystem was not
audited; do not report zero.

## Move

| Ecosystem | Inside the declared range | Past the range | Prove it |
|---|---|---|---|
| npm | `npm update <package>` | `npm install <package>@<version>`, with `--save-exact` for an exact entry | `npm ci` |
| pnpm | `pnpm update -r <package>` | `pnpm update -r <package>@<version>` | `pnpm install --frozen-lockfile` |
| Yarn | v1: `yarn upgrade <package>`. Later: `yarn up -R <package>` | v1: `yarn upgrade <package>@<version>`. Later: `yarn up <package>@<version>` | v1: `yarn install --frozen-lockfile`. Later: `yarn install --immutable` |
| Bun | `bun update <package>` | `bun add <package>@<version>` | `bun install --frozen-lockfile` |
| Cargo | `cargo update -p <crate> --precise <version>` | edit `Cargo.toml`, then `cargo check` | `cargo check --locked` |
| uv | `uv lock --upgrade-package <package>` | `uv add '<package>>=<version>'`, with `--group` or `--optional` when it is declared there | `uv sync --locked` |
| Go | `go get <module>@<version>`, then `go mod tidy` | a new major version is a new import path | `go mod tidy -diff`, `go build ./...` |
| GitHub Actions | edit the version. For one pinned to a commit, write the new tag's commit and keep the tag in the comment | the same | the workflow runs |

`npm audit fix` and `bun audit fix` move every package with an advisory, so they fit only a batch that
holds all of them.

**A package that only another package needs.** First try the command above. When it moves nothing, or
moves other packages too, use an override for one install:

1. Add an override for that major version only, such as `ws@8: 8.23.4`, where the tool keeps them.
2. Install, so that the lockfile takes the version.
3. Remove the override and install again. The lockfile keeps a version that the ranges allow.

When the lockfile goes back, a range excludes the fix. Then the package that holds the old version
has to move first. Leave a permanent override only if the user agrees, with a comment that says when
to remove it.

## Age

`npm view <package> time --json` lists when each version came out; other registries show it on the
package's page. An update also brings in new versions of packages that nobody named, so set a limit
where the tool has one, and otherwise check every version that the lockfile's diff adds.

| Tool | Limit |
|---|---|
| npm | `--before=<date>` |
| pnpm | `minimumReleaseAge`, in minutes, in `pnpm-workspace.yaml` |
| Yarn, later versions | `npmMinimalAgeGate` in `.yarnrc.yml` |
| Bun | `--minimum-release-age=<seconds>` |

The pnpm and Yarn limits are settings in files: take them out before you commit, unless the repository
already had them. uv's `--exclude-newer` is written into the lockfile and can move every package back,
so use it only where the repository already sets it. Otherwise hold a package at an older version with
`uv lock --upgrade-package '<package>==<version>'`.

## Traps

- `pnpm audit` in a folder below a workspace root reads the root's lockfile, even when that folder
  has its own. Pass `--ignore-workspace`, and doubt two projects with identical counts.
- `pnpm update` with a deep `--depth` can move unrelated packages, leave the named ones where they
  were, and reorder `pnpm-workspace.yaml`. Read the lockfile's diff after every update.
- A test script that runs a whole workspace may stop at the first package that fails, so two runs
  can cover different packages. Compare the lists of packages, or run without stopping
  (`pnpm -r --no-bail run test`).
- Undo what a package manager does to files that the update did not need, such as reordered keys or
  a range that it raised.
- In a `package.json`, a script can have the same name as a package. Match a version edit on the
  dependency's block, not on the name alone.
- A frozen install proves that the manifest and the lockfile agree. It does not prove that the audit
  is clean: run that again after every regeneration.
- When the default branch moves and the lockfile conflicts, merge it in, settle the manifests, take
  the default branch's lockfile, and run the update again. Then check that the fixes are still there.
- A yanked or withdrawn version keeps working from a lockfile. Treat it as an update to make.
