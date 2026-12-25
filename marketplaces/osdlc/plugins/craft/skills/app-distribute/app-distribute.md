---
description: "Make an open-source app installable and run its first release: packages, binaries with checksums, registry, Homebrew tap, install script and docs. Use before a first release, to add a channel, or with --check."
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - WebFetch
---

# /[[app-distribute]]

Usage:

- /[[app-distribute]] `<repo dir>` sets up every channel for a first release.
- /[[app-distribute]] `<repo dir> --channel <name>` adds one channel from
  [channels](references/channels.md).
- /[[app-distribute]] `<repo dir> --check` grades an existing pipeline against the checks below
  and writes nothing.

Scope: the distribution of one app, from package metadata to a checked install on every
channel. Not in scope: a library's API readiness (/[[lib-publish-ready]]), setting up code
signing and notarization, and the owner's steps, which it lists but never takes.

Inputs: the repository; the app's programs (and any short alias) and its platforms; the
registry it publishes to, if any; the Homebrew tap repository; the site, if any. Output: a
release workflow, an install script, package metadata, a CI packaging check, install docs, the
owner checklist, and after the release a report of each channel's install check and one
docs-review pull request.

```mermaid
flowchart TD
  S1[1 · inventory] --> S2{2 · name settled?}
  S2 -- no --> S2b[2 · rename now, before publishing]
  S2 -- yes --> S3
  S2b --> S3[3-6 · packages: no shims, self-contained, metadata, CI check]
  S3 --> S7[7-9 · release workflow, install script, install docs]
  S7 --> S10[10 · owner checklist]
  S10 --> S11{11 · dry run passes?}
  S11 -- no --> S7
  S11 -- yes --> S12[12 · owner tags; check every channel]
  S12 --> S13[13 · docs review PR]
  L["`lib-publish-ready`"] -.-> S3
```

## Steps

1. Inventory the programs, the platforms, what the build embeds from outside a package (a
   built web UI, assets, data files), the registry, any release tooling, and how CI pins shared
   workflows. Read [channels](references/channels.md) for what each channel needs.
2. Settle the name before anything is published: check the registry, Homebrew, common commands
   on `PATH` and the site URL for each name and alias. If it changes, rename everything now, as
   in [first release § Rename](references/first-release.md#rename).
3. Remove compatibility code for old names, keys and formats while the app is pre-1.0, and add
   none: no aliases, no one-time migrations.
4. Make each published package self-contained: one script copies in what it embeds from
   outside its folder, and CI, the release and a hand release all run that script. For Rust,
   follow [rust](references/rust.md).
5. Give every published package its description, licence, repository, homepage, readme,
   keywords and categories, and mark every other package unpublished. For each library among
   them, run /[[lib-publish-ready]] on it.
6. Add a CI check that packs every published package and builds it from the packed copy.
7. Write the release workflow from
   [channels § Release workflow](references/channels.md#release-workflow): tag check, registry
   publish that skips a version already up, binaries per platform, the GitHub Release, the tap
   formula. Pin shared workflows only to commits on a default branch.
8. Write the install script from [channels § Install script](references/channels.md#install-script),
   serve it from the site and the release, and make CI lint it and install the latest release
   with it.
9. Put the install commands in every place a reader starts: README, tutorial, site home page,
   agent skills, package READMEs and the changelog. State the API's stability tier where the
   API is documented.
10. Write the owner checklist from [first release](references/first-release.md) and hand it
    over.
11. When the owner runs the workflow by hand (a dry run), fix whatever fails and ask for
    another run.
12. After the owner pushes the tag, install from every channel on a clean machine and run each
    program's `--version`; report each channel pass or fail with the command and its output.
13. Review the docs against the code as in [review](references/review.md), and open one pull
    request with the fixes.

With `--check`, do steps 1 and 13's reading only and grade the result below.

## Grading

- No compatibility code for old names, keys or formats is left.
- Every published package builds from its packed copy in CI.
- Every published package has a description, licence, repository, homepage, readme, keywords
  and categories; every other package is marked unpublished.
- One script copies in what packages embed, and CI, the release and the hand-release steps all
  call it.
- The release workflow checks the tag against the version, and a version already on the
  registry skips the upload instead of failing the run.
- Each platform's archive holds every program, the licence and the README, and `SHA256SUMS`
  lists every archive.
- The formula installs every program and its test runs `--version` on each.
- The install script runs in a strict POSIX shell, checks the checksum, takes `--version` and
  `--to`, and CI installs the latest release with it.
- Every shared workflow or action is pinned to a commit on a default branch.
- README, tutorial, site, agent skills and package READMEs give the same install commands, and
  none says "build from source" is the only way.
- The owner checklist names every token, environment, secret and approval, and the skill took
  none of them.
- Every channel's install was run after the release, with its output in the report.

## Test environment

A scratch repository with a two-program hello-world app (a binary and a short alias), a
scratch tap repository, and the release workflow run by hand on a fork, so nothing is
published. Point the install script at an existing release with its download-base override,
install into a temporary folder, and check both programs' `--version`. Afterwards look at the
workflow's dry-run log, the rendered formula and the docs diff.
