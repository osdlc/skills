---
description: "Sort every branch and worktree of a repository into landed, in use, worth keeping and dead, then delete what the user approves. Use when branches or worktrees have piled up."
argument-hint: "[--local | --remote] [--report-only]"
allowed-tools:
  - Bash
  - Agent
  - AskUserQuestion
---

# /[[branch-sweep]]

Usage:

- /[[branch-sweep]] looks at every local branch, remote branch and worktree.
- `--local` or `--remote` looks at and deletes on one side only. A worktree counts as local.
- `--report-only` stops after the report.

Scope: finding out what each old branch holds, and removing the dead ones. Not in scope: the branch
of the current session, which is /[[session-cleanup]], and merging or finishing work.

Inputs: a clone with a remote, and the code host's list of pull requests. Outputs: a report that
sorts every branch with its evidence, and the approved branches and worktrees removed.

## Rules

- **Judge against the remote's default branch**, freshly fetched, never the local copy.
- **A subagent's verdict is a claim.** Check its evidence yourself before you propose a deletion.
- **Other people's branches are theirs.** Propose a remote branch for deletion only when it landed
  or its last commits are by the user. List the rest by author.
- **Delete by commit.** Every deletion names the commit that was judged, so it refuses when the
  branch moved.

## Map

```mermaid
flowchart TD
  S1[1 · fetch] --> S2[2 · list] --> S3{3 · sort}
  S3 -- unclear --> S4[4 · review by subagents] --> S5[5 · check the evidence] --> S6
  S3 --> S6[6 · report]
  S6 -- report-only --> E[stop]
  S6 --> S7{7 · approved?} -- yes --> S8[8 · remove] --> S9[9 · report what went]
```

## Steps

1. Run `git fetch --prune origin`. Find `<default>` with `git ls-remote --symref origin HEAD`.
2. List what there is, into files in a scratch directory outside the repository.
   - `git for-each-ref --format='%(refname) %(objectname) %(committerdate:short) %(authorname)' refs/heads refs/remotes/origin`
   - `git worktree list --porcelain`. An entry marked `prunable` has lost its folder: propose
     `git worktree prune`. For a detached one, treat its `HEAD` as a branch with no name.
   - The pull requests, with GitHub:
     `gh pr list --state all --limit 1000 --json number,state,headRefName,headRefOid,baseRefName`.
     If the list is as long as the limit, raise it. If it cannot be read, say so and propose no
     remote branch: deleting one closes its open pull request.
3. Sort each branch by the first line that fits. Judge a local branch and its remote copy apart when
   their commits differ.
   - **Protected:** `<default>`; a branch that the host protects
     (`gh api 'repos/{owner}/{repo}/branches?protected=true' --paginate --jq '.[].name'`); one whose
     name looks like a release (`release/*`, `v1.x`); and the branches checked out in the main
     checkout and in the worktree that you run in.
   - **In use:** the head or the base of an open pull request, one that an open pull request's
     branch contains, or checked out in a worktree with a hit in [[worktree-checks]].
   - **Landed:** an ancestor of `origin/<default>`; or a merged pull request into it has this exact
     commit, or one that has it as an ancestor, as its head; or it has no merge commits
     (`git rev-list --count --merges origin/<default>..<commit>` is 0) and every line of
     `git cherry origin/<default> <commit>` starts with `-`.
   - **Unclear:** all others. A merged pull request with later commits on the branch is unclear.
4. Give the unclear ones to read-only subagents, a few branches each. They check out nothing. Each
   returns, per branch: what it holds, why its pull request closed, whether `origin/<default>` has
   the change in another form with `path:line`, and one verdict: `landed`, `superseded`,
   `worth keeping`, `dead` or `unsure`.
5. Open the evidence of each `landed`, `superseded` and `dead` verdict. Without evidence that holds
   up, it is `unsure`.
6. Report the groups with counts, and one line per branch: name, commit, age, author, evidence. Put
   work worth keeping first, with what would finish it. Stop here under `--report-only`.
7. Ask which groups to delete, and take exceptions by name. Landed branches can go as one group. For
   branches that did not land, name each one in the question, and offer to save them first:
   `git bundle create <file> <branch>... --not origin/<default>`, to a place the user picks.
8. List the open pull requests again, and drop any branch that now has one. Then remove the approved
   ones from the main checkout, one at a time, and stop on the first surprise.
   - A worktree: run [[worktree-checks]] again, then `git worktree remove <path>`, without
     `--force`.
   - A local branch: `git update-ref -d refs/heads/<branch> <commit>`, then
     `git config --remove-section branch.<branch>`, which may fail because there is none.
   - A remote branch:
     `git push --force-with-lease=refs/heads/<branch>:<commit> origin :refs/heads/<branch>`.
9. List the branches again. Report what went, with the commit of each so that it can be restored,
   what stayed and why, and where the bundle is.

## Grading

- Every branch is in one group, and each deleted one has evidence that names a commit.
- Nothing unlanded was deleted without the user approving it by name.
- No head or base of an open pull request was deleted.
- The report lists the commit of every deleted branch.

## Test environment

A scratch bare remote and a clone with five branches: merged, cherry-picked, one with a unique
commit, one checked out in a worktree with only an ignored `.env` file, and one whose only unlanded
commit is a merge with new content. Without a code host, step 2 has no pull requests, so only the
first two may count as landed.
