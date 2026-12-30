# Batches and the plan

For steps 4, 5 and 10 of /[[deps-update]].

## What goes in a batch

One batch is one pull request that a reviewer can judge as a whole and that can be reverted alone.

| Order | Batch | Contents |
|---|---|---|
| 1 | Security, inside the ranges | Every advisory in one lockfile whose fix the declared ranges allow |
| 2 | Security, past the ranges | One package, or one family that moves together |
| 3 | Minor and patch | The rest of one lockfile that stays inside its major versions |
| 4 | Major | One package, or one family that moves together |

- For a version below 1.0, a new minor version counts as major.
- A family is a set that is released together or needs matching versions, such as a framework and its
  plugins.
- A tool that builds, tests or releases the project is a batch of its own when its major version
  changes: it can break every check at once.
- Batches that change the same lockfile conflict. Stack them in the order above, so that each counts
  its audit from the one before, or branch each from the default branch and give the order to merge
  them in. Say which. When a batch in a stack is dropped, the next one stacks on the last that passed.
- Batches 1 and 3 of one lockfile can be one batch when together they hold three packages or fewer.

## What waits

List each of these with its reason, and leave it out of the batches.

- An open pull request or an update bot's schedule already covers it. For an advisory that cannot
  wait for the bot, propose it and say so.
- It is pinned, and the reason still holds. Test the reason when that is cheap; otherwise ask.
- The repository's owner publishes it too, and its next release or a move to it is in progress.
- It is too new. Say when it will be old enough.
- Another package holds it back. Name that package.
- The new version needs a newer runtime or platform than the project supports.

## Plan

```markdown
# Dependency updates for <repository>, <date>

Read at <commit>.

| Lockfile | Behind | Advisories | Minimum age, and from where | For security fixes |
|---|---|---|---|---|
| <path> | <n> | <n by severity> | <n days, option, file or default> | <n days, same> |

Not read: <path or ecosystem, and why; or none>.

## Batches
| | Batch | Packages, from and to | Why | Risk | Pull request order |
|---|---|---|---|---|---|
| A | <name> | <package 1.2.3 to 1.2.9, …> | <advisory, or n behind> | <low, medium or high, and why> | 1 |

## Waits
- <package>: <reason>, <link>.
```

Risk comes from what the package does here, not from the version number: whether it ships to users,
how many call sites it has, and whether the tests reach them.

## Pull request

The description says:

- each package with its old and new version, and a link to the release notes or advisory;
- each breaking change that reaches this repository, and what was done about it;
- the audit counts before and after;
- which checks ran, and which failures were there before;
- what was not tested, such as another operating system, a desktop app or a deployment;
- any version that skipped the wait, with its release date and its advisory;
- any other package that moved, and why.
