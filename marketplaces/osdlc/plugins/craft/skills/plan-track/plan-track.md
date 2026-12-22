---
description: Track an ad hoc plan as a markdown checklist with a Mermaid graph colored by state, updated as steps move. Use to plan and track multi-step work, or as /loop /plan-track.
allowed-tools:
- Read
- Edit
- Glob
- Grep
- Bash
- AskUserQuestion
---

# /[[plan-track]]

Usage:

- /[[plan-track]] `<goal>` starts a plan: break the goal into steps with the user.
- /[[plan-track]] `<file> [--id <id>]` resumes or updates an existing block.
- /[[plan-track]] `--refresh [<file>] [--id <id>]` re-renders and reports, nothing more.
- /[[plan-track]] with no arguments is a refresh. `/loop /[[plan-track]]` runs it each tick.

Scope: one plan's steps, their states and the graph drawn from them. Not in scope: doing the
steps, issue trackers, and any project-specific planning format.

Inputs: a goal, or a file holding a plan-track block. Output: the block in that file, its list
current and its graph and summary regenerated; the rest of the file untouched.

## The block

- The plan is one block between `<!-- plan-track:begin id=<id> -->` and
  `<!-- plan-track:end id=<id> -->`. A file can hold several blocks.
- The list is the source of truth. One line per step:
  `- [ ] <step id> <text> (after: <id>, <id>) #doing`. `(after: …)` and the tag are optional.
- The id is the first word: letters, digits, `.`, `-` or `_`, starting with a letter or digit and
  holding at least one digit (`t1`, `t3a`, `db-2`). `check` flags a first word that is not one.
- State: `[x]` is done, `#doing` or `#blocked` on an unchecked line, otherwise todo.
- A step may have sub-steps one level deep, indented under it. Keep the list flat unless a step
  clearly splits.
- The graph and summary sit between `<!-- plan-track:graph:begin -->` and
  `<!-- plan-track:graph:end -->`. They are generated; never edit them by hand.

## Commands

Run `node <skill-dir>/scripts/plan.mjs <command> <file>`, adding `--id <id>` when the file holds more than
one block. Put `--` before the step id when the step text starts with a dash. `node scripts/plan.mjs --help`
prints the usage and exit codes.

- `init <file> --id <id>` appends an empty block, creating the file if needed.
- `add <file> <step> "<text>" [--after a,b] [--under <step>]` adds a step and re-renders.
- `set <file> <step> <todo|doing|done|blocked>` changes one step's state and re-renders.
- `render <file>` regenerates the graph and summary from the list. A second run changes nothing.
- `check <file>` reports bad or duplicate ids, unknown `after:` ids, cycles and over-deep nesting.
- `status <file>` prints the steps, their states and which are next, as JSON.
- `list <file>...` prints each real block (markers inside code fences are ignored): file, id and
  summary.

## Map

```mermaid
flowchart TD
  S1{1 · which invocation?} -- goal --> S2[2 · search for homes]
  S1 -- file --> S5
  S1 -- refresh or nothing --> S7
  S2 --> S3[3 · ask where the plan lives]
  S3 --> S4[4 · init and add the steps]
  S4 --> S5[5 · check and render]
  S5 --> S6[6 · set each state as work moves]
  S6 --> S5
  S7[7 · find the block] --> S8[8 · render and report changes]
  S8 --> S9{9 · all done?}
  S9 -- no --> S7
  S9 -- yes --> E[stop the loop]
```

## Steps

1. Read the invocation. A goal goes to step 2, a file goes to step 5, and `--refresh` or no
   arguments goes to step 7.
2. Before asking, grep for files holding `plan-track:begin` and run `list` on them, which skips
   examples inside code fences. Then look at planning docs, design notes, READMEs and milestone or
   task markdown that match the goal.
3. Ask the user where the plan lives with AskUserQuestion. Offer to resume a block that matches
   the goal, the best two or three files, and "new file" (default `PLAN.md` at the repo root, or a
   path they give).
4. For a new plan, run `init` with a short id taken from the goal. Agree the steps with the user,
   then `add` each one with its `--after` ids.
5. Run `check` and fix every problem it reports in the list. Run `render` and show the user the
   summary line it prints.
6. While working, run `set <step> doing` when you start a step, `set <step> done` when you finish
   it, and `set <step> blocked` when you are stuck. Run `render` after any hand edit to the list.
7. On a refresh tick without a file, find the block as in step 2. Use the only one, or ask when
   there are several.
8. Run `render`, then `status`, and report steps newly done, newly blocked and now next against the
   previous tick's `status` output in this conversation. The first tick, or one after the context
   was lost, reports the current state only.
9. When every step is done, say so and stop the loop. Otherwise let `/loop` pace the next tick.

## Grading

- The block sits between its own markers, and nothing outside them changed.
- Every step line has an id, and `check` exits 0.
- The graph has one node per step, colored by its state, and one edge per `after:` id.
- Running `render` twice leaves the file unchanged.
- Each state change made during the work was made with `set` at the time it happened.
- A refresh report names the newly done, newly blocked and next steps, and the loop stops when
  every step is done.

## Test environment

Copy the skill folder somewhere outside any repo. Write a scratch markdown file with a heading and
some prose, run `init`, `add` a few steps with `--after`, `set` some states, then `render` and
`check`. Read the file: the prose is unchanged, the list matches the commands, and the Mermaid
block renders in a markdown preview. `tests/plan.test.mjs` covers the script (`bun test`).
