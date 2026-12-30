# Cargo

- **Outdated:** `cargo update --dry-run --verbose`. It also names newer versions past the range.
- **Advisories:** `cargo audit`, which is a separate install. It reports yanked and unmaintained crates
  as warnings.
- **Release date:** `created_at` in `https://crates.io/api/v1/crates/<crate>/<version>`.
- **Update, inside the range:** `cargo update -p <crate> --precise <version>`.
- **Update, past the range:** edit the version in `Cargo.toml`, or in `[workspace.dependencies]` when the
  crate takes it from there, then run `cargo check`.
- **Lock check:** `cargo check --locked`.
- **Age setting:** `global-min-publish-age` under `[registry]` in `.cargo/config.toml`, such as
  `"7 days"`, from Cargo 1.100. It has no list of exceptions. For one run:
  `CARGO_REGISTRY_GLOBAL_MIN_PUBLISH_AGE='7 days'`, and
  `CARGO_RESOLVER_INCOMPATIBLE_PUBLISH_AGE=allow` to let a blocked version through. With an older Cargo,
  check the date of every version that the diff of `Cargo.lock` adds.
- **Traps:** none known.
