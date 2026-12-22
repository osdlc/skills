# PR body: bug

The kind for a fix. These sections follow `## Summary`, in this order:

| Section | When | What it holds |
| --- | --- | --- |
| `## Bug` | Always. | What a user saw, and how to reproduce it. |
| `## Cause` | Always. | Why it happened, in the code's terms. |
| `## Fix` | Always. | What the code does now. |
| `## AC` | Always. | The acceptance criteria as a checkbox list, as [[pr-body]] says. It always includes "a test reproduces the bug and fails without the fix". |
| `## Other changes` | Anything not in the summary: dependencies, docs, renames, incidental fixes. | One bullet each. |

When the PR fixes several bugs, number the items in `## Bug`, `## Cause` and `## Fix` the same way,
one per bug.

## Example

Title: `Fix lost widgets when two saves race`

```markdown
## Summary

This PR stops a widget from being lost when two clients save it at the same time.

1. **Concurrent saves no longer drop a widget.** Before, the second save could delete the first
   one's row. Now both saves land, and the later one wins.

## Bug

Two clients that saved the same widget within a few milliseconds could leave it missing. To
reproduce: run `widgets save w1` from two shells at once, then `widgets get w1` fails.

## Cause

`save` deleted the old row and inserted the new one in two statements, outside a transaction.

## Fix

`save` writes the row with one upsert statement, so there is no moment without a row.

## AC

- [x] A test reproduces the bug and fails without the fix.
- [x] Two concurrent saves leave exactly one row.

## Checks

`cargo test -p widgets`, clean. `save_race_keeps_row` fails when the upsert is reverted.

## References

- [acme/widgets#52](https://github.com/acme/widgets/issues/52): the report; fixes it.
```
