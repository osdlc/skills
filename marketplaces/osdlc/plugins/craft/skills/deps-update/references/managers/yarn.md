# Yarn

Version 1 and the later versions have different commands. `yarn --version` in the project says which.
None of these has been run yet: check each against `yarn <command> --help`.

- **Outdated:** v1: `yarn outdated`. Later: compare the lockfile with
  `yarn npm info <package> --fields version --json`.
- **Advisories:** v1: `yarn audit`. Later: `yarn npm audit --all --recursive`.
- **Release date:** `npm view <package> time --json`.
- **Update, inside the range:** v1: `yarn upgrade <package>`. Later: `yarn up -R <package>`.
- **Update, past the range:** v1: `yarn upgrade <package>@<version>`. Later:
  `yarn up <package>@<version>`.
- **Lock check:** v1: `yarn install --frozen-lockfile`. Later: `yarn install --immutable`.
- **Age setting:** v1 has none. Later: `npmMinimalAgeGate` in `.yarnrc.yml`, in minutes. Exceptions:
  `npmPreapprovedPackages`. It has no option for one run: add the setting, install, and take it out.
- **Traps:** a script in `package.json` can have the same name as a package.
