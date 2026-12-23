# Plan shapes

Order rows by priority, dependencies first. Leave out a section that has no rows.

## Whole project

An area is what one person would review as a unit: a package with its twins, an app, a folder, or
"cross-cutting" for work that spans several. Put each item in one area only.

```markdown
# <project> consolidation, <date>

Sources: <n> issues, <n> PRs, <n> planning records, <n> TODOs. Not read: <sources, or none>.

## Areas
| # | Area | Must | Should | Open PRs | Why now | Size |
|---|---|---|---|---|---|---|
| 1 | <folder> | <n> | <n> | <n> | <the item that matters most, linked> | S, M or L |

## Close
- <item> (<link>): <duplicate of, superseded by, or done in> <link>.

## Ask
- <item> (<link>): <what is missing, and who could answer>.
```

Rank the areas by their must items, then by open PRs that are close to done. With more than about 15
areas, show the first 15 and count the rest.

## One area

```markdown
# <area> plan, <date>

Scope: <folder>. Sources: <n> issues, <n> PRs, <n> planning records, <n> TODOs. Not read: <sources,
or none>.

## Do next
| # | Item | Verdict | Why | Size | Depends on | PR |
|---|---|---|---|---|---|---|
| 1 | <title> (<links>) | must | <evidence> | S, M or L | <#, or none> | A |

## Small cleanups
- <item> (<link>): <one line>. PR <letter>.

## Won't do
- <item> (<link>): <reason>.

## Close
- <item> (<link>): <duplicate of, superseded by, or done in> <link>.

## Ask
- <item> (<link>): <what is missing, and who could answer>.

## Proposed PRs
- A: <title, or the open PR it finishes>, <repository>, items <numbers>.
```

For a library, add its version line and the Consumers table from [[library]].
