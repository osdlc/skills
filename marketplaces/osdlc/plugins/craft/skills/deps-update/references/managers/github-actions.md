# GitHub Actions

- **Outdated:** `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name` for each action.
- **Advisories:** `gh api repos/<owner>/<repo>/security-advisories`.
- **Release date:** `published_at` in `gh api repos/<owner>/<repo>/releases/tags/<tag>`.
- **Update, inside the range:** nothing to do for a tag such as `v4`, which moves by itself. For an exact
  tag such as `v4.1.2`, write the newer tag of the same major version. For one
  pinned to a commit, write the new tag's commit and keep the tag in the comment beside it.
- **Update, past the range:** the same, with the new major version's tag.
- **Lock check:** there is no lockfile. The workflow has to run.
- **Age setting:** none. Check the date by hand.
- **Traps:** a tag can be moved to another commit. Keep a pin to a commit as a pin to a commit.
