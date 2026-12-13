# Sources

Search every source for the package and for each twin, by directory, registry name and import
name. Record each hit as one row: source, link or `path:line`, title, state, last activity, and
what it asks for.

The commands use `gh api` with the REST search endpoints, which work wherever `gh` is signed in.

## Code host

- Open issues and PRs in each owner:
  `gh api -X GET search/issues -f q='<name> org:<owner> is:open is:issue' -f per_page=100`, then
  again with `is:pr`. The endpoint refuses a query with neither. Use `user:` in place of `org:`
  for a personal account, and run it once per name.
- The labels the library's repository uses for the package, and the open items under them.
- Items closed in the last 90 days, only to find open ones a closed one already settled.
- For each open PR: checks, mergeability, last push, and whether the default branch already has
  its change (`git log -S '<line it adds>' origin/<default>`).

## Repository

- Planning records that name the package (tasks, backlog, decisions, notes; in an sdlc project,
  `docs/planning/`), with their status.
- `TODO`, `FIXME`, `XXX` and skipped tests in the package and each twin.
- Unreleased release notes: the CHANGELOG's Unreleased section, pending changesets.
- Parity: what one twin exports that another lacks, the family's conformance check result, and
  docs that say the twins differ. A list of gaps is enough here; `conformance-survey` is the
  full audit.
- The package checks the repository runs (lint, API report, size, docs), and which fail.

## Consumers

- Code search in each owner for the registry name and import paths:
  `gh api -X GET search/code -f q='<name> org:<owner>' -f per_page=100` (`user:` for a personal
  account), then the manifests that depend on it (`package.json`, `Cargo.toml`,
  `pyproject.toml`).
- Consumers inside the library's own workspace.
- For each consumer: repository, path, the version or ref it pins, the items it uses, local copies
  or wrappers of library code, and anything it works around.
