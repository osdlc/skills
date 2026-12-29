# npm

- **Outdated:** `npm outdated --json`, after `npm ci`.
- **Advisories:** `npm audit --json`.
- **Release date:** `npm view <package> time --json`.
- **Update, inside the range:** `npm update <package>`. `npm audit fix` moves every package with an
  advisory, so it fits only a batch that holds all of them.
- **Update, past the range:** `npm install <package>@<version>`, with `--save-exact` for an exact entry
  and `--save-dev` for a development one.
- **Lock check:** `npm ci`.
- **Age setting:** `min-release-age` in `.npmrc`, in days, from npm 11. Exceptions:
  `min-release-age-exclude`. For one run: `--before=<date>`, in every version.
- **Traps:** a script in `package.json` can have the same name as a package. Match a version edit on
  the dependency's block, not on the name alone.
