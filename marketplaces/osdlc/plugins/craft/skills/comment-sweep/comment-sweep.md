---
description: "Sweep a codebase's comments for accuracy first and length second, then verify what was removed and what was written. Use for stale comments, dead path citations or verbose headers at scale."
argument-hint: "[scope-path…] [--report-only] [--min-lines 4]"
allowed-tools:
  - Bash
  - Read
  - Edit
  - Glob
  - Grep
  - Agent
  - Workflow
  - AskUserQuestion
---

# /[[comment-sweep]]

Make a codebase's comments true. Shorter is a side effect, not the goal.

Usage:

- /[[comment-sweep]] sweeps the whole project.
- /[[comment-sweep]] `packages apps/web` restricts the sweep to those paths.
- /[[comment-sweep]] `--report-only` finds and reports, and writes nothing.

Scope: comments in source files (not README files or guides), across a tree too big for one context.
Not in scope: the comments of one diff or module, which is /[[comment-review]]; formatting; bugs in
the code.

Inputs: a git repository with a clean tree. Outputs: edited comments in the working tree (none under
`--report-only`), and a report of what was wrong, removed, kept and restored.

Run the script with `node <skill-dir>/scripts/sweep.mjs`, called `<sweep>` below. `<skill-dir>` is
the folder that holds this note.

## Rules

- **Accuracy is the goal.** Never set a line-reduction target. Most comment lines carry something
  the code does not say, and a sweep that promises a big number deletes knowledge.
- **When unsure, keep.** A line kept by mistake costs a line. A constraint deleted by mistake costs
  an outage.
- **Declining is a result.** A file read and left alone is a success, and the report counts it.
- **One owner per file.** Two agents that edit one file lose one agent's work. `<sweep> scan` makes
  the shards disjoint, so never regroup them.

## Map

```mermaid
flowchart TD
  S1[1 · check the tree] --> S2[2 · agree exclusions] --> S3[3 · scan and shard]
  S3 --> S4[4 · sweep each shard]
  S4 -- report-only --> S8[8 · report]
  S4 --> S5{5 · gate passes?}
  S5 -- no --> F[5 · restore the code] --> S5
  S5 -- yes --> S6[6 · confirm both reviews ran] --> S7[7 · project checks] --> S8
```

## Steps

1. Run `git status --porcelain`. If it prints anything, stop and report: the sweep must not mix with
   someone's work. Record `<base>`, the output of `git rev-parse HEAD`.
2. List what stays out of scope, with a reason for each, and get the user's agreement. Look for:
   - Historical records: decision records, changelogs, closed plans.
   - Fixtures, golden files and snapshots.
   - Generated and vendored code.
   - Files whose exact bytes a test or check asserts.
3. Run `<sweep> scan [--min-lines <n>] [--exclude '<regex>']... <scope> > <scratch>/manifest.json`,
   with `<scratch>` outside the repository. Tell the user the `totals` and the shard count.
4. Sweep each shard with a fresh agent, in one of two ways. With few shards, do it inline instead.
   - **With a Workflow tool:** run `<skill-dir>/scripts/sweep.workflow.js` with
     `{ shards, rubric: <verbatim text of references/rubric.md>, repoRoot, base: <base>, reportOnly }`.
     It runs the sweep and both reviews of step 6.
   - **Without one:** give one subagent per shard its files with their line ranges and the path of
     [[rubric]], and tell it to edit no other file. Under `--report-only` tell it to edit nothing.
5. Run `<sweep> gate <base>`, not in a pipe, so its exit code counts. It compares the code of each
   changed file with its comments taken out. On `COMMENT-ONLY-VIOLATION`, open every line it names:
   - Changed code, a directive, or a file that no shard owns: restore it and run the gate again.
   - A docstring, or a comment that the gate misread: check the edit by hand, and list it in the
     report as checked by hand.
6. Take the edited files from `git diff --name-only <base>`, not from what the agents report.
   Confirm that both reviews ran on each, by an agent that did not sweep it. Run any that are
   missing, then run the gate again.
   - **Removals:** find removed lines that held a constraint, coupling, failure mode or measured
     number that survives nowhere, and put the fact back.
   - **Claims:** take each added line that asserts a path, a count, a "must" or a return value,
     check it against the code, and correct it when false.
7. Run the project's own checks. A failure here means the sweep touched something the build reads.
8. Report. Leave the changes uncommitted unless the user asked for commits; then commit by area.
   - Claims corrected: what the comment said and what is true.
   - Files read and left alone, and files no agent reached.
   - Facts restored and false claims fixed by the reviews.
   - Lines removed and added, from `git diff --shortstat <base>`, and the edits checked by hand.

End with `COMMENT-SWEEP-DONE files=<n> removed=<n> added=<n> corrected=<n> declined=<n>`, or
`COMMENT-SWEEP-ERROR reason="<why>"` if a step could not finish.

## Grading

- The gate's last run printed `COMMENT-ONLY-OK`, or the report lists each line that was checked by
  hand and why it is not code.
- Every edited file had a removal review and a claim review.
- The report counts the files left alone and names every shard that returned nothing.
- Under `--report-only`, `git status --porcelain` is empty.

## Test environment

In a scratch repository, commit a source file with a wrong comment of four or more lines, a correct
one that states a limit, and one that restates its code. After a run the first is corrected, the
second is kept, the third is gone, and `<sweep> gate` passes.
