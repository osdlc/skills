# PR review state

For PR targets only. Each PR has one index, a git ref on origin, `refs/pr-review/<number>`, holding
the claim, the findings and how each was answered. `scripts/review-state.mjs` beside the skill reads and
writes it; call it as `node <skill-dir>/scripts/review-state.mjs`. The PR itself is the record: the review
it posts and the inline comments, each marked with its finding id. The ref is only an index, rebuilt
from the PR.

## Remote for the state script

`scripts/review-state.mjs` writes to a git remote. Decide once per PR whether it belongs to the repository
the checkout's `origin` points at: normalise `origin`'s URL to `owner/repo` and compare it,
case-insensitively, with the PR's `owner/repo`.

```sh
git remote get-url origin | sed -E 's#^(git@|ssh://([^@/]+@)?|https?://([^@/]+@)?)github\.com[:/]##; s#(\.git)?/?$##'
```

It handles `git@github.com:o/r.git`, `https://github.com/o/r(.git)`, `ssh://git@github.com/o/r` and
URLs carrying `user[:token]@`. When they match, omit `--remote`. For a PR in any other repository,
add `--remote https://github.com/<owner>/<repo>.git` to every call; it takes a URL as well as a
remote name, and works from a directory that is not a git repository. A GitHub Enterprise or other
non-`github.com` host does not normalise: always pass an explicit `--remote <url>` there. The calls
below are written without it.

Pass a PR's commit as the full 40-character sha everywhere a sha is recorded (`fixed in <sha>`,
`--fixed-in`, `--head`, `--base`).

## Claim

Several sessions may run this skill against one repository at once. A claim keeps two of them from
reviewing one PR and posting twice. It is written with compare-and-swap, so a race has one winner.

```sh
node <skill-dir>/scripts/review-state.mjs claim <number> --owner "<session>"
```

- Exit 0: the claim is ours. A claim 60 minutes old or more belonged to a dead session and was
  taken over; the output says so (`tookOver`), and the report says so too.
- Exit 4: another session holds the PR. Report `REVIEW=claimed` with the owner from the output and
  stop for this PR.
- Exit 3: lost the race twice. Treat it as exit 4.
- Exit 1: the remote could not be reached or refused the write. Report the error and move on. Never
  review without a claim.

The claim is held through the post; `record` keeps it. Release it once the pass for this PR is over:
after posting, on `REVIEW=skipped`, on an exit 4 from `record`, and on any error after the claim.
`release` drops only a claim this session owns, so a takeover is not undone.

```sh
node <skill-dir>/scripts/review-state.mjs release <number> --owner "<session>"
```

## Read and rebuild

With the claim held, read the index:

```sh
node <skill-dir>/scripts/review-state.mjs read <number>
```

- Exit 1 (an unreachable remote): release the claim, report it, move on.
- `corrupt state` in the error (`claim` can hit it too): repair it, it is not an error. Run the
  rebuild below. When the PR has no review of ours with a marker, run
  `node <skill-dir>/scripts/review-state.mjs rebuild <number> --from empty.json` with `empty.json` holding
  `{"head":null,"base":null,"round":0,"findings":[]}`. Then claim again if the claim had failed.

If the PR has a review of ours with a marker, rebuild the index from the PR every time, whatever the
index says. The index may have missed an answer, or a person may have replied `declined:` by hand.
With no marker there is nothing to rebuild; the ref first exists once `claim` writes it. Put the
three files in a scratch directory, not the repo.

```sh
gh api --paginate repos/<owner>/<repo>/pulls/<number>/reviews > reviews.json &&
  gh api --paginate repos/<owner>/<repo>/pulls/<number>/comments > comments.json &&
  node <skill-dir>/scripts/review-state.mjs from-pr <number> --reviews reviews.json --comments comments.json \
    --me <actor> --author <PR author login> --out rebuild.json &&
  node <skill-dir>/scripts/review-state.mjs rebuild <number> --from rebuild.json &&
  node <skill-dir>/scripts/review-state.mjs read <number>
```

When any step fails (a `gh api` read, `from-pr` or `rebuild`), release the claim if this session
holds one, report the error and move on. Do not go on from the index as it was: a failed read
would rebuild it without the findings it missed, and a failed `from-pr` or `rebuild` leaves it
unrepaired.

`from-pr` reads our review markers, the finding markers on inline comments and in review bodies, and
the `declined:` / `fixed in <sha>` replies in their threads. Use the findings from the final `read`
from here on.

## Archive

For a merged or closed PR, `node <skill-dir>/scripts/review-state.mjs archive <number>` moves its ref to
`refs/pr-review/archive/<number>`. With no live ref it exits 0 and prints
`{"archived":false,"reason":"no live state"}`. Report any other failure.
