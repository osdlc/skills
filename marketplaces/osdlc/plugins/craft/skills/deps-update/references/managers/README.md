# Package managers

The steps, the batches and the [[minimum-age]] rules are the same for every language. A file here says
how to carry them out with one package manager. It adds no rules of its own. Read only the files for
the managers that the repository uses.

| File | Manager | Found by |
|---|---|---|
| [npm](npm.md) | npm | `package-lock.json` |
| [pnpm](pnpm.md) | pnpm | `pnpm-lock.yaml` |
| [yarn](yarn.md) | Yarn | `yarn.lock` |
| [bun](bun.md) | Bun | `bun.lock`, `bun.lockb` |
| [cargo](cargo.md) | Cargo | `Cargo.lock`, `Cargo.toml` |
| [uv](uv.md) | uv | `uv.lock` |
| [go](go.md) | Go modules | `go.mod` |
| [github-actions](github-actions.md) | GitHub Actions | `uses:` in `.github/workflows/` and `action.yml` |

For a manager with no file, find the same answers in its own help. List it in the plan as handled
without a file. If one of the answers cannot be found, list it under `Not read`.

## For every manager

- `git ls-files` lists the manifests and lockfiles without the installed copies. Leave out test
  fixtures: a lockfile that a test reads is data. One below another project's root is often a separate
  project that the root's commands do not cover.
- The pinned version of the tool is in `packageManager` in `package.json`, `rust-toolchain.toml`,
  `go.mod`, `mise.toml` or `.tool-versions`, or in what CI installs.
- Images in a `Dockerfile` or a compose file are dependencies too. No file covers them yet: treat
  them as a manager with no file, as above.
- Some commands leave out the version in use when nothing is installed. Install from the lockfile in a
  throwaway worktree first, and run them there.
- Many exit with an error when they find something. Read the output, not the exit code.
- When an audit cannot reach its advisory database, the project was not audited. Do not report zero.
- Flags change between versions. When a command fails, read the tool's `--help`.
- Undo what the tool does to files that the update did not need, such as reordered keys or a range that
  it raised.
- The check that a lockfile is right does not prove that the audit is clean. Run the audit again after
  every change to the lockfile.
- When the default branch moves and the lockfile conflicts, merge it in, settle the manifests, take the
  default branch's lockfile, and run the update again. Then check that the fixes are still there.
- A yanked or withdrawn version keeps working from a lockfile. Treat it as an update to make.
- A script that tests a whole workspace may stop at the first package that fails, so two runs can cover
  different packages. Compare the lists of packages, or run without stopping.

## A package that only another package needs

First try the manager's command for an update inside the range. When it moves nothing, or moves other
packages too, and the manager has overrides, use one for a single install:

1. Add an override for that major version only, such as version 8.23.4 for `ws` 8.
2. Install, so that the lockfile takes the version.
3. Remove the override and install again. The lockfile keeps a version that the ranges allow.

When the lockfile goes back, a range excludes the fix. Then the package that holds the old version has
to move first. Leave a permanent override only if the user agrees, with a comment that says when to
remove it.

## Adding a manager

Write one file, named after the manager, and add it to the table. It has these lines, in this order.
Nothing else in the skill changes.

| Line | Answers |
|---|---|
| Outdated | How to list what is behind, without changing a file |
| Advisories | How to find known vulnerabilities, without changing a file |
| Release date | How to read when one version came out |
| Update, inside the range | How to move one package as far as the manifest allows |
| Update, past the range | How to move it further, and keep the way it is declared |
| Lock check | How to prove that the manifest and the lockfile agree |
| Age setting | The name, unit and file of its own limit, its exceptions, and its option for one run |
| Traps | What has gone wrong with it, or "none known" |

Run each command once on a real project before you add it, or mark it "not run".
