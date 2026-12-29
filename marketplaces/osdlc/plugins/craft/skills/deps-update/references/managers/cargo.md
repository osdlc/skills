# Cargo

- **Outdated:** `cargo update --dry-run --verbose`. It also names newer versions past the range.
- **Advisories:** `cargo audit`, which is a separate install. It reports yanked and unmaintained crates
  as warnings.
- **Release date:** `created_at` in `https://crates.io/api/v1/crates/<crate>/<version>`.
- **Update, inside the range:** `cargo update -p <crate> --precise <version>`.
- **Update, past the range:** edit the version in `Cargo.toml`, or in `[workspace.dependencies]` when the
  crate takes it from there, then run `cargo check`.
- **Lock check:** `cargo check --locked`.
- **Age setting:** none that this skill uses. Check the date of every version that the diff of
  `Cargo.lock` adds.
