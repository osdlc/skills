# Classing API differences

The API map's table. List every public item on each side first:

- Rust: every `pub` item reachable from `src/lib.rs` through `pub mod` and `pub use`.
  `grep -nE '^\s*pub (fn|struct|enum|const|type|mod|use|trait)|^\s+pub fn'` over `src/` is a
  start; follow each `pub use x::*`.
- TypeScript: what the package entry (`src/index.ts`) exports, values and types. An exports test
  often pins the list.

Then class each pair:

| Class | Meaning | Action |
|---|---|---|
| match | same name in each language's case, same shape | none |
| idiom | differs only as the languages' habits differ | none; the README names it |
| one-sided, listed | only one side has it, and that side's README says so | none |
| one-sided, unlisted | only one side has it, and no README says so | docs fix |
| gap | one side lacks something the family should have | port, if the user agrees |
| divergence | both have it and the answers differ | fix the non-reference side |

## Idiom

These differ by language and need no reason:

- snake_case and camelCase;
- `Option` and `null`, or an absent optional field;
- `Result` and a thrown error;
- a Rust `struct` with `impl` and a TypeScript `class`;
- `len`/`is_empty` and `size`;
- byte offsets and UTF-16 offsets;
- a crate-specific input type and a plain object.

Error kind strings, and every value the suite compares, keep one spelling. Any other difference
needs a reason in the README.

## Gap or one-sided

A gap is a judgement. A helper the other language has no use for is one-sided. A function a
consumer of the other side would reach for is a gap. When unsure, list it as a gap and let the
user decide at the stop.
