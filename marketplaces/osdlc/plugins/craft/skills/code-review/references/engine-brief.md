# External engines

With `--engine codex` or `--engine claude`, a separate headless agent judges the change. Your job is
to aim it, wait, and relay its findings. Do not review the code yourself.

## The brief

Both engines get the same brief as their whole prompt:

1. Name the subject and base: "You are reviewing `<base>..<head>` in this repository; use
   `git diff <base>...<head>` and `git log <base>..<head>`, and read surrounding files as needed."
   For a dirty tree, name the merge base and say that the uncommitted and untracked changes are
   part of the change.
2. Tell it to skip the paths in `files.dropped` from `code-stats prep`.
3. Tell it to read the project's agent instruction files (`CLAUDE.md`, `AGENTS.md`, and any files
   they point to) and follow their library-roster and reuse rules. Say this outright: codex reads
   `AGENTS.md` and not `CLAUDE.md`, so a project with only a `CLAUDE.md` would otherwise go unread.
4. Append the brief this review was given, if any: the focus, the description, the prior findings
   with their status, the ranges to judge and the form of the report.
5. Append the skill's rubric section verbatim.
6. Ask for findings as a list, each with `path:line`, a title and a body, under the rubric's
   headings. Ask for "no findings" for an empty heading.

## Run it

Run from the repository root (for a dirty tree, from the directory the person is in). Fetch the
commits first so the engine can read them.

```sh
codex exec -s read-only "<brief>"
claude -p --permission-mode plan "<brief>"
```

- `-s read-only` goes on `exec`, before the prompt. `codex exec review --base` rejects custom
  instructions, so use `exec` with a self-contained brief.
- Run in the background or with a timeout of 10 minutes or more. Do not kill a run that is only
  quiet.
- The engine must never edit the tree. Never add bypass or danger flags.
- If the CLI is not installed, say so and name the other engines. Do not improvise a review.

## Use the result

- Keep the engine's findings as it wrote them. If you notice something it missed, add it under a
  separate "additional observations (not from the reviewer)" note.
- Re-check each `line` against the diff.
- Name the engine in the report.
