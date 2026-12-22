# PR body: planning

The kind for a PR that adds or changes planning or design docs: tasks, plans, decisions, backlog.
These sections follow `## Summary`, in this order:

| Section | When | What it holds |
| --- | --- | --- |
| `## Goal` | Always. | What the planned work is for. |
| `## Scope` | Always. | What is in, and what is out. |
| `## AC` | Always. | The acceptance criteria of the planned work, all `- [ ]`, as [[pr-body]] says. |
| `## Open questions` | Any question is still open. | One bullet per question. |

When the PR plans several entities, `## Goal` and `## Scope` describe them as a whole, and `## AC`
groups the items under each entity's name.

## Example

Title: `Plan widget export`

```markdown
## Summary

This PR adds a task for exporting widgets to a file.

1. **A new task, `docs/tasks/widget-export.md`.** It is ready to pick up.

## Goal

Let users keep a copy of their widgets outside the database.

## Scope

- In: a `widgets export <path>` command that writes JSON.
- Out: import, and formats other than JSON.

## AC

- [ ] `widgets export <path>` writes every widget as JSON.
- [ ] An existing file is kept unless `--force` is passed.

## Open questions

- Should the export include deleted widgets?

## References

- [acme/widgets#40](https://github.com/acme/widgets/issues/40): the request this plans.
```
