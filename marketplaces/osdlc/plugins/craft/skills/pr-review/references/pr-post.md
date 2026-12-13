# Posting a PR review

For PR targets only.

## The review record

Every posted review opens with the review record: the `table` output of [[agent-work-signature]],
with these rows added under it. `Review` is `full` or `delta since <short sha>`. The run report
opens with the `table` output plus the `Mode` row, once for the whole pass.

```markdown
| Repository | `<owner>/<repo>` |
| Pull request | [#<number>](<url>) |
| Review | `<full|delta since short-sha>` |
| Head | `<full sha>` |
| Base | `<full sha>` |
| Mode | `<ask|auto>` |
| Engine | `<session|codex|claude>` |
```

## Order, per PR

1. In `--mode ask`, show the draft and ask whether to post it. With `--page`, show it as
   [[parley-page]] says; `record` then runs after the verdict, for the findings kept. In
   `--mode auto`, post it.
2. Re-check the markers: fetch the PR's reviews again and repeat the marker search. A marker for
   `head` that was not there before means another session took the claim over and posted. Release
   the claim and report `REVIEW=claimed`.
3. `record` the findings (below).
4. Post the review (below).
5. `answer` each previous finding the delta review confirmed fixed and the index still lists as
   `open`:
   `node <skill-dir>/scripts/review-state.mjs answer <number> --id <id> --status fixed --fixed-in <head>`.
6. `release` the claim ([[pr-state]]).

## Record

Record before posting, because the ids go in the posted markers. Write the findings, in order, as a
JSON array of `{ "path", "line", "title" }` (`path` and `line` are null for a finding with no line
in the diff). A review with no findings still runs `record` with `[]`.

```sh
node <skill-dir>/scripts/review-state.mjs record <number> --owner "<session>" --head <head> --base <base> --findings <file>
```

Its output lists `ids`, `{ index, id }` per finding. `record` keeps the claim.

- Exit 4: another session took the claim over. Do not post; report `REVIEW=claimed`.
- Any other failure: do not post. Release the claim, report the error, move on.
- If the post fails for good after a successful `record`, run the rebuild in [[pr-state]] so the
  unposted round leaves the index, then release the claim and report the error.

## Post

Post one review per PR per pass, in two layers:

- Every finding whose line is in the diff is an inline comment on that line.
- The body is the summary: the review record, a one-line verdict (ready to merge, or what must
  change first), the test-coverage note, findings with no line in the diff, and for a delta review
  the three parts of [[pr-delta]].
- Missing coverage is a finding, with an id, when it names a changed behaviour at a diff line that
  no test exercises. Otherwise it is one summary line with no id.
- Findings with no inline comments is wrong; so are inline comments with no summary.

```sh
gh api repos/<owner>/<repo>/pulls/<number>/reviews --input review.json
```

```json
{
  "commit_id": "<head>",
  "event": "COMMENT",
  "body": "<review record>\n\n<summary>\n\n<agent-work marker>\n<!-- pr-review: head=<head> base=<base> mode=<mode> -->",
  "comments": [
    { "path": "<file>", "line": <line>, "side": "RIGHT", "body": "<finding>\n\n<signature>\n<!-- pr-review: finding=<id> -->" }
  ]
}
```

- The event is always `COMMENT`. GitHub refuses an approval or change request from the PR's own
  author, and the summary states the verdict in prose.
- `line` is a `RIGHT`-side line of the diff for `commit_id`, taken from the hunks, not a whole-file
  read. One bad line makes GitHub reject the whole review with
  `422 pull_request_review_thread.line must be part of the diff`. On a 422, retry once with the
  rejected comments moved into the summary as `path:line` text; if the API does not say which
  failed, move them all.
- `<signature>` and `<agent-work marker>` are the `signature` and `marker` outputs of
  [[agent-work-signature]].
- A finding in the summary ends with its own `<!-- pr-review: finding=<id> -->`.
- The review marker is the last line of the body. Write both shas in full.
