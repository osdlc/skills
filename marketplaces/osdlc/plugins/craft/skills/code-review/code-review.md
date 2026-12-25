---
description: Review a branch, a commit range or uncommitted changes for correctness bugs against the shared rubric, and report findings with a fix for each. Posts nothing; pr-review builds on it for pull requests.
allowed-tools:
- Bash
- Read
- Agent
---

# code-review — the review itself

Usage: /[[code-review]] `[<base>] [--head <ref>] [--engine session|codex|claude]`

- `<base>`: what to compare against. Default: the upstream default branch.
- `--head <ref>`: the branch or commit to review. Default: the branch checked out in the current
  directory, with its uncommitted changes.
- `--engine session` (default): review in this session. `codex` or `claude`: a headless external
  agent reviews; [[engine-brief]] says how.

Scope: judges a change and reports findings in the chat. It never edits, commits, pushes or posts,
and it keeps no state. To review a pull request on GitHub, use /[[pr-review]], which runs this skill
and adds the claim, the delta review and the posted review.

## Map

- Every review: 1 Resolve, 2 Prepare, 3 Judge, 4 Report.
- Another skill, or the person, may add a **brief**: a focus, the change's description, prior
  findings, or a range to judge first. Steps 2 to 4 follow it where it differs from this file.

## 1. Resolve the change

1. The base is `<base>` as given. Without one, run `git fetch origin` and take the remote-tracking
   default branch: `git symbolic-ref refs/remotes/origin/HEAD --short` (such as `origin/main`),
   falling back to `origin/main`. Never use the local default branch; it may be behind origin.
2. The head is `--head`, or `HEAD`. For a branch name with no local branch, use `origin/<name>`.
   Run every command from the directory the person is in.
3. Without `--head`, look for uncommitted changes (`git diff --stat HEAD`) and untracked files
   (`git ls-files --others --exclude-standard`). If there are any, the tree is dirty: review the
   commits and the changes as one change.
4. When the head has no commits beyond the base and the tree is not dirty, say there is nothing to
   review and stop.

Some runs allow only a few read-only commands. When one of the commands above is refused, go on
without it: use the base as given, and treat the tree as clean.

## 2. Prepare the change

Read the change: `git diff <base>...<head>` and `git log <base>..<head>`. For a dirty tree, read
`git diff $(git merge-base <base> HEAD)` (no second ref, so the working tree is included) and the
untracked files.

When the head is not checked out, `git show <head>:<path>` reads a file without a checkout. For
files on disk, add a detached worktree (`git worktree add --detach
<repo-root>/.worktrees/review-<short sha> <head>`, or the repo's own worktree location), never
commit in it, and remove it when the review is done.

Then run `code-stats prep`. It is read-only and prints one JSON manifest. The script is
`code-stats.mjs` in the `scripts/` folder of the sibling skill named `pr-stats`, or
`craft-pr-stats` where skill folders carry a plugin prefix. Call that skill folder
`<pr-stats-dir>`.

```sh
node <pr-stats-dir>/scripts/code-stats.mjs prep --base <base>                        # the current branch's commits
node <pr-stats-dir>/scripts/code-stats.mjs prep --base <merge-base> --head <head>    # --head <ref>
node <pr-stats-dir>/scripts/code-stats.mjs prep --base <merge-base> --worktree       # a dirty tree: commits, uncommitted and untracked changes
```

`<merge-base>` is `git merge-base <base> <head>`. The last two forms compare exactly the two sides
they are given, so passing `<base>` itself would count commits the head does not have.

1. Skip every path in `files.dropped` (generated, vendored, formatting-only).
2. The change is large when `files.kept.length` is more than 15, or the sum of `added + removed`
   over `files.kept` is more than 800. Otherwise review it in one pass. If `prep` fails, review in
   one pass.

## 3. Judge it

With `--engine codex` or `--engine claude`, hand the change over as [[engine-brief]] says.

With `--engine session`, judge it against the rubric below. For a large change:

1. Give each entry of `groups` (`{id, roots, files, lines}`) to its own reviewer sub-agent with the
   rubric, the group's files and the brief. A sub-agent returns findings only
   (`{path, line, title, body}`), runs no script and no `gh`, and posts nothing. `flags` are places
   to look first, not findings.
2. Merge the findings into one array and drop duplicates with the same `path`, `line` and `title`.
3. Make a final pass across the groups for contracts between packages (an export and its callers,
   shared types, config read elsewhere).

### The rubric

![[review-rubric]]

## 4. Report

Name the engine, the base and the head, then list the findings under the rubric's headings, each
with `path:line`, a title and a body. Apply nothing.

When another skill called this one, the report is its input, not the end of the work: go straight on
with that skill's next step.
