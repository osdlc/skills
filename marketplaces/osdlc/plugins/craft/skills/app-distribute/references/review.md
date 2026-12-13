# Docs review after a release

Step 13: read everything a user or contributor reads, check each claim against the code, and
fix it in one pull request.

## What to read

Split it into areas and read them in parallel, each reviewer reporting findings only (file and
line, what is wrong, the code that shows it, the fix):

- README, the docs folder, the changelog's new section, agent skills.
- The site: pages, its generated data, install and getting-started text, links under the base
  path.
- SDKs, examples, plugin manifests, package metadata, `--help` text.

## What to check

- Install commands are the released channels in every place, the same in each.
- Version strings on the site and in examples match the release.
- Every command and flag quoted exists (read the argument parser), and the important ones are
  documented.
- Config keys, environment variables, file names and folders match the code.
- Example configs and manifests pass the parser's own rules.
- No old name is left, except as an ordinary word.
- Links resolve, on the site under its base path too; relative links into the repository from
  a page the site renders become broken site paths.
- Generated files (site data, schemas, SDK types) are regenerated, not edited: a hand edit
  after a rename leaves them stale. When the generator needs the app, the released binary for
  this machine can stand in for a local build.
- The stability tier of each public surface is stated where that surface is documented.
- Package pages on the registry will show a README, homepage, keywords and categories.

## Cautions

- Running the app for the review may act on this machine (a first-run migration, a config
  folder created); say what it did.
- Check every reviewer finding against the code before fixing it; a finding is a claim.
- Leave decisions to the owner in the pull request's "not changed" list.
