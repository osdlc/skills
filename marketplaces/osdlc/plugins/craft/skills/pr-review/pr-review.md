---
description: Review a branch or pull requests for correctness bugs against the shared rubric; on a PR, post one GitHub review and review only the delta on new commits. Suits /loop /pr-review.
allowed-tools:
- Bash
- Read
- Agent
---

# pr-review — review a branch or a set of pull requests

Usage:

```text
/[[pr-review]] [<pr> ... | --branch <name>] [--base <ref>] [--engine session|codex|claude] [--mode ask|auto] [--page]
```

Target:

- None: the branch checked out in the current directory, against the upstream default branch.
- `--branch <name>`: that branch, against the upstream default branch.
- `--base <ref>`: a different base, for a branch target.
- `<pr>`: a bare number (`123`) for the current repo, or a full PR URL for any repo. Several may be
  given. To review the PR of the current branch, pass its number.

Options:

- `--engine session` (default): review in this session.
- `--engine codex` or `--engine claude`: a headless external agent reviews;
  [[engine-brief]] says how.
- `--mode ask` (default, PR targets): ask before a repeat review and before posting.
- `--mode auto` (PR targets): never ask. Nothing new means no review; a draft is posted at once.
  This is the mode for a loop.
- `--page` (PR targets, `--mode ask` only): show the draft on a parley page and post what the
  reviewer approves there. [[parley-page]] has the page.

Output:

- Branch target: findings in the chat. No state, no post.
- PR target: one GitHub review per PR, and an index on the ref `refs/pr-review/<number>`
  ([[pr-state]]).

This skill never edits, commits or pushes, never merges, closes or approves a PR, and never resolves
a thread. Answering review comments is `pr-respond`'s job.

## Map

- Branch target: 1 Resolve, 4 Review, 6 Report.
- PR target: 1 Resolve, 2 Decide, 3 Claim, 4 Review (full or delta), 5 Post, 6 Report. Each PR runs
  the steps on its own.

## 1. Resolve the target

Branch target:

1. `git fetch origin`. The base is `--base`, or the remote-tracking default branch:
   `git symbolic-ref refs/remotes/origin/HEAD --short` (such as `origin/main`), falling back to
   `origin/main`. Never use the local default branch; it may be behind origin.
2. The head is `--branch <name>`, or `HEAD` of the current directory. Use `origin/<name>` when no
   local branch `<name>` exists. Run every command from the directory the person is in.
3. On the default branch (its name with `origin/` stripped) with a clean tree, say there is nothing
   to review and stop. On the current branch with uncommitted changes, review the commits and the
   changes as one change: the "dirty branch" lines in step 4.

PR target:

1. Record the pass identity once, as [[agent-work-signature]] says, with `--require-actor`. A review
   by the `actor` login is ours. If the script exits 3, report the `gh` failure and stop the pass:
   without a login, our own reviews look foreign and every PR would be reviewed again.
2. For each PR, fetch one snapshot:

   ```sh
   gh pr view <pr> -R <owner>/<repo> --json number,url,title,body,state,isDraft,author,headRefName,headRefOid,baseRefName,headRepositoryOwner,reviews,comments
   ```

3. Every `gh` call that takes a PR passes `-R <owner>/<repo>` (or the full URL), because the working
   directory may be a clone of another repository.
4. `head` is `headRefOid`. `base` is `git merge-base <head> origin/<baseRefName>`, after
   `git fetch origin <headRefName> <baseRefName>` (for a fork,
   `git fetch origin pull/<number>/head`). Use full 40-character shas everywhere.
5. A `MERGED` or `CLOSED` PR gets `REVIEW=closed`, an `archive` of its ref ([[pr-state]]), and no
   other work. A draft PR is reviewed like any other.

## 2. Decide (PR target)

Every review this skill posts ends with a marker line:

```text
<!-- pr-review: head=<full sha> base=<full sha> mode=<ask|auto> -->
```

Among our own reviews that carry the marker (`pr-respond` posts
reviews without one; skip those), take the latest by `submittedAt`. Its values are `last` and
`last_base`. It may carry more `key=value` pairs; read only `head` and `base`.

- No marker: claim, then a full review.
- `last == head`: nothing changed. `--mode auto` reports `REVIEW=unchanged` and stops. `--mode ask`
  says when the last review was posted and asks whether to review again. Yes is a claim and a full
  review; no is `REVIEW=skipped`.
- `last != head`: claim, then a delta review ([[pr-delta]]).

Base movement alone changes nothing: the changeset is the head branch's commits.

## 3. Claim (PR target)

Claim the PR, then read and rebuild its index, as [[pr-state]] says. Stop for this PR on any outcome
there that says to stop. The findings from the final `read` are the prior findings: give the open
ones and the declined ones with their reasons to whoever judges the change.

## 4. Review

1. Get the commits within reach. `git show <sha>:<path>` and `git diff` need no checkout. For files
   on disk, add a detached worktree at `head` (`git worktree add --detach
   <repo-root>/.worktrees/review-<number> <head>`, or the repo's own worktree location), never
   commit in it, and remove it when the pass is done.
2. Read the change (`git diff <base>...<head>`, `git log <base>..<head>`) and, for a PR, its
   description and discussion. For a dirty branch, read `git diff $(git merge-base <base> HEAD)`
   (no second ref, so the working tree is included) and the untracked files from
   `git ls-files --others --exclude-standard`. For a delta review, follow [[pr-delta]] here.
3. Prepare the change with `code-stats prep` (below).
4. Judge it: with `--engine session`, against the rubric below; otherwise, through
   [[engine-brief]].

### Prepare the change

`code-stats prep` is read-only and prints one JSON manifest. The script is `code-stats.mjs` in the
sibling skill folder named `pr-stats`, or `craft-pr-stats` where skill folders carry a plugin
prefix. Call it `<pr-stats-dir>`.

```sh
node <pr-stats-dir>/code-stats.mjs prep <number>                     # a pull request
node <pr-stats-dir>/code-stats.mjs prep --base <base>                # the current branch's commits
node <pr-stats-dir>/code-stats.mjs prep --base <merge-base> --head <head>   # --branch <name>
node <pr-stats-dir>/code-stats.mjs prep --base <base> --worktree     # a dirty branch: commits, uncommitted and untracked changes
```

`--base` alone diffs against `HEAD`. With `--worktree`, `--base` is the merge base of `<base>` and
`HEAD`, diffed against the working tree. For `--branch`, `--base` and `--head` are a plain range, so
pass `<merge-base>` = `git merge-base <base> <head>`, not `<base>` itself.

1. Skip every path in `files.dropped` (generated, vendored, formatting-only).
2. The change is large when `files.kept.length` is more than 15, or the sum of `added + removed`
   over `files.kept` is more than 800. Otherwise review it in one pass. If `prep` fails, review in
   one pass.
3. For a large change in this session, give each entry of `groups` (`{id, roots, files, lines}`) to
   its own reviewer sub-agent with the rubric, the group's files and the prior findings. A
   sub-agent returns findings only (`{path, line, title, body}`), runs no script and no `gh`, and
   posts nothing. `flags` are places to look first, not findings.
4. Merge the findings into one array and drop duplicates with the same `path`, `line` and `title`.
5. Make a final pass across the groups for contracts between packages (an export and its callers,
   shared types, config read elsewhere).

### The rubric

![[review-rubric]]

## 5. Post (PR target)

Record the findings, post one review, answer the findings the delta confirmed fixed, and release the
claim, as [[pr-post]] says.

## 6. Report

Branch target: name the engine, the base and the head, then the findings under the rubric's
headings, each with `path:line`. Apply nothing.

PR target: open with the identity rows and `Mode` ([[pr-post]]), once for the pass. Then one line
per PR, so a loop can read it without parsing prose:

```text
[#123](<url>) STATE=<open|draft|merged|closed> REVIEW=<full|delta|unchanged|skipped|claimed|closed> HEAD=<short sha> SINCE=<short sha|none> FINDINGS=<n> POSTED=<yes|no>
```

- `unchanged`: `head` matched the marker and `--mode auto` stopped. `skipped`: the person declined a
  repeat review. `claimed`: another session holds the PR or posted first; name the owner.
  `closed`: merged or closed, not reviewed.
- `SINCE` is the commit the last review covered, or `none`.
- `POSTED=no` with findings means the person declined to post; print the draft below the line.

Below the lines, add at most a few sentences on what a person must decide: a verdict of changes
required, or a delta review that fell back to a full review. When nothing needs a person, say so in
one line. When the person named a merged or closed PR, say it was not reviewed.
