# Language additions

The [quality bar](../quality-bar.md), the [process](../process.md) and the other references hold
for every language and registry. A language addition says how to check them for one language and
its registry: the commands to run and the registry facts to know. It adds no rows and changes no
verdict rule.

| File | Language and registry |
|---|---|
| [rust](rust.md) | Rust crates on crates.io |
| [npm](npm.md) | JavaScript and TypeScript packages on npm |

A package with no addition for its language is audited on the bar alone. The report says so in its
`Languages:` field, and each row's evidence says what was read instead of run.

## What an addition holds

Write one file per language and registry, named after the registry or the language, and add it
to the table above. A package that ships to two registries, such as a crate with a wasm build on
npm, is audited with both files. Each addition has these sections, in this order:

1. **Setup.** How to copy the package at the audited ref to a scratch directory with what it needs
   to build, so that no build, pack, test or install command runs in the real repository. Which
   tools are needed, and which are optional.
2. **Gate evidence.** For each gate the audit gathers evidence for:
   - **Stable:** what the public API is in this language (the entry points and how to follow
     re-exports), and the `git log` commands that find the old directories, the commits, the
     entry files' renames and the signature changes.
   - **Floor:** where earlier published versions under other names are found on the registry.
   - **Home:** how to find the consumers of the package and the items they use.
3. **Rows.** One check per row of the bar, Q1 to Q24, by row id: a command to run, or a file and
   what to read in it. A row with nothing language-specific says so and names what to read
   against the bar. A row that cannot apply is n/a, with the reason, such as Q23 for a language
   with no unsafe escape hatch. Q22 holds the registry's publish facts: its first-publish
   routes, its trusted-publishing setup, the order dependents publish in, and how a version is
   withdrawn.

Keep the commands one per line, runnable in any POSIX shell, with `env VAR=value` for settings.
Web requests send a neutral User-Agent and a timeout, and never an email address or a person's
name.

## Adding a language

1. Copy the section headings above into a new file.
2. Fill in every row. A row you cannot check yet is marked "read against the bar" until a
   command exists, never left out.
3. Add the file to the table.
4. Run the skill's test environment with a small package in the language, planted with the same
   cases, and check that every row gets a verdict with evidence a reader can rerun.

Python on PyPI, Go modules, and Java and Kotlin on Maven Central have no addition yet.
