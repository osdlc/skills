---
description: "Check a library and its twin in another language for parity: API, shared suite, a differential probe and docs, then fix the gaps the user picks. Use for \"survey <family>\" or \"bring <family> to parity\"."
argument-hint: "<family>"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - Agent
---

# /[[conformance-survey]]

Usage:

- /[[conformance-survey]] `<family>` surveys the family and, once the user picks a scope, fixes it.

Scope: one family, two implementations that must behave the same. Its references are written for
a Rust and TypeScript pair; another pair follows the same steps with its own API listing and
hazards. It does not sweep every family, and it ports nothing until the user picks the scope.

Inputs: the family name; a checkout with both implementations and their toolchains. Output: a
report (step 6), then a branch with one commit per fix step and a pull request carrying the report.

Contents:

- Map: the flow.
- Steps 1–6: the survey, read-only.
- Step 7: the stop.
- Steps 8–10: the fix, the gates, the hand-back.
- Grading, test environment.

```mermaid
flowchart TD
  S1[1 · set up] --> S2[2 · map the API]
  S2 --> S3[3 · check the structure]
  S3 --> S4[4 · run the probe]
  S4 --> S5[5 · check the docs]
  S5 --> S6[6 · report]
  S6 --> S7{7 · user picks scope}
  S7 -- docs only --> S8[8 · fix]
  S7 -- port gaps too --> S8
  S8 --> S9{9 · gates pass?}
  S9 -- no --> S8
  S9 -- yes --> S10[10 · commit and open the PR]
```

## The standard

A family shares one conformance suite: cases of `{ name, input, expect | error }` that every
implementation runs, with expected values written only by the reference implementation's generator.
[references/suite.md](references/suite.md) states a default layout and format. A repo with its own
standard for twin libraries uses that, and this skill holds the family to it. A checker for the
default layout is optional; step 1 offers one only where it suits.

## Steps

1. **Set up.** Branch from an up-to-date main in its own worktree, find both implementations, the
   suite or fixtures they share and the reference, and run both test suites once so every later
   failure is one you caused. If the repo has no conformance checker, you can offer one, such as
   `@osdlc/conformance-suites`, only when [references/checker-setup.md](references/checker-setup.md)
   says it suits the repo, and set it up only on a yes.
2. **Map the public API.** List every public item on each side and pair them in a table: Rust
   item, TypeScript item, class. Class each pair with the table in
   [references/classes.md](references/classes.md); keep a findings list, each with a class, a
   `path:line` and a one-line fix.
3. **Check the structure.** Hold the suite and both runners to the repo's own standard for twin
   libraries, or to [references/suite.md](references/suite.md) where it has none, and both packages
   to the repo's package checks. Where the repo uses the layout, run its conformance check.
4. **Run the differential probe.** Feed at least 20,000 generated inputs, on two seeds, to both
   sides and diff the answers with [diff.mjs](scripts/diff.mjs), as
   [references/probe.md](references/probe.md) says. Build inputs from the family's tokens and the
   boundaries in [references/hazards.md](references/hazards.md); each difference is a divergence,
   shrunk to its smallest input.
5. **Check the docs against the code.** Check every checkable claim in both READMEs, the item docs,
   decision records, CONTRIBUTING and the family README: moved paths, rules the code no longer
   follows, what each side says the other has. Each wrong claim is a docs finding.
6. **Report.** Print one line on the family (reference, versions, suite migrated or not), the API
   rows that are not `match`, the findings grouped divergence, gap, structure, docs, and the
   probe's size and result.
7. **Stop: the user picks the scope.** Ask one question with the size of each option: migrate and
   fix docs and divergences only, or also port the gaps (all, or a named part). A port is a feature
   in a published package; do not start one without the answer.
8. **Fix**, in this order so each step has an oracle:
   1. Migrate the suite if the standard in step 3 says it belongs elsewhere, per
      [references/migration.md](references/migration.md).
   2. Port each gap the reference lacks into the reference first, with its own tests, since its
      generator writes every expected value.
   3. Add suite sections for the gaps, inputs only, and let the reference's generator answer them.
   4. Port the gaps the other side lacks, mirroring the reference; check each hazard the code
      touches first.
   5. Fix each divergence in the non-reference side, with a suite case from the shrunk input.
   6. Fix the docs findings, both READMEs' family sections and the family README.
   7. Write release notes in the repo's form; keep the implementations on one major.minor.
9. **Gates.** Run the repo's conformance check with regeneration (the suite must not change), then
   each side's build, test, typecheck, lint, format, docs and packaging checks, as each package's
   CONTRIBUTING lists them. Rerun the probe on both seeds; it must find no differences.
10. **Commit and hand back.** One commit per fix step; open the PR with `pr-write`, carrying the
    report, the chosen scope and the probe result. Name the next family worth surveying.

Reading goes to sub-agents (one side's API inventory, a docs sweep); the classing, the report and
the scope question stay in the main thread, since an agent told the conclusion tends to confirm it.

## Grading

- Every public item on both sides appears in the step 2 table or is a `match`.
- Every finding has a class, a `path:line` and a fix.
- The probe ran at least 20,000 inputs on two seeds, and its non-trivial outputs were counted.
- Nothing was ported before the user chose the scope, and the checker was offered only where it
  suits the repo and set up only on a yes.
- Every expected value in the suite was written by the reference's generator, and regenerating
  changes nothing.
- Every migrated case gives the answer it gave before the move.
- Every gate in step 9 passes, and the final probe finds no differences.

## Test environment

A scratch repo with two small twins (a Rust crate and a TypeScript package exporting the same two
functions), one deliberate divergence on a Unicode whitespace input and one function only the
reference has. Run the skill on the family and check that the report names the divergence with a
shrunk input and the missing function as a gap, and that it stops at step 7.
