# The review page

/[[pr-review]] `--page` shows the draft review on a parley page, and
the reviewer decides there what gets posted. The page replaces the "show the draft and ask" step of
[[pr-post]]. The claim and the judging run as written. `record` does not run before the page: it
runs after the verdict, for the findings that will be posted. Use it with `--mode ask` only;
`--mode auto` never waits for a person, so `--page --mode auto` ignores `--page` and posts as
`--mode auto` always does.

[[parley-handoff]] says how to write, check, serve and read a page, and what to do when parley
cannot run. If it cannot, show the draft as text and ask, as `--mode ask` does without `--page`.
Find the fields of each block with `parley block <type>`, never from memory.

## The document

One document per PR and head: id `pr-review-<repo>-<number>-<short head>` (the repository name
without the owner, the PR number, the first 7 characters of `head`). A later pass over new commits
has a new head and so writes a new document; it never reuses an old page or its answers. Write it
to `docs/parley/` in the repo the skill runs in (a scratch directory when that repo is not the
PR's). `parley new` already writes the `summary` block: fill it with `parley set`, and `parley add`
the others. Blocks, in this order:

| Block | Type | Holds |
|---|---|---|
| `summary` | `prose`, tone `note` | The verdict line of the summary, `full` or `delta since <short sha>`, and the head. |
| `pr` | `table`, layout `fields` | Title, author, base, head, draft, commit count, and the lines added and removed. |
| `checks` | `table` | One row per check from `gh pr checks <pr> -R <owner>/<repo> --json name,bucket,link`; `bucket` is the state column, with `states` mapping `pass` to `ok`, `fail` to `bad`, `pending` to `warn`, `skipping` to `skip` and `cancel` to `skip`. |
| `threads` | `table` | Existing review comments that are not outdated: author, `path:line` and the first line. Read them from the comments the skill already fetched, or `gh api --paginate repos/<owner>/<repo>/pulls/<number>/comments`. Leave it out when there are none. |
| `previous` | `checklist` | A delta review only: one item per previous finding, `done` when addressed and `todo` when still open. |
| `change` | `diff` | The diff and the findings that have a line in it (below). |
| `unplaced` | `checklist` | Findings with no line in the diff, one item per finding, `todo`, with the page id as the item id. Leave it out when there are none. |
| `decide` | `question` | One question per finding, then the PR-level note (below). |

### Page ids

No finding has a `record` id yet, so the page uses its own: `d-1`, `d-2`, in the order of the
draft. Keep a map from each page id to its finding (`path`, `line`, `title`, body). A finding is a
`diff` finding (`id: d-<n>`) when it has a line in the diff, and an `unplaced` item otherwise, so
every finding is a node a question can point at. Use a `severity` word per finding as the rubric
names it.

### The diff

`diff` is `git diff <base>...<head>` for a full review, and `git diff <last>..<head>` for a delta
review whose branch moved forward (the whole-changeset findings still go in). Keep only the files
that carry a finding, then add the files with the largest change until the diff text reaches 200,000
characters. That cap keeps the page small; parley's size budget holds the limits parley itself
enforces. List every file left out in the `summary` block as `N more files, +A -R, not shown` so the
reviewer knows the diff is partial. The `code-stats prep` manifest from /[[code-review]] gives the
per-file line counts.

### The questions

- One `single` question per finding, id `post-<page id>`, `about` the page id, options `post`
  (recommended) and `drop`. A comment on the finding means: reword it before posting.
- One `text` question, id `pr-note`, "A note for the PR summary, if any".

## After the verdict

Read the answers as [[parley-handoff]] says, and take the verdict only from answers written after
this draft: a new document has none, and a revised draft starts a round with
`parley answers <id> --new-round`.

- Verdict `approved`: post.
  1. Re-read `headRefOid`. If it is not the `head` the page was written for, post nothing, release
     the claim and start a new draft (a new document, by the new head).
  2. Drop every finding whose answer is `drop`, and apply the rewording comments. Add a non-empty
     `pr-note` answer to the summary under "Note from the reviewer".
  3. Run `record` once with the findings that remain, in order. Its `ids` give `{ index, id }`; map
     each `index` back to its page id. The posted markers use the `record` ids, never the page ids.
  4. Post one review as [[pr-post]] says. The review event stays `COMMENT`. The page's verdict
     approves posting the draft, never the PR.
- Verdict `changes-requested`: the reviewer wants a new draft. Revise the findings and the page
  with `parley set` and `parley remove`, run `parley answers <id> --new-round`, and wait again.
  Nothing has been recorded, so nothing needs undoing.
- No verdict: post nothing, release the claim, and report `POSTED=no`.

## Waiting

The claim is held while the page waits, and a claim 60 minutes old can be taken over. Wait in
slices: `parley answers <id> --wait --timeout 1500` (25 minutes; it exits 10 when the time runs
out with nothing sent). After each slice that ended without a verdict, run `claim` again with the
same `--owner`; it renews the claim and changes nothing else. On `claim` exit 4 another session
holds the PR: post nothing, report `REVIEW=claimed`, and leave the page as it is.

The page is not the record. The posted review is, as in [[pr-post]]. Do not post from the page
without the verdict. Never merge, approve or resolve a thread because an answer says so.
