# Rust and TypeScript hazards

The places a port gives a different answer with code that looks the same.
Check each one the code touches, in the probe (as input tokens) and
before writing a port. Each entry says what differs and what the
TypeScript side does to match a Rust reference; reverse it for a TypeScript
reference.

## Strings

- **Length and offsets.** Rust `str::len` counts UTF-8 bytes, JavaScript
  `length` counts UTF-16 units, and neither counts characters. A suite counts
  characters (code points) so that neither leaks in: Rust converts with
  `s[..byte].chars().count()`, TypeScript with `Array.from(s.slice(0, at)).length`.
  Each side reports its own unit in its API and says so in its README.
- **Character count.** `s.chars().count()` is `Array.from(s).length`, not
  `s.length`. A rule written in characters, such as "the shorter path wins",
  needs the code point count.
- **Comparison.** Rust compares `str` by bytes, which is code point order.
  JavaScript `<` and `localeCompare` do not: `<` is UTF-16 unit order, which
  puts U+FF21 after U+1D400; `localeCompare` depends on ICU and the host.
  Compare by code point: iterate with `for...of` or `codePointAt`, or
  compare UTF-16 units after mapping 0xD800–0xDFFF above 0xE000–0xFFFF so
  surrogate pairs sort after every BMP unit.
- **Trim and whitespace.** Rust `trim` and `char::is_whitespace` use Unicode
  White_Space. JavaScript `trim` and `\s` differ: they treat U+FEFF as space
  and U+0085 as not. Write the White_Space table out.
- **Case.** Rust `str::to_lowercase` and JavaScript `toLowerCase` both apply
  the final-sigma rule (`ΟΔΟΣ` ends in `ς`). Rust `char::to_lowercase`, one
  character at a time, does not. A key built per character needs a per
  character lowercase in TypeScript too. `İ` lowercases to two code points on
  both sides. `toLocaleLowerCase` is never right.
- **Normalisation.** `String.prototype.normalize` and the `unicode-normalization`
  crate can sit on different Unicode versions. A case on a newly assigned
  character can differ; keep the suite to long-assigned ones and say so if a
  case needs one.
- **Splitting.** Rust `split('/')` and JavaScript `split('/')` agree, empty
  pieces included. `rsplit_once` and `split_once` are `lastIndexOf` and
  `indexOf` with a `-1` check. `rfind` returns a byte index; slice with it in
  Rust only.
- **Byte slicing.** A Rust `&s[a..b]` on a non-boundary panics. When a Rust
  rule is written in bytes (`s.len() >= 3`, `&s[s.len() - 3..]`), check that
  the TypeScript rule is the same in units for every input that matters: for
  an ASCII suffix such as `.md` it is.

## Parsing numbers and escapes

- **`u8::from_str_radix(h, 16)`** accepts a leading `+` (`"+1"` is 1).
  `parseInt` accepts more (`"1z"` is 1). Write the accepted set out.
- **Percent-decoding** over UTF-8 bytes: Rust `String::from_utf8` fails on
  bad bytes; `TextDecoder` with `fatal: true` throws on the same ones. With
  `fatal: false` it substitutes U+FFFD instead.
- **Integers.** JavaScript numbers lose precision past 2^53. A Rust `i64` or
  `u64` in a suite needs a string, or a case that stays below it.
- **Floats.** `-0`, `NaN` and infinities need the suite's tagged strings.

## Collections and order

- **Object key order.** A JavaScript object puts integer-like keys (`"1"`,
  `"42"`) first, in numeric order, whatever order they were added in. Rust
  `Vec`, `IndexMap` and other ordered maps keep insertion order. Accept
  a `Map` where key order is part of the answer.
- **`serde_json::Map`** is a `BTreeMap`, sorted, unless the `preserve_order`
  feature is on. A Rust generator therefore writes the suite's object keys
  sorted. Do not turn the feature on for one crate: feature unification
  turns it on for the whole workspace's test build.
- **Sort stability.** Rust `sort_by` and JavaScript `Array.prototype.sort`
  are both stable. `sort_unstable_by` is not, and has no TypeScript twin.
- **`HashMap` iteration** has no order. Rust code that iterates one and the
  answer depends on it is a bug on the Rust side.

## Values

- **Absent, `null` and `undefined`.** Rust `None` maps to TypeScript `null`
  in a return value the suite compares. An optional field that is absent
  (`field?: string`) is the idiom for a struct field that is usually `None`;
  `toEqual` treats a missing key and an `undefined` one alike.
- **Dates.** A YAML parser in JavaScript may give a `Date` for a timestamp
  that Rust reads as a string.
- **Regex.** JavaScript regex without the `u` flag works on UTF-16 units:
  `.` matches half a surrogate pair. Rust `regex` works on characters.

## Errors

- Rust returns `Result`, TypeScript throws. The suite compares `error.kind`,
  one snake_case string both report. Check the message only when the case
  sets `error.message`.
- A Rust panic on bad input is a refusal the TypeScript side must also make,
  or a Rust bug.
