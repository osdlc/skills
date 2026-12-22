---
description: "Check the factual claims in a project's README, guides and other docs against the code, correct the plain ones and flag the rest. Use when docs may have drifted, or before a release."
argument-hint: "[doc file or folder…] [--report-only]"
allowed-tools:
  - Read
  - Edit
  - Glob
  - Grep
  - Bash
  - Agent
  - AskUserQuestion
---

# /[[docs-check]]

Usage:

- /[[docs-check]] checks every hand-written doc in the project.
- /[[docs-check]] `README.md docs/guide` checks those.
- `--report-only` lists what is wrong and changes nothing.

Scope: whether what the docs say is true today. Not in scope: style, which is /[[plain-write]];
comments in source files, which are /[[docs-sweep]], or /[[comment-review]] for one diff; writing
docs that do not exist.

Inputs: the docs and the code that they describe. Outputs: corrected docs in the working tree, and a
list of claims that need a decision.

## Map

```mermaid
flowchart TD
  S1[1 · list the docs] --> S2[2 · find the sources] --> S3[3 · check each claim]
  S3 --> S4[4 · verify] --> S5{5 · one right answer?}
  S5 -- report-only --> S8[8 · report]
  S5 -- yes --> S6[6 · correct] --> S8
  S5 -- no --> S7[7 · ask] --> S8
```

## Steps

1. Record `git status --porcelain`, so that you can tell your edits from the user's. List the docs
   (tracked `.md`, `.mdx`, `.rst` and `.adoc` files, unless the user named some), and leave out
   these kinds, with the reason for each:
   - generated pages: ignored by git, marked "do not edit", or between a generator's markers. Report
     what is wrong against their source;
   - historical records, such as changelogs, decision records and dated reports, which describe
     their own time;
   - vendored text, and docs kept for an older release.
2. Find the source of truth for each kind of claim in [[claims]]: the command parser, the manifest,
   the configuration schema, the exported names.
3. Take the claims out of each doc and check each one as [[claims]] says. With many docs, give each
   to its own subagent, which edits nothing. Each returns the number of claims checked, and
   `{doc:line, claim, truth, evidence, status}` for those that are `wrong` or `not checked`.
4. Open the evidence of each wrong claim yourself. The code can be the wrong side: when a doc states
   an intent that the code misses, report a possible bug and leave the doc.
5. Sort the wrong claims:
   - **Correct:** one fact with one right answer, such as a renamed flag, a moved path or a changed
     default.
   - **Ask:** a passage whose workflow or promise no longer holds.

   Under `--report-only`, go to step 8 with both lists.

6. Make the corrections. Change the fact and what depends on it, and leave the rest of the prose as
   it is. Search the other docs in scope for the same wrong claim, and report hits elsewhere.
7. List the others in one message, each with the passage, what is true and a proposed text. Apply
   the ones that the user accepts, and leave the rest in the report. Then run the project's docs
   build or link check, when it has one, and report a failure that your edits did not cause.
8. Report the claims checked per doc, those corrected, those waiting for a decision, possible bugs
   in the code, and what could not be checked. Leave the edits uncommitted unless the user asked for
   a commit.

## Grading

- Every correction cites the code, or the output of a command, that shows it.
- No generated page or historical record was edited.
- The diff changes facts, not style.
- Each doc in scope has a count of claims checked, or a reason why not.

## Test environment

A scratch repository with a small command-line tool and a README that names a flag that was renamed,
a file that moved, a wrong default and one correct example, and a changelog that names the old flag.
The first three are corrected, and the example and the changelog are untouched. Add a paragraph on a
workflow that is gone, which must be asked about, and a promise that the code breaks, which must be
reported as a possible bug.
