# PR body: feature

The kind for new or changed behavior. These sections follow `## Summary`, in this order:

| Section | When | What it holds |
| --- | --- | --- |
| `## What it does` | Always. | The behavior a user or caller sees, with a short usage example for a new API or command. |
| `## AC` | Always. | The acceptance criteria as a checkbox list, as [[pr-body]] says. |
| `## What changes for callers` | An API, a file format, a command or a default changes. | Each change, the new form, and how to move to it. Add `(breaking)` to the heading when a caller must change. |
| `## Why it is safe` | A check loosens, access widens, or security code changes. | What is still refused, and why. |
| `## Other changes` | Anything not in the summary: dependencies, docs, renames, incidental fixes. | One bullet each. |

## Example

Title: `Add an export command to widgets`

```markdown
## Summary

This PR adds `widgets export`, which writes every widget to one JSON file.

1. **Widgets can be exported to a file.** Before, the only copy of a widget was in the database.
   Now `widgets export <path>` writes them all as JSON.
2. **`widgets list --json` uses the same shape.** It used to print a different field order. This is
   a breaking change: scripts that read its fields by position must read them by name.

## What it does

`widgets export out.json` writes an array of widgets, one object each, sorted by id. It refuses to
overwrite a file unless `--force` is passed.

## AC

- [x] `widgets export <path>` writes every widget as JSON.
- [x] An existing file is kept unless `--force` is passed.
- [ ] Exports over 100 MB stream to disk. Not met: the whole array is built in memory first.

## What changes for callers (breaking)

- `widgets list --json` orders fields as `id, name, size`. Scripts that read fields by position
  must read them by name.

## Checks

`cargo test -p widgets`, clean. The new `export_refuses_overwrite` test fails without the check.

## References

- [acme/widgets#40](https://github.com/acme/widgets/issues/40): the request; implements it.
- [docs/formats.md](https://github.com/acme/widgets/blob/main/docs/formats.md): the JSON shape
  this follows.
```
