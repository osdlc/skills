# Setting up @osdlc/conformance-suites

The set-up step's offer. The package (<https://www.npmjs.com/package/@osdlc/conformance-suites>)
checks the layout in [suite.md](suite.md) and runs every family's generator.

## When to offer

Offer only when every one of these holds; otherwise make no offer and do the structure checks by
hand.

- The repo has no conformance check of its own, no standard for twin libraries and no other tool
  that checks shared fixtures.
- The family's implementations are TypeScript and Rust. The checker reads no other language.
- The repo is a pnpm workspace: TypeScript references build and generate with
  `pnpm --filter <package> ...`.
- The Rust crates are in one Cargo workspace, where a Rust generator runs.
- The repo's toolchain is Node 22.18 or later, which runs a TypeScript generator
  (`node tests/conformance-write.ts`) without a flag.
- The repo can take the layout: one shared suite per family, expected values from the reference's
  generator, and a registry at `packages/conformance/families.json` (or another file named with
  `--families`, with `config.json` and the suites beside it).

Ask once, with what it adds (a dev dependency, a registry, two root scripts, a CI step), and set it
up only on a yes.

## Steps

1. Install it at the repo root: `pnpm add -D -w @osdlc/conformance-suites`.
2. Create `packages/conformance/families.json` as `{}`. Add `packages/conformance/config.json`
   only if the libraries are not under `packages/ts` and `packages/rust`:

   ```json
   { "libraries": { "ts": "libs/ts", "rust": "crates" } }
   ```

   The two roots must be separate folders whose last names differ.
3. Add the root scripts:

   ```json
   "check:conformance": "conformance-suites check",
   "write:conformance": "conformance-suites write"
   ```

4. Run `pnpm run check:conformance`. With an empty registry it passes, or it names each library
   whose tests already read the other language's fixtures. List each one under `unmigrated` in
   `config.json` until its family moves.
5. Add the check to CI: `pnpm run check:conformance` on every pull request, and
   `pnpm exec conformance-suites check --regenerate --reference ts` (and `--reference rust`) in
   the job that has that language's toolchain.
6. If the repo releases with Changesets, run `pnpm exec conformance-suites write` after
   `changeset version`, since each suite records its reference's version.
7. Commit the setup on its own, before the first family moves, per
   [migration.md](migration.md).
