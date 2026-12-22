---
description: "Write a PR title and body a reader can follow without the diff: plain summary, numbered changes, acceptance criteria and checks. Use before opening a PR or to rewrite a hard-to-read one."
allowed-tools:
- Bash
- Read
- Write
- Grep
- Glob
---

# pr-write — write a PR title and body

Usage:

```text
/[[pr-write]] [<PR# or URL>] [--kind feature|bug|planning|general] [--section "<Heading>: <what it holds>"]...
             [--guide <path>] [--base <branch>] [--agent] [--jira-adf]
```

- `<PR# or URL>`: rewrite that PR's title and body in place.
- No PR: draft a title and body for the current branch, for the caller to pass to
  `gh pr create --body-file` or the project's own PR command.
- `--kind <kind>`: the preset of sections, as [[pr-body]] lists them. Without it, the kind is
  inferred by the rule in [[pr-body]].
- `--section "<Heading>: <what it holds>"`: add a section after the kind's sections and before
  `## Checks`. Repeat it for more sections; they keep the order given.
- `--guide <path>`: the project's PR guide. It wins over the guide the lookup would find.
- `--base <branch>`: the base for a branch draft. Defaults to the remote default branch.
- `--agent`: the whole PR is agent work. The body ends with the agent-work signature. Without it,
  the PR is the person's own: the body names no agent and carries no signature.
- `--jira-adf`: also write `<body-file-stem>.adf.json` next to the body file: the body in Atlassian
  Document Format, the JSON that Jira Cloud's REST API v3 takes as a description or comment. The
  GitHub body stays markdown.

Scope: the title and body of one PR, in the format of [[pr-body]]. Not in scope: opening, merging
or reviewing the PR, and editing code.

Inputs: a PR or the current branch. Output: the PR's title and body edited on GitHub, or a body
file in a scratch directory plus the title, printed for the caller. With `--jira-adf`, also an ADF
copy of the body beside the body file.

## Steps

1. **Resolve the change.** With a PR, read `gh pr diff <pr>` and
   `gh pr view <pr> --json title,body,baseRefName,headRefName,url,commits`. Without one, run
   `git fetch origin`, take the base from `--base`, resolved to `origin/<branch>`, or from
   `git symbolic-ref --short refs/remotes/origin/HEAD` (falling back to `origin/main`), and read
   `git log <base>..HEAD` and `git diff <base>...HEAD`.
2. **Keep the machine footer.** From an existing body, copy every trailing machine line byte for
   byte: an HTML comment such as a tool's footer, an `agent-work` marker, and the signature
   line above it. They go back at the end, in the same order. With `--agent`, an old signature and
   its marker are replaced by the new one in step 8.
3. **Read the project rules** by the lookup in [[pr-body]], starting with `--guide`. Note each rule
   that adds to or overrides the defaults.
4. **Pick the kind.** Take `--kind`, or infer it by the rule in [[pr-body]] and print
   `kind: <kind> (inferred)`. Read the kind's file that [[pr-body]] links.
5. **List the changes.** Group the diff and commits into changes a reader cares about: one per
   fix, feature or break. Note for each what was wrong or missing, and what happens now. Note
   incidental changes for `## Other changes`. Find the AC: from the linked task, issue or plan
   when it has them, else from the change. Collect every link for `## References`.
6. **Write** the title and body by [[pr-body]], the kind and the project rules, with each
   `--section` in its place. Keep every fact the old body carried that is still true, such as
   source links and check results; a link from an old section moves to `## References`.
7. **Check every claim** against the diff and the code: names, numbers, behavior before and after,
   and each command in `## Checks`. Fix or drop a claim you cannot confirm. Confirm every PR and
   issue mention is a link. Confirm each `- [x]` AC item is met by the diff or a check.
8. **Sign, if `--agent`.** Record the identity and end the body with the PR-body signature, as
   [[agent-work-signature]] says. A footer that must be last, such as a lease footer, stays last.
   Without `--agent`, add no signature and no line that names an agent.
9. **Edit or emit.** With a PR, write the title and the body to scratch files and run
   `gh pr edit <pr> --title "$(cat <title-file>)" --body-file <body-file>`, then read it back with
   `gh pr view` and confirm the footer lines match step 2. Without a PR, print the title and the
   body file's path, and the kind used.
10. **Write the ADF copy, if `--jira-adf`.** Convert the final body file with the peer script:
    `node <skill-dir>/scripts/to-adf.mjs <body-file> -o <body-file-stem>.adf.json`.
    `<skill-dir>` is this skill's folder. Print the copy's path. With a PR, the copy is only a
    file; the body on GitHub stays markdown. The script drops HTML comments, so machine footers
    do not reach Jira.

## Grading

- The body opens with `## Summary`: one or two lines, then one numbered item per change.
- Each item says what was wrong or missing and what happens now.
- The sections follow the skeleton order: Summary, the kind's sections, caller sections, Checks,
  References, footers. The kind is `--kind` or the inferred one, and was stated.
- `## AC`, where the kind has it, is a checkbox list; each `- [ ]` on a feature or bug carries a
  reason.
- `## References` is last before the footers and holds every related issue, task, plan, PR and
  doc. Every PR or issue mention is a link.
- No sentence restates the diff file by file, and no claim contradicts the code.
- Every machine footer line from the old body is present, unchanged and in order.
- With `--agent`, the body ends with one agent-work signature. Without it, the skill added no
  signature and no agent name.
- Every project rule found by the lookup is followed.
- With `--jira-adf`, a `.adf.json` copy sits next to the body file, made by `scripts/to-adf.mjs`
  from the final body, and its path was printed. The GitHub body is still markdown.

## Test environment

A scratch clone of any repo with a pushed branch and an open draft PR whose body carries an
HTML-comment footer. Run the skill on the PR, then compare the new body with the diff and check
the footer with `gh pr view <pr> --json body`. Run it once more with no PR and confirm it edits
nothing on GitHub. Run it with `--kind bug --section "Rollout: how the fix ships"` and confirm the
bug sections, then Rollout, then Checks and References appear in that order. Run it with
`--jira-adf` and confirm the `.adf.json` copy exists and its first node is a `heading` reading
`Summary`.
