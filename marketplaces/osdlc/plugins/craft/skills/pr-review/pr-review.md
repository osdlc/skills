---
description: Review pull requests with code-review and post one GitHub review on each; on new commits, review only the delta. Without a PR, reviews the branch and posts nothing. Suits /loop /pr-review.
allowed-tools:
- Bash
- Read
- Agent
- Skill
---

# pr-review — review a set of pull requests

Usage:

- /[[pr-review]] `<pr> ... [--engine session|codex|claude] [--mode ask|auto] [--page]`
- /[[pr-review]] `[--branch <name>] [--base <ref>] [--engine session|codex|claude]`

Target:

- None: the branch checked out in the current directory, against the upstream default branch.
- `--branch <name>`: that branch, against the upstream default branch.
- `--base <ref>`: a different base, for a branch target.
- `<pr>`: a bare number (`123`) for the current repo, or a full PR URL for any repo. Several may be
  given. To review the PR of the current branch, pass its number.

Options:

- `--engine`: who judges the change, passed on to /[[code-review]]. Default `session`.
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
a thread. Answering review comments is /[[pr-respond]]'s job.

The review itself is /[[code-review]]: it reads the change, holds the rubric and returns the
findings. This skill adds the GitHub side: the claim, the delta since the last review, the posted
review and the state.

## Map

- Branch target: run /[[code-review]] `[<base>] [--head <name>] [--engine <engine>]` with `--base` as
  `<base>` and `--branch` as `--head`, each only when given. Its report is the output. Stop there.
- PR target: 1 Resolve, 2 Decide, 3 Claim, 4 Review (full or delta), 5 Post, 6 Report. Each PR runs
  the steps on its own.

## 1. Resolve the PRs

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

## 2. Decide

Every review this skill posts ends with a marker line:

```text
<!-- pr-review: head=<full sha> base=<full sha> mode=<ask|auto> -->
```

Among our own reviews that carry the marker (/[[pr-respond]] posts reviews without one; skip those), take the latest by `submittedAt`. Its values are `last` and
`last_base`. It may carry more `key=value` pairs; read only `head` and `base`.

- No marker: claim, then a full review.
- `last == head`: nothing changed. `--mode auto` reports `REVIEW=unchanged` and stops. `--mode ask`
  says when the last review was posted and asks whether to review again. Yes is a claim and a full
  review; no is `REVIEW=skipped`.
- `last != head`: claim, then a delta review ([[pr-delta]]).

Base movement alone changes nothing: the changeset is the head branch's commits.

## 3. Claim

Claim the PR, then read and rebuild its index, as [[pr-state]] says. Stop for this PR on any outcome
there that says to stop. The findings from the final `read` are the prior findings: give the open
ones and the declined ones with their reasons to whoever judges the change.

## 4. Review

Run /[[code-review]] `<base> --head <head> --engine <engine>` with the full shas from step 1 and this
brief:

- The PR's title, description and discussion, so the change is judged against what it promises.
- The prior findings from step 3. A `declined` one is not raised again unless its code changed.
- For a delta review, what [[pr-delta]] says to judge and report.

If the skill cannot be invoked by name, read `SKILL.md` in the sibling skill folder named
`code-review` (`craft-code-review` where skill folders carry a plugin prefix) and follow it.

Turn its report into findings of `{path, line, title, body}` and carry on with step 5. Its report is
a draft for posting, not the result of this skill.

## 5. Post

Record the findings, post one review, answer the findings the delta confirmed fixed, and release the
claim, as [[pr-post]] says.

## 6. Report

Open with the identity rows and `Mode` ([[pr-post]]), once for the pass. Then one line per PR, so a
loop can read it without parsing prose:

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
