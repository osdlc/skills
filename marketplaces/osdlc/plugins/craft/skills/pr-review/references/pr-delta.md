# Delta review

For PR targets whose last review covered an older head (`last != head`). A delta review answers
two questions, in this order: what changed since the last review, and is the whole changeset still
sound. /[[code-review]] does the judging; the sections below are the brief it gets.

## Get the delta

1. `git fetch origin <last>` brings the last reviewed commit in when the branch was force-pushed.
   If GitHub no longer serves it, fall back to a full review and say so in the report.
2. `git merge-base --is-ancestor <last> <head>` succeeds: the branch moved forward. The delta is
   `git diff <last>..<head>` and `git log <last>..<head>`.
3. Otherwise the branch was rebased or amended. The delta is the interdiff:
   `git range-diff <last_base>..<last> <base>..<head>` for commits, and
   `diff <(git diff <last_base>..<last>) <(git diff <base>..<head>)` for content.

## Judge it

- Read the delta first, in full, with the previous review beside it. For each previous finding,
  decide whether the delta addressed it.
- Then read the whole changeset again with the delta in mind. A change in one file can break an
  assumption in another, and a fix for one finding can cause a new problem.
- Give the judging agent the `open` findings and the `declined` ones with their `reason`, from the
  state `read`. Never raise a declined finding again unless the delta changed its code so it is true
  in a new way; then say what changed. A `fixed` finding needs only a check that it did not regress.
- Judge "large" on the delta, not the whole change. When the branch moved forward, run
  `code-stats prep` with `--base <last> --head <head>` and split a large delta into groups as for a
  full review. After a rebase or amend, review in one pass. The re-read of the whole
  changeset is always one pass.

The bar is the same as a full review. A finding is not new because the delta is small, and it is
not stale because it was raised before.

## Report it in three parts

1. **New in the delta**: findings on lines the delta introduced, most severe first.
2. **Previous findings**: one line each. Addressed, or still open with a short reason. Link the
   earlier inline comment (found by its `finding=<id>` marker) instead of restating it.
3. **Whole-changeset findings**: problems outside the delta that the last review missed or that the
   delta made true. Say which.
