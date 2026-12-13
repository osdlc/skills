# Rust

Cargo facts for steps 4 to 7. The worked example is `osdlc/sitroom`'s `scripts/crates.sh`.

## What a published crate can see

- A published crate holds only its own folder. `include_str!`, `include_bytes!`, a
  `rust-embed` folder or a `build.rs` that reads `../` works in the workspace and fails from
  crates.io.
- Keep a small file the crate needs (a template, a default config, an SDK file) as a copy
  inside the crate, and add a test that the copy still matches its original.
- Build a large generated asset (a web UI) into a git-ignored folder inside the crate at
  release time, list it in `include`, and point the code at it through `build.rs`
  (`cargo:rustc-env=...` with `rust-embed`'s `interpolate-folder-path`). `build.rs` builds it
  from the source when the source is there, and uses the packed copy otherwise.
- Cargo counts git-ignored included files as uncommitted, so packing needs `--allow-dirty`.
  The script checks that nothing tracked changed first, and removes the folder on exit.

## The packaging script

One script, with `package`, `dry-run`, `publish` and `status`:

- Reads the crates to publish from `cargo metadata` (every crate whose `publish` is not `[]`),
  so a new crate needs no edit and no exclude list.
- `cargo package --workspace` also packs `publish = false` crates (and fails on their system
  dependencies); select crates with `-p` from that list instead.
- `status` asks the registry API whether each crate is at the version (send a User-Agent that
  names the project), and prints published, unpublished, or which are missing.
- `publish` skips a version already published.
- CI's packaging check, the release workflow and a hand release all run it.

## Manifests

- `[workspace.package]` carries `version`, `edition`, `rust-version`, `license`,
  `repository` and `homepage`; each crate takes them with `.workspace = true`.
- Every path dependency also names the version (`{ version = "X.Y.Z", path = "..." }`), and a
  release bumps them with the workspace version.
- Each published crate sets `description`, `readme` (the root README for the app crate, via
  `readme = "../../README.md"`; a short README in each library crate), up to five `keywords`
  and `categories` from crates.io's list.
- The app crate sets `default-run` when it ships more than one program, such as a short alias
  that execs the main program.
- Apps, benchmarks and examples that are not for crates.io set `publish = false`.

## Checks

- `cargo metadata --no-deps --locked` parses every manifest without building.
- `cargo package --list -p <crate>` shows what goes in, without building.
- CI's packaging check: `<script> package`, which builds each crate from its packed copy.
- `cargo install <app>` from crates.io after the release, on a machine with only Rust.
