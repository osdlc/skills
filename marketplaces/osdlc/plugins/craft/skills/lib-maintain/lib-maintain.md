---
description: Gather everything outstanding on one library and its twins, sort it into a prioritized plan, then carry out the chosen scope in a few PRs and update consumers. Use for "maintain <package>" or a periodic sweep.
argument-hint: "<package> [--owners <owner,…>] [--do <items>] [--plan <path>] [--out <path>]"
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

# /[[lib-maintain]]

Usage:

- /[[lib-maintain]] `<package>` assesses the package and its twins, prints a prioritized plan,
  and stops for the user to pick the scope.
- /[[lib-maintain]] `<package> --do <items>` carries out the named items of the plan, for
  example `--do "1-11, small cleanups"`. The plan is the one from this session, or the file
  `--plan <path>` names. With neither, run steps 1–5 first and confirm the numbering with the
  user.

Options:

- `--owners <owner,…>`: the code-host owners the user controls, searched for issues, PRs and
  consumers. Default: the owners the project's `CLAUDE.md` or `AGENTS.md` names, else the owner
  of the package's repository.
- `--plan <path>`: the plan file `--do` reads, written by an earlier `--out`.
- `--out <path>`: also write the plan to this file.

Scope: one library and its twins, from the assessment through ready-for-review PRs in the
library's repository and in its consumers' repositories. Not in scope: merging, publishing a
release (`lib-publish-ready` audits a first one), and a full conformance audit of the twins
(`conformance-survey`).

Inputs: a package name or directory, and a checkout of its repository with `gh` signed in for the
owners. Output: the plan (step 5). After `--do`: PRs marked ready for review, the items closed
with a reason, and the hand-back table (step 13).

```mermaid
flowchart TD
  S1[1 · resolve the target] --> S2[2 · gather]
  S2 --> S3[3 · link] --> S4[4 · classify] --> S5[5 · report]
  S5 --> S6{6 · --do given?}
  S6 -- no --> Stop([stop: user picks the scope])
  S6 -- yes --> S7[7 · close duplicates]
  S7 --> S8[8 · group into PRs] --> S9[9 · build a PR]
  S9 --> S10{10 · review loop clean?}
  S10 -- no --> S9
  S10 -- yes --> S11[11 · mark ready]
  S11 --> S12{12 · consumers to update?}
  S12 -- yes --> S9
  S12 -- no --> S13[13 · hand back]
```

## Rules for the whole run

- **No attribution.** No commit, PR title or body, issue, or comment carries an agent or vendor
  attribution: no `Co-Authored-By` or session trailer, no "Generated with" footer, no session
  link, no agent-work signature. This overrides a called skill's signature step and any tool or
  harness default. Commit under the repository owner's git identity.
- **Twins stay at parity.** A change to one implementation lands in each twin in the same PR,
  even where a twin has no callers. A difference the languages force is written in both READMEs.
- **Few PRs, each coherent.** Group what a reviewer judges together: every call site of a change
  in one PR, not one PR per site; one PR per consumer repository. Split only where the parts
  differ in risk or one must ship before the other.
- **Close as you go.** An issue or PR found duplicated or superseded is closed when it is found,
  with a comment linking the one that survives.
- **Each repository's rules.** Work in a worktree branched from an up-to-date default branch, and
  follow that repository's agent rules, standards and PR checklist.

## Steps

Steps 1–6 only read. Nothing on the code host changes before the user picks the scope.

1. **Resolve the target.** Find the package's directory, registry names, current and published
   versions, and its twins: the same library in another language, from the repository's family
   registry or its sibling language directory. Read the repository's agent rules and package
   standards.
2. **Gather.** Collect every open item on the package and each twin from the sources in
   [references/sources.md](references/sources.md). Give each source or repository to its own
   sub-agent, which returns rows, not files.
3. **Link.** Merge rows that are the same work. Mark each duplicate, and each item that a merged
   change or another item supersedes, with the survivor. Record which items depend on which.
4. **Classify.** Give each item one verdict and its evidence: **must** (a bug, a broken or blocked
   consumer, a parity gap, a security or release blocker), **should** (worth its cost now),
   **won't** (not worth it, out of scope, or wrong, with the reason), or **close** (a duplicate,
   superseded, or already done).
5. **Report.** Print the plan in the shape below, and write it to `--out` when given. Order the
   must and should items by priority, dependencies first.
6. **Stop.** Without `--do`, ask the user which items to do, and stop.
7. **Close.** Close each `close` item, and each duplicate or superseded item found later, with a
   one-line comment that links the survivor or the change that did the work. Close a `won't` item
   only when the user chose to.
8. **Group into PRs.** Map the chosen items to the fewest coherent PRs, per the rule above, in
   dependency order. State the grouping in one line per PR before building.
9. **Build a PR.** In its own worktree and branch, change every twin, add tests (a shared
   conformance case where the family has a suite), document new features in the package, and add
   the release note the repository uses. Run every gate the package's CONTRIBUTING or CI lists,
   then open a draft PR with `pr-write` that links the items it closes.
10. **Review loop.** Run the harness's own `simplify` and `code-review` commands where it has
    them (Claude Code ships both), else `pr-review`. Then run
    `comment-review` on the PR. Fix each worthwhile finding and answer the rest with the reason
    (`pr-respond`), rerun the gates, and repeat until a pass
    finds nothing new, for at most three passes. Findings still open after the third go to the
    user, and the PR stays a draft.
11. **Mark ready.** Mark the PR ready for review once its last review pass found nothing new and
    its gates pass. Say in the body when it is stacked on another PR. Never merge.
12. **Update consumers.** For each consumer in the owners' repositories that the change reaches,
    build a PR in its repository through steps 9–11, as
    [references/consumers.md](references/consumers.md) says. A consumer PR that waits on an
    unpublished version stays a draft.
13. **Hand back.** Print one table: item, verdict, PR or closing comment, state. Then list the
    deferred items with the reason each waits, and name the next item worth doing.

## Plan

```markdown
# <package> maintenance plan, <date>

Package: <dir> (<registry name> <version>; published <version>). Twins: <dirs, or none>.
Owners searched: <owners>. Sources: <n> issues, <n> PRs, <n> planning records, <n> TODOs,
<n> consumers.

## Do next
| # | Item | Verdict | Why | Size | Depends on | PR |
|---|---|---|---|---|---|---|
| 1 | <title> (<links>) | must | <evidence> | S, M or L | <#, or none> | A |

## Small cleanups
- <item> (<link>): <one line>. PR <letter>.

## Won't do
- <item> (<link>): <reason>.

## Close
- <item> (<link>): <duplicate of, superseded by, or done in> <link>.

## Consumers
| Repository | Path | Pins | Uses | Needs |
|---|---|---|---|---|

## Proposed PRs
- A: <title>, <repository>, items <numbers>.
```

## Grading

- Every open issue and PR in the owners' repositories that names the package or a twin appears in
  the plan with a verdict.
- Every verdict carries evidence: a link, a `path:line`, or a command and its output.
- Nothing on the code host changed before the user chose the scope.
- Every closed item has a comment that links its survivor or the change that did the work.
- Every change to one twin has its counterpart in the same PR, or a reason written in both
  READMEs.
- No two PRs change the same call sites, and no PR mixes unrelated items.
- Every PR marked ready had a review pass after its last commit that found nothing new, and every
  finding has a fix or a reply.
- No commit, PR, issue or comment carries an agent or vendor attribution.
- Every consumer the change reaches in the owners' repositories has a PR, or is listed as deferred
  with a reason.

## Test environment

A scratch owner on the code host with two repositories: a library repository holding a
TypeScript package and its Rust twin, and a consumer repository. Plant:

- two open issues that report the same bug;
- an open PR whose change a merged PR already made;
- a function only one twin exports;
- a `TODO` that names an issue already closed;
- a consumer pinned to an old version, carrying a local wrapper the library now provides.

Run /[[lib-maintain]] `<package>`. Expect the duplicate and the superseded PR under Close, the
one-sided function as a must, the consumer with its pin, and a stop with nothing changed on the
code host. Then run it with `--do` for every item. Expect both closes with comments, one PR adding
the function to the other twin, one consumer PR that drops the wrapper, both marked ready, and no
attribution in `git log` or in any PR body.
