# Sources

Search every source for the scope: the whole project, or an area's folder and names. Record each hit
as one row: source, link or `path:line`, title, state, last activity, and what it asks for. Name any
source that you could not read.

## Issues

Run /[[issue-triage]] `--report-only`: on every open issue for a whole project, else with a search
for the area's names and labels. Judge them all, without asking where to start. Its verdicts map to
the plan's:

| Issue verdict | Plan verdict |
|---|---|
| done, moot, duplicate | close |
| in progress | the verdict of the PR that covers it |
| keep, split | must, should or won't, for each part |
| unsure | ask |

## Pull requests

- List the open ones: `gh api 'repos/<owner>/<repo>/pulls?state=open&per_page=100&page=<n>'`, until a
  page is empty. For an area, keep those whose files, title or labels touch it.
- For each: author, draft or not, checks, mergeability, last push, unanswered reviews, and its base
  when that is another PR's branch.
- Look for its change on the default branch: `git log -S '<line it adds>' origin/<default>`. When the
  change is there, the verdict is `close`.
- Two PRs that change the same lines are one row: name the one to keep.

## Repository

- `TODO`, `FIXME`, `HACK` and `XXX` comments: run /[[todo-triage]] `<path> --report-only`. Add
  skipped tests.
- Planning records on the scope (tasks, backlog, decisions, notes), with their status.
- Unreleased release notes: the CHANGELOG's Unreleased section, or pending changesets.
- The checks the repository runs, and which fail on the default branch.
