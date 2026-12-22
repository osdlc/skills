# First release

The owner checklist the skill hands over, in order, and what goes wrong on a first release.
The skill writes this list into the release doc (for example `docs/releasing.md`); the owner
takes every step.

Contents:

- [Owner checklist](#owner-checklist): what only the owner can do.
- [crates.io](#crates-io): the first publish, by workflow or by hand.
- [Rename](#rename): renaming before the first release.
- [Commands for the owner](#commands-for-the-owner): writing them so they work in any shell.

## Owner checklist

1. Merge the pull requests: the version bump and changelog, then the release pipeline.
2. Create the registry environment (for example `crates-io`): a required reviewer, and only
   tags matching `v*`.
3. Create a registry token for the first release only: publish-new and publish-update scopes,
   limited to the app's package names, a short expiry. Store it as that environment's secret,
   not a repository secret. Skip this when publishing the first release by hand.
4. Create the tap environment (for example `homebrew-tap`), `v*` tags only, holding the GitHub
   App's private key. The App must be installed on the tap repository.
5. Run the release workflow by hand (the dry run) and wait for it to pass on every platform.
6. Push the tag (`git tag vX.Y.Z && git push origin vX.Y.Z`) and approve the registry
   deployment.
7. Merge the tap's README row.
8. Add a trusted publisher for every package on the registry (owner, repository, workflow file
   name, environment), then delete the token secret and revoke the token.
9. Optionally add a team or a second person as a package owner. A team owner can publish and
   yank, not change owners.

## crates.io

- The first publish of a crate needs an API token: trusted publishing works only for a crate
  that exists.
- crates.io limits how many new crates an account creates in a short time. A workspace of many
  crates can stop partway with `429 Too Many Requests` and a time to retry after. Wait until
  then and publish the rest one by one (`cargo publish -p <crate>`); do not rerun the
  workspace publish, which tries the published ones again.
- Publishing by hand works for the first release: log in with the token, run the same
  packaging script the workflow runs, then push the tag. The workflow then finds every crate
  already at the version and skips its upload.
- `cargo publish` waits for each crate to appear in the index before publishing the next.
- Fewer crates means fewer names to claim, fewer first-publish rate limits and fewer trusted
  publishers to set up: merge crates that are never used apart before the first release.

## Rename

A rename after the first release is a new package on every registry, so settle the name first.

- Rename the repository; the host redirects the old URL, but a project site served under the
  repository's name moves to a new path, so update the site's base path at once.
- Rename the packages, programs, environment variables, file names, config folders and
  plugin or manifest file names in one change, with a script, then search for the old name
  as a word and as part of identifiers.
- Do not keep a migration for the old name in a pre-1.0 app: say in the changelog what users
  rename themselves.
- Rebase or carry open pull requests onto the rename before merging them.

## Commands for the owner

- Give each step as one command that works in bash, zsh and fish. Fish does not split a
  variable on spaces, so `$FLAGS` holding several flags arrives as one argument: write the
  flags out, or wrap the sequence in a script the repository ships.
- Prefer one script (`scripts/<registry>.sh publish`) over a list of commands to paste.
- Say what each irreversible step does before it: a published version and a pushed tag stay.
