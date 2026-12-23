# PR body: general

The kind for anything that is not a feature, a bug fix or planning: refactors, upgrades, reviews,
mechanical sweeps. These sections follow `## Summary`, each only when it applies, in this order:

| Section | When | What it holds |
| --- | --- | --- |
| `## What changes for callers` | An API, a file format, a command or a default changes. | Each change, the new form, and how to move to it. Add `(breaking)` to the heading when a caller must change. |
| `## Why it is safe` | A check loosens, access widens, or security code changes. | What is still refused, and why. |
| `## Other changes` | Anything not in the summary: dependencies, docs, renames, incidental fixes. | One bullet each. |

## Example

Title: `Upgrade the HTTP client to 2.0`

```markdown
## Summary

This PR moves widgets to version 2.0 of its HTTP client. Nothing changes for users.

1. **The HTTP client is on 2.0.** Version 1 no longer gets security fixes.
2. **Request timeouts are set in one place.** Each call used to set its own.

## Other changes

- Removes the unused `retry` helper.

## Checks

`cargo test -p widgets` and `cargo clippy -- -D warnings`, clean.

## References

- [HTTP client 2.0 release notes](https://example.com/http-client/2.0): the changes this follows.
```
