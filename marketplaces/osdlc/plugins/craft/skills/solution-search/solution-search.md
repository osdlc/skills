---
description: "Search for an existing solution before building a decided feature: this codebase, first-party and preferred libraries, the owner's other repositories, then public packages. Ends with what to reuse, extend, adopt or build, and what to generalize. Use before planning or coding."
argument-hint: "<issue | feature in one sentence> [--owners <owner,…>] [--out <path>]"
allowed-tools:
  - Read
  - Glob
  - Grep
  - Bash
  - Write
  - WebSearch
  - WebFetch
---

# /[[solution-search]]

Usage:

- /[[solution-search]] `<issue>` reads the work from an issue.
- /[[solution-search]] `<feature in one sentence>` takes the work from the request.

Options:

- `--owners <owner,…>`: the code-host owners whose packages and repositories are first-party.
  Default: the rule in [[sources]].
- `--out <path>`: also write the result to this file.

Scope: where the solution to one feature or improvement comes from, and where any new code goes. Not
in scope: whether to do the work, which is already decided; the design; and building it.

Inputs: the work, a checkout, and `gh` signed in for the owners. Output: the
[result](#result), ready to paste into an issue's approach or a plan. The skill changes nothing in
the repository or on the code host.

```mermaid
flowchart TD
  S1[1 · split into needs] --> S2[2 · read the settings]
  S2 --> S3[3 · this codebase] -- uncovered --> S4[4 · first-party and preferred libraries]
  S4 -- uncovered --> S5[5 · the owners' repositories]
  S5 -- uncovered --> S6["6 · public packages, /[[research]]"]
  S3 & S4 & S5 -- covered --> S7[7 · verdict per need]
  S6 --> S7
  S7 --> S8[8 · generalize?] --> S9[9 · report]
```

## The cascade

Steps 3–6 are levels, nearest first. Take each need down on its own:

- **Covered** means you read the code or its docs at the version you would use, or ran it on the real
  input, and it does the whole need. Stop there for that need.
- **Partly covered** means it does some of it. Record the candidate and what it lacks, and go on.
- **Not covered** also gets a record: what you searched for, and where. A level you could not read
  is named as unread, never as empty.

## Steps

1. **Split into needs.** Read the work, and for an issue also the issues and pull requests it links.
   List each separate behaviour that existing code could offer, such as "parse a cron expression in a
   time zone", with two or three other names for it and a call or literal its code would contain. Put
   prose, wiring and other work that no code could supply in one "not searched" line.
2. **Read the settings.** Find the owners, the first-party packages and the preferred libraries, as
   [[sources#Settings]] says.
3. **This codebase.** Fetch, and read the default branch. Search for each need by behaviour and by
   every name from step 1: exports, call sites, tests, docs, recorded decisions, the dependencies
   already in the manifests, and the language's standard library. Check the open issues and pull
   requests for work in flight. A solution the work itself names is a candidate to check like any
   other.
4. **First-party and preferred libraries.** Look for each remaining need in the packages from step
   2, as [[sources#Libraries]] says.
5. **The owners' repositories.** Search the owners' other repositories for code that does the need
   but is not published, as [[sources#Repositories]] says.
6. **Public packages.** For each need still open, run /[[research]], asking for its note format, on
   which public packages meet it. Give it the need, the language, the project's licence and
   dependency rules, and what steps 3–5 found, so that it does not repeat them.
7. **Verdict.** Give each need one verdict from the table below. Where two candidates remain and the
   choice constrains later work, settle it with /[[decision-make]].
8. **Generalize.** For each `extend` and `build`, and each `use` of code that must move first,
   decide where the code goes, as [Generalize](#generalize) says.
9. **Report.** Print the [result](#result), and write it to `--out` when given.

| Verdict | When |
|---|---|
| use | Existing code covers the need. Name the symbol to call, and say when it is private and must move to be called |
| wait | An open issue or pull request already plans or builds it. Link it, and say what to do if it does not land in time |
| extend | A first-party candidate covers part of it, and the rest belongs there. Name what to add |
| adopt | A public package covers it, and no first-party one could with a small addition |
| build | Nothing fits, or what fits costs more than writing it. Say which |

## Generalize

![[code-placement]]

For each part, look for a second consumer in this repository and in the owners' others, such as a
hand-rolled copy. This is one search per part, even for a part that an early level covered. A consumer
seen only as a search hit counts as likely, not as existing. Then pick one place:

- **Local:** no second consumer, or the part carries this feature's own rules. This is the default.
- **Shared module in this repository:** a second consumer here. Name it.
- **Existing first-party library:** the part fits a library's stated purpose. Name the library and
  the addition.
- **New first-party library:** a second consumer in another repository, and no library whose purpose
  fits. Name the consumer, and put the package where the owners keep theirs.

When a second consumer is likely but not there yet, keep the part local behind a boundary that moves
cleanly: no feature types in its signature. Say what would trigger the move.

## Result

```markdown
## Solution search: <work>
<One or two sentences: what is reused, and what is left to build.>

| Need | Verdict | Solution | Evidence | Goes in |
|---|---|---|---|---|
| <need> | <verdict> | <package and symbol, or what to write> | <link or path:line and version, or the command run and what it showed> | <place, and its second consumer> |

**Changes to the stated approach:** <what the search corrects in the issue, or "none">.
**Not searched:** <prose, wiring and similar work>.
**Passed over:** <candidate: what it lacks>, one per line.
**Searched:** <each level: terms and places, or "not needed">.
**Could not read:** <source and why, or "nothing">.
**Follow-up:** <copies elsewhere that the shared code would replace, or "none">.
```

## Grading

- Every need has one verdict, and every verdict has evidence that was read or run, not only a search hit.
- No need reached a level while a nearer one covered it, and every `adopt` and `build` shows what the
  nearer levels lacked.
- The owners and the preferred libraries are named with the file they came from.
- Every shared module or library under "Goes in" names a second consumer that exists.
- A level that could not be read is listed as such.
- Nothing changed in the repository or on the code host.

## Test environment

Two scratch repositories of one owner, `app` and `tools`. In `app`, plant a `slugify` helper under
another name and an `AGENTS.md` that names a preferred date library. In `tools`, plant an unpublished
retry helper. Ask for a feature in `app` that needs slugs, date arithmetic, retries and one rule of its
own. Expect `use` for the helper and for the date library, the retry helper found in `tools` with `app`
as its second consumer, the rule built locally, and both repositories unchanged.
