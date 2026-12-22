---
description: "Check a project against its own written rules (standards, principles, decisions, agent guides), and the rules against each other. Use to ask if a standard is still followed or if rules conflict."
argument-hint: "[rule file or folder…] [--propose]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - Agent
  - AskUserQuestion
---

# /[[standards-review]]

Usage:

- /[[standards-review]] reviews every rule document that the project has.
- /[[standards-review]] `docs/standards/errors.md` reviews the named ones.
- `--propose` also opens one PR with the text edits that the review recommends.

Scope: the whole project against its written rules, and the text of the rules. Not in scope: a diff,
which is a code review; choosing new rules; and changing code to comply.

Inputs: the rule documents. Output: a markdown report, and with `--propose` a PR. Without
`--propose` the report is the only file written.

## Map

```mermaid
flowchart TD
  S1[1 · list the rules] --> S2[2 · find their scope]
  S2 --> S3[3 · check files] & S4[4 · find conflicts] & S5[5 · check the text]
  S3 & S4 & S5 --> S6[6 · merge and verify] --> S7[7 · match open work] --> S8[8 · report]
  S8 -- propose --> S9[9 · open a PR] --> S10[10 · tell the user]
  S8 --> S10
```

## Steps

1. List the rule documents: the arguments, else what the project has of standards, principles,
   decision records in force, `CONTRIBUTING.md`, `AGENTS.md` and `CLAUDE.md`. Skip retired and
   superseded ones. Confirm the list with the user when it is long or a guess.
2. For each document, note the files it governs: the scope it states, else the files that its rules
   plainly describe, else the whole project.
3. Give each document to its own read-only subagent, in parallel. Each checks the files it governs
   and returns findings as `{rule, location, evidence, why, kind, severity}`, with severity high,
   medium or low. The kinds are:
   - `violation`: the file clearly breaks the rule.
   - `tension`: the file follows the words and defeats the reason, or two readers would disagree.
   - `drift`: the rule no longer fits. Its scope matches no file, misses files it plainly governs,
     or names things that are gone. - `clean`: nothing breaks the rule. Return the number of files
     checked.

4. Give all the documents to one read-only subagent, to find pairs that contradict or repeat each
   other.
5. Give all the documents to another, to check their text against [[rule-text]].
6. Merge the findings and drop duplicates. Open each cited location yourself, run the scope pattern
   again for each `drift`, and drop what does not hold up.
7. Search the project's tracker for open work that would fix each finding. Read the item before you
   count it as a match. If there is no tracker or you cannot reach it, say so and leave the column
   empty.
8. Write the report to the place the user named, else a scratch directory outside the repository.
   Order: the three findings that matter most; then one table per rule document with location,
   evidence, kind, severity and tracking issue; then conflicting pairs; then text issues; then the
   rules with no findings and what was not checked.
9. With `--propose`, follow [[propose]].
10. Tell the user the three main findings, how many have no tracking issue, and the link to the
    report and the PR.

## Grading

- Every finding cites a location that shows it.
- Every listed document has findings, or a line that says how many files were checked.
- Conflicts between two rules name both sides, and leave the choice to the user.
- The PR, when there is one, changes text only.

## Test environment

A scratch repository with two short standards that contradict each other on one point, one file that
breaks the first, and a scope pattern that matches nothing. The report holds one violation, one
conflict and one drift, and `git status --porcelain` is unchanged without `--propose`. With it and a
bare remote, the pushed branch has one commit per document and changes no code.
