# Moving a family's suite to packages/conformance/

The recipe for moving a suite, in the layout of [suite.md](suite.md).

## The files

```text
packages/conformance/<family>/
  README.md     what the family covers, its implementations, the reference,
                how to add a case, where it departs from a spec, what the
                suite does not cover
  suite.json    { family, reference, referenceVersion, sections }
```

Register it in `packages/conformance/families.json`, with the generator
command the checker expects:

- TypeScript reference: `pnpm --filter <package> conformance:write`
- Rust reference: `cargo run -p <crate> --example conformance-write`
  (the checker runs it from the Rust library root, `packages/rust/` by default)

Then remove the library from `unmigrated` in `packages/conformance/config.json`,
and update any migration table the repo keeps for its families.

## Sections and cases

- One section per public function, or per small group that is checked
  together (one `url` section for a predicate and the parser it guards).
  Section keys are snake_case.
- `description` says what `input` holds, what `expect` holds, which function
  in each language produces it, and the offset unit.
- `name` is a sentence: "a sibling folder does not match". Old snake_case
  identifiers become sentences (`a_b_c` to `a b c`). A note an old case
  carried goes into the section description or the family README; the case
  format has no field for it.
- A case that runs one structure over many queries (an index and its
  lookups) puts the structure and a list of queries in `input` and a list of
  answers in `expect`.
- Inputs are written by hand, or by a one-off script you do not commit (every
  link in a fixture corpus, for example). Expected values only ever come
  from the generator.

## One runner, two callers

Write the code that turns an input into an expected value once, in the
reference, and call it from both the test and the generator. The test then
cannot check something the generator did not write.

### TypeScript reference

- `tests/conformance.ts`: `SUITE_PATH`, `readSuite()`, and
  `run(section, input)` returning `{ expect }` or `{ error }`.
- `tests/conformance-write.ts`: reads the suite, sets `referenceVersion` from
  `package.json`, rewrites every case through `run`, and writes it with
  `JSON.stringify(suite, null, 2)` plus a newline.
- `tests/conformance.test.ts`: every section and case through `run`.
- `package.json`: `"conformance:write": "node tests/conformance-write.ts"`.

### Rust reference

- `tests/support/conformance.rs`: the `Suite`, `Section` and `Case` types
  (`serde`, `deny_unknown_fields`) and `run(section, input) -> Result<Value, String>`.
  A file in a subdirectory of `tests/` is not built as a test of its own.
- `tests/conformance.rs`: `#[path = "support/conformance.rs"] mod support;`,
  the suite through `include_str!`, with a path relative to the test file
  (`"../../../conformance/<family>/suite.json"` in the default layout)
  (a moved suite is then a build error), and one test over every case that
  collects every failure before it fails.
- `examples/conformance-write.rs`: `#[path = "../tests/support/conformance.rs"] mod support;`,
  reads the suite from `CARGO_MANIFEST_DIR`, sets `referenceVersion` from
  `CARGO_PKG_VERSION`, rewrites every `expect`, and writes it with
  `serde_json::to_string_pretty` plus a newline.
- `Cargo.toml`:
  - `serde` and `serde_json` as dev-dependencies, `{ workspace = true }`;
  - `"!examples/conformance-write.rs"` in `include`, since the published crate
    has no `tests/` or `packages/conformance/` for it to read. Check with
    `cargo package -p <crate> --list --allow-dirty`.
- The suite's object keys come out sorted, because `serde_json::Map` is a
  `BTreeMap`. Struct fields keep their declared order. That is fine; do not
  turn on `preserve_order` (see hazards.md).

### The other side

Its `tests/conformance.test.ts` (or `tests/conformance.rs`) has its own `run`
with the same section names, and:

- fails on a section it does not know (`default: throw`);
- fails on an input field it does not know;
- converts its own offsets to the suite's unit before comparing;
- checks the functions the suite reaches only through another one (a
  convenience function that wraps the one the suite covers agrees with it).

The checker finds each test by the suite path it names,
`conformance/<family>/suite.json`, so the path must appear in the test
source as written.

## Checking the move

1. Run the generator twice; the second run changes nothing.
2. Compare every migrated case's new `expect` with the old file's answer,
   field by field, with a throwaway script. Any difference is a migration
   bug, not a behaviour change.
3. Delete the old fixture with `git rm`, and grep the repository for its
   path: READMEs, CONTRIBUTING, decision records, the CHANGELOG's latest
   entry, `packages/README.md` and the standard all tend to name it.
4. `npx @osdlc/conformance-suites check --regenerate --reference <ref>`, or the repo's own
   conformance check.
