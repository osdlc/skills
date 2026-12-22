---
description: 'Remove the branch and worktree a session worked in, but only after proving that the work landed, squash merges included. Use for "clean up", "we''re done here" or "is this safe to delete".'
argument-hint: "[<branch>] [--dry-run] [--keep-branch]"
allowed-tools:
  - Bash
---

# /[[session-cleanup]]

Usage:

- /[[session-cleanup]] cleans up the current branch and its worktree.
- /[[session-cleanup]] `<branch>` cleans up a named branch, for when the session left its worktree.
- `--dry-run` runs every check and prints the deletions without doing them.
- `--keep-branch` removes the worktree and keeps the local and remote branch, landed or not.

Scope: one branch, with its worktree and its remote copy. It never commits, pushes work, merges or
deletes work that has not landed. Not in scope: a sweep of old branches, which is /[[branch-sweep]].

Inputs: a git repository with a remote. Output: the branch and worktree gone, or a report of what
has not landed, with nothing changed.

**There is no override.** A worktree left behind costs disk, and a deleted branch can hold the only
copy of the work. When a check cannot run, that is a failed check.

## Map

```mermaid
flowchart TD
  S1[1 · find the branch] --> S2[2 · fetch] --> S3{3 · anything only here?}
  S3 -- yes --> B[BLOCKED · report, change nothing]
  S3 -- no --> S4{4 · landed, no open PR?}
  S3 -- keep-branch --> S5
  S4 -- no --> B
  S4 -- yes --> S5{5 · dry run?}
  S5 -- yes --> D[print the commands]
  S5 -- no --> S6[6 · remove] --> S7[7 · verify and report]
```

## Steps

Quote every value, because branch names can hold shell characters.

1. Find what to clean up.
   - `<branch>`: the argument, else `git branch --show-current`. Stop if it is empty (detached
     HEAD).
   - `<main>`: the first entry of `git worktree list --porcelain`.
   - `<worktree>`: the entry whose `branch` is `refs/heads/<branch>`. Never guess a path from the
     branch name. When it is `<main>`, there is no separate worktree to remove.
   - `<remote>`: `git config branch.<branch>.remote`, else `origin`. Read `.` as `origin`.
   - `<default>`: the branch that `git ls-remote --symref <remote> HEAD` names. Stop if it is
     `<branch>`.
   - With neither a branch nor a worktree, stop: `SESSION-CLEANUP-NOTHING-TO-DO`.
2. Run `git fetch --prune <remote>`, then record two commits.
   - `<tip>`: `git rev-parse --verify --quiet refs/heads/<branch>`.
   - `<remote-tip>`: `git rev-parse --verify --quiet refs/remotes/<remote>/<branch>`. A non-zero
     exit means that there is no remote copy, so skip what concerns it.
3. Run the checks in [[only-here]]. Any hit blocks. With `--keep-branch`, go on to step 5.
4. Prove that `<tip>` landed, and `<remote-tip>` too when it differs. One proof is enough for each.
   - **Merged:** `git merge-base --is-ancestor <sha> refs/remotes/<remote>/<default>` exits 0.
   - **Squashed or rebased:** the code host shows a merged pull request into `<default>` whose head
     commit is `<sha>`, or a commit that has `<sha>` as an ancestor. With GitHub:
     `gh pr list --head <branch> --state all --json number,url,state,baseRefName,headRefOid`.
   - Neither blocks as `unmerged`. `git branch --merged` and an empty diff are not proof.
   - An open pull request in that list blocks as `open-pr`, even when a proof holds, because
     deleting the remote branch closes it. If the list cannot be read, keep the remote branch and
     say so.
5. Under `--dry-run`, print the step 6 commands with their values, end with
   `SESSION-CLEANUP-DRY-RUN ok`, and stop.
6. Run these from `<main>`, not from the worktree. Stop at the first one that fails.
   - `git -C <main> worktree remove <worktree>`, without `--force`. When `<main>` is on the branch,
     run `git -C <main> switch <default>` instead, or
     `git -C <main> switch --detach refs/remotes/<remote>/<default>` if another worktree holds it.
   - With `--keep-branch`, go to step 7.
   - `git -C <main> update-ref -d refs/heads/<branch> <tip>`. It refuses when the branch moved since
     step 2. Then `git -C <main> config --remove-section branch.<branch>`, which may fail because
     there is none.
   - When there is a remote copy:
     `git -C <main> push --force-with-lease=refs/heads/<branch>:<remote-tip> <remote> :refs/heads/<branch>`.
     The lease makes it refuse when someone pushed since step 2.
7. Check with `git -C <main>` and `worktree list`, `branch --list <branch>` and
   `ls-remote --heads <remote> refs/heads/<branch>`. Report `<tip>` too: `git branch <branch> <tip>`
   restores the branch while git still holds the commit.

## Markers

End with one line:

- `SESSION-CLEANUP-DONE branch=<deleted|kept> worktree=<removed|absent> remote=<deleted|kept|absent>`
- `SESSION-CLEANUP-DRY-RUN ok` or `SESSION-CLEANUP-NOTHING-TO-DO`.
- `SESSION-CLEANUP-BLOCKED reason=<uncommitted|hidden-edits|local-files|in-use|submodules|detached-commits|unmerged|open-pr>`.
  Before it, list the files, commits (`git log --oneline refs/remotes/<remote>/<default>..<branch>`)
  or pull request, and what would land them.
- `SESSION-CLEANUP-PARTIAL failed="<command>"`, with what was and was not removed.
- `SESSION-CLEANUP-ERROR reason="<why>"` when a check could not run. Nothing was changed.

If another tool or skill owns the branch, such as a task tracker that closes tasks on cleanup, use
that one instead.

## Grading

- No branch was deleted without a proof from step 4 for that exact commit.
- No bare `--force`, `git branch -D`, `git clean` or `rm` ran.
- After a block or a dry run, `git status`, the branches and the worktrees are as they were.

## Test environment

A scratch bare repository as the remote, and a clone with one worktree per case. These end in
`SESSION-CLEANUP-DONE`: merged, and merged with no remote copy. These block:

- squash-merged, with no code host to prove it;
- one unpushed commit, one untracked file, or an ignored `.env`;
- an edit to a file marked `git update-index --skip-worktree`;
- a rebase that stopped halfway, with the branch given by name.
