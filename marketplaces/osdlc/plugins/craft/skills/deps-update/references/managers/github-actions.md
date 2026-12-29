# GitHub Actions

- **Outdated:** `gh api repos/<owner>/<repo>/releases/latest --jq .tag_name` for each action.
- **Advisories:** `gh api repos/<owner>/<repo>/security-advisories`.
- **Release date:** `published_at` in `gh api repos/<owner>/<repo>/releases/tags/<tag>`.
- **Update, inside the range** and **past the range:** edit the version after the `@`. For one pinned to
  a commit, write the new tag's commit and keep the tag in the comment beside it.
- **Lock check:** there is no lockfile. The workflow has to run.
- **Age setting:** none. Check the date by hand.
- **Traps:** a tag can be moved to another commit. Keep a pin to a commit as a pin to a commit.
