# How old a version must be

A new release can be broken or compromised, and most of those are found within days. So a version
waits before it is taken. This page is the one place that says how long.

## Which rule wins

For each version that an update would bring in, use the first line that applies. Work out the number
once per run for each kind, and write both into the plan with where they came from.

| Order | A version that fixes an advisory | Any other version |
|---|---|---|
| 1 | `--min-age-security <days>` | `--min-age <days>` |
| 2 | What the project's guide says for security fixes | What the project's guide says |
| 3 | 0 days | The package manager's own setting |
| 4 | | The update bot's setting: `minimumReleaseAge` in the Renovate config, or `cooldown` in `.github/dependabot.yml` |
| 5 | | 7 days |

- A version counts as a fix only when the audit, or an advisory that the package's own project
  published, names a problem that the version in use has and this one does not. Release notes that only
  say "security" are not enough.
- Prefer a version that fixes every known problem and is also past the age for other versions. When
  there is none, take the lowest that fixes them all.
- The age covers every version that the lockfile gains, not only the ones the batch names.
- `--min-age` does not change `--min-age-security`. Set both to make fixes wait too.
- A rule for a single package is not supported yet. It would come before line 1.

## When the package manager has its own limit

Its setting is enforced when it installs, whatever the options here say. To take a version that it
blocks, add that package to its list of exceptions, which the manager's file names. Do that only for a
version that the table allows. Say so in the pull request, with the date when the exception can go.

Where the repository has no limit, use the manager's option for one run if it has one. Never leave a
limit behind in a settings file that did not have it.
