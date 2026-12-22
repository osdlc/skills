---
description: "Sweep a whole codebase for real bugs with subagents that find, refute, fix and verify, and open one PR per module. Use to hunt bugs across a repository; for one diff, use a code review."
argument-hint: "[scope-path…] [--bomb] [--report-only] [--reconcile]"
allowed-tools:
  - Bash
  - Read
  - Write
  - Agent
  - Workflow
  - AskUserQuestion
---

# /[[bug-finder]]

Find and fix real bugs across a codebase that one context cannot hold.

Usage:

- /[[bug-finder]] sweeps the whole project.
- /[[bug-finder]] `packages/api lib` restricts the sweep to those paths.
- `--bomb` goes deeper: more scan rounds, higher effort, every territory, two repair rounds.
- `--report-only` stops after validation. No worktrees, commits or PRs.
- `--reconcile` also offers to merge this run's fixes into open PRs that they conflict with.

Scope: defects, meaning a wrong result, a crash, a leak, corrupted state or a broken contract. Not
in scope: style, naming, missing tests or docs, refactoring, or the review of one diff.

Inputs: a git repository with a clean tree, and the project's own check commands. Outputs: a report
of confirmed findings and, after one approval, one PR per module. A sweep starts many agents: tell
the user how many territories there are before you dispatch.

`<scratch>` is a directory outside the repository, such as the session's scratchpad. `<skill-dir>`
is the folder that holds this note.

## Rules

- **The session orchestrates and does not read source.** Subagents do every scan, refutation, fix,
  verification and landing, and return short structured results.
- **A different agent does each step.** The finder never validates its own finding, and the fixer
  never verifies its own fix.
- **Refutation is the default.** A validator tries to kill the finding and lets it stand only when
  it fails. A false finding costs more than a missed one.
- **Reachability and the refuter's severity decide what to fix.** Finders overrate both, so a row
  carries `claimedSeverity` from the finder and `severity` from the refuter.
- **Run a repro where possible, outside the repository.** Scratch files go under `<scratch>`.
- **An agent that fails is not a clean result.** Report the territory as not judged.
- **One push per PR.** Each push is a full CI run.

## Map

```mermaid
flowchart TD
  S1[1 · resolve scope] --> S2[2 · partition] --> S3[3 · scan and validate]
  S3 --> S4{4 · fix which?}
  S4 -- none or report-only --> S9[9 · report and tear down]
  S4 --> S5[5 · create worktrees] --> S6[6 · fix, verify, land]
  S6 --> S7{7 · overlaps an open PR?}
  S7 -- "no, or no --reconcile" --> S9
  S7 -- yes --> S8[8 · reconcile after approval] --> S9
```

## Steps

1. Resolve the scope and the setup.
   - Run `git status --porcelain`. If it prints anything, stop: never stash or commit someone's
     work.
   - Find `<default>`, the branch that `git ls-remote --symref origin HEAD` names, and fetch it.
     With `--report-only`, a remote is not needed.
   - Find the project's setup and check commands in its contributor guide, manifests or CI jobs.
2. Partition the source files from `git ls-files` into territories, as [[territories]] describes,
   and show the user the list.
3. Scan and validate in batches of at most 20 territories, as [[dispatch]] describes. Without
   `--bomb`, stop between batches when the user has seen enough.
4. Report the findings as [[dispatch#Reading a scan result]] describes, ordered by severity. Under
   `--report-only`, go to step 9. Otherwise ask once which territories to fix; by default offer the
   findings with `reachableToday: yes`. This approval covers the commits, pushes and PRs of step 6.
5. For each approved territory, one at a time, create a worktree and run the project's setup in it.
   If the branch or directory exists, an earlier run left it: ask before touching it.
   `git worktree add <scratch>/bug-finder-<id> -b bug-finder/<id> origin/<default>`
6. Fix, verify and land the approved findings, as [[dispatch]] describes. Each territory ends with
   one commit, one push and one PR, or with a reason why nothing landed.
7. Test each branch that landed against the open PRs, as [[territories#Conflicts with open PRs]]
   describes, and put the conflicts in the report. Without `--reconcile`, go to step 9.
8. Show the full reconcile plan and ask once before pushing to anyone's branch and commenting on
   their PR. On approval, dispatch it as [[dispatch]] describes, one push per PR. Leave PRs from
   forks alone and name them.
9. Report, then tear down.
   - Territories scanned, candidates, confirmed, fixed, and the findings skipped, with reasons.
   - Each PR as a link, with its number of fixes. Then the conflicts and anything that needs a
     human.
   - Every territory that hit its round cap, failed or was not reached. A bounded sweep must not
     read as an exhaustive one.
   - Remove the worktree and local branch of each territory that landed nothing, after checking that
     it holds no changes the user would want. Keep those behind open PRs, and say how to remove
     them.

## Failure modes

- **No confirmed findings:** common on a healthy territory. Report the coverage and open nothing.
- **Refuters failed (rate limit, outage):** the candidates come back as `unvalidated`. Put them in
  the territory's `candidates` and run step 3 again; it validates them without a new scan. Add what
  that run confirms to the findings confirmed before.
- **Checks already fail on the default branch:** the fix still lands, and the PR says so. Do not fix
  unrelated failures.
- **A merge in step 8 is incompatible:** the agent pushes nothing and returns `needsHuman`. Pass it
  on word for word and do not retry.

## Grading

- Every reported finding was judged by an agent that did not find it.
- Every landed fix has a test that was seen to fail with the fix reverted, or a stated reason why
  not.
- The report separates "scanned and clean" from "not scanned" and "not validated".
- Nothing was pushed to a branch this run did not create without the approval of step 8.

## Test environment

In a scratch repository, commit a small module with one planted bug that a caller reaches, one that
no caller can reach, and one odd-looking line that is correct. With `--report-only`, the first comes
back as `reachableToday: yes`, the correct line does not come back, and `git status --porcelain` is
empty.
