# Bun

- **Outdated:** `bun outdated`, with `--filter '*'` for every package of a workspace.
- **Advisories:** `bun audit`.
- **Release date:** `npm view <package> time --json`.
- **Update, inside the range:** `bun update <package>`. `bun audit fix` moves every package with an
  advisory, so it fits only a batch that holds all of them.
- **Update, past the range:** `bun add <package>@<version>`.
- **Lock check:** `bun install --frozen-lockfile`.
- **Age setting:** `minimumReleaseAge` under `[install]` in `bunfig.toml`, in seconds. Exceptions:
  `minimumReleaseAgeExcludes`, as `<package>@<version>`. For one run: `--minimum-release-age=<seconds>`.
- **Traps:** a script in `package.json` can have the same name as a package.
