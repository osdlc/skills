# Territories, and conflicts with open PRs

## Territories

- A territory is one future PR: a package, or one coherent subdirectory of a package. Never span two
  packages that release separately.
- Keep each to about 40 files or 6,000 lines. Fold one with fewer than three files into a sibling.
- Leave out generated and vendored code, build output and fixtures. Tests are evidence, not targets.
- Give each `{ id, name, paths, note }`. The `id` is short kebab-case, because it names the branch.
  `note` says what the module is for.
- `paths` includes where the territory's tests live, because the land step refuses a change outside
  `paths` and every fix brings a test.
- On a repeat sweep add `known`: `"file:line — title"` for each finding of earlier runs. The scan
  then starts where the last one stopped.

## Conflicts with open PRs

1. List the open PRs and leave out this run's own:
   `gh pr list --state open --base <default> --limit 200 --json number,title,headRefName,isCrossRepository`
2. Give each head a name to test: `git fetch origin pull/<n>/head:refs/bug-finder/pr-<n>`. Check it
   with `git rev-parse --verify`, because the next command also exits 1 for a ref that it cannot
   find.
3. Test it against each branch that landed:
   `git merge-tree --write-tree --name-only refs/bug-finder/pr-<n> <branch>`
   - Exit 0: they merge cleanly. Leave that PR alone.
   - Exit 1: a conflict. The first line is a tree id, and the paths follow up to the first blank
     line.
   - Anything else: an error. Report the pair as not checked.
4. Make one plan entry per PR, naming every branch that it conflicts with.
5. Delete the names again with `git update-ref -d refs/bug-finder/pr-<n>`.
