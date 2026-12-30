# Yarn

Version 1 and the later versions have different commands. `yarn --version` in the project says which.
Only the age setting has been run: check the others against `yarn <command> --help`.

- **Outdated:** v1: `yarn outdated`. Later: compare the lockfile with
  `yarn npm info <package> --fields version --json`.
- **Advisories:** v1: `yarn audit`. Later: `yarn npm audit --all --recursive`.
- **Release date:** `npm view <package> time --json`.
- **Update, inside the range:** v1: `yarn upgrade <package>`. Later: `yarn up -R <package>`.
- **Update, past the range:** v1: `yarn upgrade <package>@<version>`. Later:
  `yarn up <package>@<version>`.
- **Lock check:** v1: `yarn install --frozen-lockfile`. Later: `yarn install --immutable`.
- **Age setting:** v1 has none. Later: `npmMinimalAgeGate` in `.yarnrc.yml`, in minutes or as `7d`. Recent
  versions have a default of one day. Exceptions: `npmPreapprovedPackages`, as
  `<package>@<version>`. For one run:
  `YARN_NPM_MINIMAL_AGE_GATE=<days>d yarn up …`.
- **Traps:**
  - A script in `package.json` can have the same name as a package.
  - `yarn version`, without the dashes, is a release command: v1 changes `package.json`, commits and tags.
