# How old a version must be

A new release can be broken or compromised, and that often comes out within days. So a version
waits before it is taken. This page is the one place that says how long.

## Which rule wins

For each version that an update would bring in, use the first line that applies. Work out both numbers
once per lockfile, and write them into the plan with where they came from.

| Order | A version that fixes an advisory | Any other version |
|---|---|---|
| 1 | `--min-age-security <days>` | `--min-age <days>` |
| 2 | What the project's guide says for security fixes | What the project's guide says |
| 3 | 0 days | The package manager's setting, when the repository's files set it |
| 4 | | The update bot's setting: `minimumReleaseAge` in the Renovate config, or `cooldown` in `.github/dependabot.yml` |
| 5 | | 7 days |

- A version counts as a fix only when the audit, or an advisory that the package's own project
  published, names a problem that the version in use has and this one does not. Release notes that only
  say "security" are not enough.
- A default that is built into a package manager does not count for line 3. Some have one of a day.
- For line 4, a value that the bot's config gives this package or this package manager comes before its
  general one. With two bots, take the longer.
- Prefer a version that fixes every known problem and is also past the age for other versions. When
  there is none, take the lowest that fixes them all. Only that version skips the wait: any newer one
  waits like the rest.
- The age covers every version that the lockfile gains, not only the ones the batch names.
- `--min-age` does not change `--min-age-security`. Set both to make fixes wait too.
- This skill has no option for a single package yet. One would come before line 1.

## Getting the version you chose

An update inside the range goes to the newest version that the package manager's limit allows, not to
the one that this page picks. The manager's file names the limit and how to set it for one run.

- **The limit is shorter than the age you need, or there is none.** Set it for that run. Where the
  manager cannot, check the date of every version that the lockfile's diff adds.
- **The limit blocks a version that the table allows.** This can be a built-in default. When the
  repository sets the limit, add that version to the manager's exceptions, or the package where they
  take only names, and say in the pull request when the exception can go. When it is only a default, or
  the manager has no exceptions, lift the limit for that one command. Then check the date of every
  version that the lockfile gained.
- **You need an older version than the newest one allowed,** such as the lowest that fixes a problem.
  Ask for it by number, or use an override for one install as
  [the managers' page](managers/README.md) describes.

Never leave a limit behind in a settings file that did not have it.
