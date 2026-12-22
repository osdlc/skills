# The differential probe

Thousands of generated inputs through both implementations, then a diff. The
suite holds the cases someone thought of; the probe finds the ones nobody did.
20,000 inputs per seed is the floor; a structure with queries (an index, a
resolver) needs more.

Nothing here is committed. Write the generator, the TypeScript runner and
the outputs to the scratchpad. The Rust runner has to be a crate example to
link against the crate, so it goes in `examples/zz_probe.rs` and is deleted
before any commit.

## The parts

1. **A generator** writes one JSON object per line: `{ "id": n, ...inputs }`.
   Seed a small PRNG (xorshift) from the command line so a run can be
   repeated. Build each input from a token list that suits the family, joined
   in random shapes. Include:
   - the family's delimiters and escapes, alone and doubled and unbalanced;
   - every Unicode whitespace kind and U+FEFF, U+0085, U+00A0, U+202F, U+3000;
   - astral characters (`😀`, `𝐀`), a BMP character above U+E000 (`Ａ`),
     combining marks (`é`), ligatures (`ﬁ`), Greek capital sigma,
     dotted `İ`, `ß`, Cyrillic;
   - `\r\n`, empty strings, leading and trailing separators;
   - any boundary from [hazards.md](hazards.md) the code touches.

   For a structure (an index, a config tree), generate the structure and a
   list of queries against it in the same line.

2. **Two runners**, one per language, each reading the lines on stdin and
   writing one JSON object per line: `{ "id": n, "<function>": result, ... }`,
   one field per function under test. Convert offsets to characters, and
   enums to the suite's strings, so both sides print the same value.

3. **The diff**, [../scripts/diff.mjs](../scripts/diff.mjs):

   ```sh
   node <skill-dir>/scripts/diff.mjs ts.jsonl rust.jsonl inputs.jsonl
   ```

   It compares object values with their keys sorted, because neither side's key order is reliable:
   `serde_json` sorts a `Value`'s keys (unless built with `preserve_order`) but writes a derived
   struct in field order, and `JSON.stringify` keeps insertion order. It prints, per field, how many
   lines differ and the first few inputs.

## Templates

TypeScript runner (run against the built package, not the source, so the
probe tests what ships):

```js
// node run-ts.mjs <path to dist/index.js> < inputs.jsonl > ts.jsonl
import { createInterface } from 'node:readline'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const m = await import(pathToFileURL(resolve(process.argv[2])).href)
const codePointOffset = (s, at) => Array.from(s.slice(0, at)).length
for await (const line of createInterface({ input: process.stdin })) {
  if (!line) continue
  const { id, text } = JSON.parse(line)
  process.stdout.write(JSON.stringify({
    id,
    // one field per function under test, e.g.:
    stripCode: m.stripCode(text),
    spans: m.findSpans(text).map((s) => ({
      ...s,
      start: codePointOffset(text, s.start),
      end: codePointOffset(text, s.end),
    })),
  }) + '\n')
}
```

Rust runner, `examples/zz_probe.rs` (`serde_json` is a dev-dependency, which
examples can use):

```rust
// TEMPORARY differential probe. Delete before committing.
use serde_json::{Value, json};
use std::io::{BufRead, Write};

fn main() {
    let mut out = std::io::stdout().lock();
    for line in std::io::stdin().lock().lines() {
        let line = line.unwrap();
        if line.is_empty() { continue; }
        let v: Value = serde_json::from_str(&line).unwrap();
        let text = v["text"].as_str().unwrap();
        let o = json!({
            "id": v["id"],
            // the same fields as the TypeScript runner, e.g.:
            "stripCode": the_crate::strip_code(text),
        });
        writeln!(out, "{o}").unwrap();
    }
}
```

```sh
(cd packages/rust && cargo run -q -p <crate> --example zz_probe) < inputs.jsonl > rust.jsonl
```

## Reading the result

- Run two seeds, at least 20,000 lines each, and once with longer inputs.
- "no differences" means something only if the outputs are not trivial.
  Count them: lines with a link found, queries that resolved, structures
  with a collision. If most outputs are empty, change the generator.
- A difference: shrink the input by hand to the smallest one that still
  differs, decide which side is wrong (the reference is right by
  definition, unless its own docs say otherwise, which is then a docs
  finding too), and keep the input for a suite case.
- A difference in key order only means the diff was not canonical; use
  `scripts/diff.mjs`, not `JSON.stringify` equality.
