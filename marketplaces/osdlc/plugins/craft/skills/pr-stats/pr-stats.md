---
description: Summarize a PR or branch diff by line kind and change category, with dependency, API and complexity changes; optionally write the table into the PR body. Use for "how big is this PR".
argument-hint: "[<pr>|<a>..<b>|<base>...<head>|--worktree] [--write] [--detail]"
allowed-tools:
  - Read
  - Bash
---

# /[[pr-stats]]

Usage:

- /[[pr-stats]] `<pr>` measures a pull request (number, `#number`).
- /[[pr-stats]] `<base>...<head>` measures what `<head>` added since it left `<base>`; a bare ref
  means `<ref>...HEAD`, and `<a>..<b>` is exactly `<a>` to `<b>`. With nothing, the current branch
  against the remote's default branch (`origin/HEAD`, else `origin/main`). `--worktree` measures
  HEAD against the working tree.
- `--write` puts the table in the PR's body. `--detail` adds every file and complexity mover.
  `--json` prints the structured report.

Scope: measures and reports. It never judges the change, never edits code, and writes only the PR
body, and only on `--write`.

Inputs: a PR number, or a checkout with the commits to measure; `git` always, `gh`
(authenticated) for a PR. Output: a markdown block between `<!-- code-stats:start -->` and
`<!-- code-stats:end -->`, or the same data as JSON (`schemaVersion` and `kind` first).

## Steps

1. Run the script that ships beside this note, from inside the repository:

   ```text
   node <skill-dir>/scripts/code-stats.mjs diff [<pr>|<change>|--worktree] [--detail] [--json]
   ```

   Two more commands use the same script: `count [paths…]` gives a whole tree (the files on disk,
   or `--rev <ref>` for a commit) by kind, language and file group, and `compare <a> <b>` puts two
   changes side by side.
2. Read the output top down:
   - **Lines table.** Added, Changed, Moved, Removed and Net by Logic, Boilerplate, Comments, Docs
     and Blank. A changed line was rewritten in place; a moved one is the same code somewhere else.
     A changed or moved pair counts once, so a refactor that moves a function does not read as
     hundreds of new lines. Generated and vendored files are left out of it and counted in the
     file-group table only, so a regenerated bundle does not hide the real change.
   - **File groups and change categories.** Every file is in one group (source, tests, docs,
     instructions, other, generated, vendored) and one category. A file is generated or vendored
     when the repository's `.gitattributes` marks it `linguist-generated` or `linguist-vendored`,
     as on GitHub, or by general rules (lockfiles, `*.min.*`, a `DO NOT EDIT` header). A new test
     file is `added`, not `tests`. `formatting` means only whitespace that cannot change meaning;
     `comments` means every changed line is a comment, doc or blank.
   - **Dependencies and Exported API.** Added, removed and bumped dependencies from
     `package.json` and `Cargo.toml`; added, removed (`-`) and changed (`~`) exported names, with
     `Class.member` entries for public members of exported classes and interfaces.
   - **Complexity.** Cyclomatic complexity before and after per function, and the biggest movers.
3. Report what the numbers say in a sentence or two, and flag anything that looks off: a large
   `logic` share in a "docs only" change, a removed export, a function whose complexity jumped.
4. To record the table on the PR, run the same command with `--write`. It replaces the marked
   block if one exists, otherwise puts it under a `## Change statistics` heading, placed before
   any trailing HTML-comment footer lines (a `<!-- sdlc-lease: ... -->` footer stays last),
   otherwise at the end. It edits the PR body on GitHub, so confirm with the user first unless
   they asked for it. A failure to write is not a failure of the review: say so and go on.
5. Apply `after`.

## Prep: what a reviewer should read

```text
node <skill-dir>/scripts/code-stats.mjs prep [<pr>|--base <ref> [--head <ref>]|[--base <ref>] --worktree] [--group-size <n>]
```

It prints one JSON manifest (`schema: 2`) and changes nothing. It measures the change the way
`scripts/code-stats.mjs diff` does and plans the review on top. Use it to cut a large change down before a
review:

- `files.kept` are the files to read, each with its status, code-stats group and category,
  language and line counts; `category: comments` marks a file whose change is only comments
  (kept: comment accuracy is reviewed). `files.dropped` are the files to skip, each with a reason:
  `generated` (lockfiles included), `vendored` or `formatting-only`.
- `groups` split the kept files for separate reviewers: each is `{id, roots, files, lines}`, where
  a root is the nearest directory (at the head commit) holding a package manifest
  (`package.json`, `Cargo.toml`, `pyproject.toml`, `go.mod`, `deno.json`, `pom.xml`,
  `build.gradle(.kts)`, `setup.py`, `Gemfile`, `composer.json`, `Package.swift`, `mix.exs`,
  `pubspec.yaml`), or `.` when none. A package over `--group-size` files (default 12) is split
  evenly in path order, and neighbouring small packages are packed into one group (`roots` lists
  them) up to that size.
- `flags` are places to look first, never findings: `long-function` (a long, mostly-added
  function) and `test-only-export` (an added export that only tests import). TypeScript only;
  `coverage` says so, and a language without flags is not clean.

A PR's commits must be in the checkout (`gh pr checkout <n>`). The manifest is stateless. Review
state and deltas live with `pr-review`.

## Accuracy

- **Exact:** the line totals, file counts, added/deleted/renamed/binary handling, the group split
  and the body splice.
- **Measured from the whole file:** each changed line's kind comes from scanning the file it is in,
  so a line inside a block comment or a multi-line string is read as such. A file that cannot be
  read (too large, or a PR whose commits are not in the checkout) falls back to a one-line rule,
  and the notes say so.
- **Heuristic:** `changed` pairs the most similar removed and added lines within a block, at least
  30% alike; `moved` needs a run of at least 20 letters and digits.
- **Heuristic:** the exported-API delta reads declarations (TypeScript, JavaScript, Rust `pub`
  items) plus an AST pass for class and interface members.
- **Optional:** complexity for TypeScript and JavaScript uses the project's own `typescript`
  package, found from the working directory; without it, that part is skipped with a line saying
  so. Other languages need `lizard` on PATH. `--tree-sitter` needs `web-tree-sitter` and the
  grammar packages where Node can find them.
- **Capped:** the API and complexity passes read at most 150 files within 20 seconds. Anything
  skipped is named in the output, never dropped silently.
- **Not bundled:** `scripts/code-stats.mjs describe` needs `@osdlc/system-model`, which the script
  leaves out; it stops with a one-line error.

## Grading

- Does the report name the PR or change it measured?
- Is every number quoted from the script's output, none recomputed by hand?
- Were the heuristic parts described as approximate?
- Was the PR body left alone unless `--write` was asked for or confirmed?

## Test environment

In a scratch repository, commit a file, change it, commit again, and run
`node <skill-dir>/scripts/code-stats.mjs diff HEAD~1..HEAD`. Expect a `logic` row and, with `typescript`
reachable, a complexity line. Then run it from a directory that is not a git repository and expect
a one-line error, not a stack trace.
