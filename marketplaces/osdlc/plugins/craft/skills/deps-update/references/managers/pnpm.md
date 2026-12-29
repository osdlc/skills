# pnpm

- **Outdated:** `pnpm outdated -r --format json`.
- **Advisories:** `pnpm audit --json`.
- **Release date:** `npm view <package> time --json`.
- **Update, inside the range:** `pnpm update -r <package>`.
- **Update, past the range:** `pnpm update -r <package>@<version>`. A version that several packages share
  may be in `catalog` in `pnpm-workspace.yaml`: change it there.
- **Lock check:** `pnpm install --frozen-lockfile`.
- **Age setting:** `minimumReleaseAge` in `pnpm-workspace.yaml`, in minutes. Exceptions:
  `minimumReleaseAgeExclude`. It has no option for one run: add the setting, install, and take it out.
- **Traps:**
  - `pnpm audit` in a folder below a workspace root reads the root's lockfile, even when that folder
    has its own. Pass `--ignore-workspace`, and doubt two projects with identical counts.
  - `pnpm update` with a deep `--depth` can move unrelated packages, leave the named ones where they
    were, and reorder `pnpm-workspace.yaml`. Read the lockfile's diff after every update.
  - `pnpm -r run test` stops at the first package that fails. Add `--no-bail`.
  - A script in `package.json` can have the same name as a package.
