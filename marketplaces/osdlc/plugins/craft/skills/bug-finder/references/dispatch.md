# Dispatching the bug-finder agents

The three scripts in `<skill-dir>/scripts/` are Workflow definitions: they hold the prompts, the
result schemas and the control flow. Pass them by path.

## Contents

- **With a Workflow tool:** the arguments and result of each script.
- **Without one:** how to run the same prompts with subagents.
- **Reading a scan result:** what each field means and what to say about it.

## With a Workflow tool

### Scan and validate (`scan.workflow.js`)

```text
args: {
  territories: [ … one batch: { id, name, paths, note, known, candidates } … ],
  mode: "normal" | "bomb", scratchDir: "<scratch>"
}
```

Per territory, three agents read at three altitudes (inside a function, inside the module, across
its boundary) and loop until a round finds nothing new or the cap is reached: 2 rounds, or 4 in
`bomb`. Then one skeptic judges each candidate. Result:
`{ mode, territories: [{ id, name, paths, scanned, confirmed, unvalidated, scanFailed, partial }] }`.

`bomb` buys depth, not more votes. In a past sweep a second skeptic removed about 2% of findings,
while the reachability rating removed about 30%.

### Fix, verify and land (`fix.workflow.js`)

```text
args: {
  territories: [ … approved, each with id, name, paths, worktree, branch, findings … ],
  mode, checks: "<the project's check commands>", baseBranch: "<default>", scratchDir: "<scratch>"
}
```

`findings` holds only the approved ones. Per territory: a fix agent makes the smallest change, with
a test that fails first; a fresh agent verifies each fix with its test, looks for regressions and
runs the checks; a repair round follows when something is open; a land agent reverts what did not
verify, then commits, pushes and opens the PR. Nothing lands when the checks fail because of the
change, or when the diff leaves `paths`. Result:
`{ landed: [{ id, branch, landed, prUrl, reason }] }`, or `{ error }` without a `baseBranch`.

### Reconcile (`reconcile.workflow.js`)

```text
args: {
  plan: [{ prNumber, headRef, title, conflictsWith: [{ branch, files: [ … ] }] }],
  repoRoot, checks, scratchDir: "<scratch>"
}
```

One plan entry per PR, naming every branch it conflicts with. Each agent merges them all, keeps both
intents, runs the checks and pushes once. Result:
`{ reconciled: [{ prNumber, pushed, summary, needsHuman }] }`. A PR that is missing from it had its
agent fail: check that nothing was pushed.

## Without one

Read the script once and follow it by hand: build each prompt with the script's own prompt function,
dispatch it as a subagent, and ask for the fields its schema names. Keep these properties:

- Give the validator the finding only, not the finder's reasoning transcript.
- Never let one agent do two roles for the same finding.
- Pass each round the titles already found, so that it looks somewhere new.
- Keep the results in `<scratch>`, one file per territory, so that a lost session can go on.

## Reading a scan result

- `confirmed` holds the findings that survived. Rank by `severity`, which is the skeptic's.
- `unvalidated` holds candidates whose skeptic failed. Report their count first. Zero confirmed with
  many unvalidated means that validation did not run, not that there are no bugs.
- `scanFailed: true` means that a whole round failed, and `partial: true` that some agents did.
  Either way the territory was only partly read: never report it as clean.
- `scanned` is the number of candidates. Say how many were found and how many survived.
- The log names each territory that reached its round cap: its coverage is incomplete.
