# The conformance suite

What the structure check holds a family to, when the repo has no standard of its own for twin
libraries. It is the layout `@osdlc/conformance-suites` checks
(<https://www.npmjs.com/package/@osdlc/conformance-suites>); osdlc's S-conformance-suites standard
is the full statement.

## Layout

```text
packages/conformance/
  families.json        every family: reference, generator command, implementations
  config.json          optional exemptions (below)
  <family>/
    README.md          what the family covers, its implementations, the reference
    SPEC.md            only where there is a file format or protocol to state
    suite.json         or one <section>.json per section, over about 1 MB
packages/ts/<library>/     TypeScript implementations
packages/rust/<crate>/     Rust implementations, one Cargo workspace at packages/rust
```

The suite is named after the family, not after either implementation. Run the checker with
`npx @osdlc/conformance-suites check`; add `--regenerate` to run every generator and fail if a
suite changes.

## The suite

```json
{
  "family": "gfm-table",
  "reference": "ts",
  "referenceVersion": "0.4.0",
  "sections": {
    "split_row": {
      "description": "Split one table row into cells.",
      "cases": [
        { "name": "an escaped pipe stays in its cell",
          "input": { "line": "| a \\| b | c |" }, "expect": { "cells": ["a \\| b", "c"] } },
        { "name": "a cap of 0 is refused",
          "input": { "maxColumnWidth": 0 }, "error": { "kind": "invalid_max_column_width" } }
      ]
    }
  }
}
```

- A case has `name` (a sentence), `input`, and `expect` or `error`.
- `error.kind` is one snake_case string every side reports; `error.message` is compared only when
  set.
- A case may set `platforms` (`unix`, `windows`) or `skip: { "<language>": "<reason>" }`.
- JSON-unsafe values are tagged strings: `"NaN"`, `"Infinity"`, `"-0"`, `{ "hex": "..." }`.
- An offset's unit (UTF-8 bytes, UTF-16 units or characters) is in the section `description`.
- Floats compare exactly unless a case sets `tolerance`, and says why.

## The reference and its generator

- One implementation is the reference: its answer is right when the two disagree.
- Inputs may be hand-written. Expected values come only from the reference's committed generator:
  `pnpm --filter <package> conformance:write` or `cargo run -p <crate> --example conformance-write`.
- The generator sets `referenceVersion` and writes the same bytes on a second run.

## Each implementation

- One test loads the suite by path and runs every section and case.
- It fails on a section it does not know and on an input field it does not know.
- No test reads the other language's fixtures directly.
- The implementations share major.minor.
- A one-sided feature has no suite cases; its README lists it.

## Exemptions

`config.json` holds what is still migrating: `catchingUp` (family to the work that brings its
versions level), `unmigrated` (libraries whose tests still read old fixtures) and `skipScan`.
