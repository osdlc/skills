---
description: "Go through the TODO, FIXME, HACK and XXX comments in a codebase, judge each in context, and file an issue, correct the comment or leave it, as the user picks. Use to triage old TODOs."
argument-hint: "[path] [--report-only]"
allowed-tools:
  - Read
  - Edit
  - Write
  - Bash
  - AskUserQuestion
---

# /[[todo-triage]]

Usage:

- /[[todo-triage]] goes through the whole tracked codebase.
- /[[todo-triage]] `<path>` goes through one file or subtree.
- `--report-only` judges every comment and changes nothing.

Scope: deciding what happens to each comment. Not in scope: doing the work that a comment asks for,
or reviewing other comments, which is /[[comment-review]].

Inputs: a git repository, and where the project tracks work. Outputs: issues in that tracker,
corrected or removed comments in the working tree, and a summary.

## Map

```mermaid
flowchart TD
  S1[1 · find the tracker] --> S2[2 · scan] --> S3[3 · judge each]
  S3 --> S4{4 · user picks}
  S4 -- file --> S5[5 · search, then file] --> S7
  S4 -- edit --> S6[6 · correct or remove] --> S7
  S4 -- skip --> S7{7 · more?}
  S4 -- report-only --> S8
  S7 -- yes --> S4
  S7 -- no --> S8[8 · report]
```

## Steps

1. Find where the project tracks work: its contributor or agent guide, a planning folder, else the
   issues of its code host. If you cannot tell, ask once. Skip this under `--report-only`.
2. From the repository's root, run `git grep -nIwE '@?(TODO|FIXME|HACK|XXX)S?' -- "<path>"`, with
   `.` for the whole codebase. Check first that a given path exists, because a wrong one prints
   nothing.
   - Drop hits that are not comments, and vendored, generated and fixture files.
   - With none left, say so and stop. The scan finds upper-case markers only.
3. Read about 20 lines around each hit, and `git blame` when its age matters. Judge it:
   - **Trivial:** a few lines, with no design question.
   - **Scoped:** a clear ask with a bounded surface.
   - **Vague:** the intent is unclear, so it needs thought before any work.
   - **Stale:** the code already does it, or the concern is gone. Name the evidence. A `TODO(#12)`
     whose issue is closed is a candidate.
4. Show the hits in groups of related ones: `path:line`, the comment, your judgment and one
   recommendation. Ask for a choice per item: file, edit or skip.
   - Recommend: remove a stale one, file a trivial or scoped one, reword or skip a vague one. When
     in doubt, skip.
   - With more than about 20 hits, show the counts first and ask where to start.
   - Under `--report-only`, show them all and go to step 8.
5. To file one:
   - Search open and closed issues for the same work, by content and not only by title. On an open
     match, offer to point the comment at it instead. A closed match may mean that the comment is
     stale.
   - Show the title and body of each before filing it, until the user says to stop showing them.
     Leave out secrets and private detail, because everyone who can read the tracker sees them.
   - Say what is wanted and why, quote the comment, and link the line at the newest pushed commit
     that has it, else give `path:line`. Group comments that ask for one change into one issue. In a
     tracker made of files, write the entry in the form of its neighbours.
   - Offer to add the issue's reference to the comment, as in `TODO(#123): …`.
6. To edit one, reword it or remove it as the user chose, and keep the comment's own syntax and
   indentation. Change no code. If the user wants the code changed, file it or leave this skill.
7. Go on until the user stops or no hits are left. What was already done stays done.
8. Report the number judged, filed, edited, skipped and not reached, with a link to each issue.
   Leave the comment edits uncommitted unless the user asked for a commit.

## Grading

- Every hit was read in context, and each "stale" names the evidence.
- No issue duplicates an open one, and each links the line that it came from.
- The diff changes comments only, apart from new entries in a tracker made of files. Skipped
  comments are untouched.
- Under `--report-only`, `git status --porcelain` is as it was and no issue was filed.

## Test environment

A scratch repository with three comments (one stale, one scoped, one vague) and the word TODO inside
a string. Use a planning folder of markdown files as the tracker, with one entry that already covers
the scoped comment. The string is dropped and the existing entry is found.
