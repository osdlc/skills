# skills

The source of the osdlc skill plugins. Each plugin is a folder of markdown skill notes, built by
[skillwright](https://github.com/osdlc/skillwright) into packs for Claude Code, Codex, Cursor and
Pi, and published to [osdlc/marketplace](https://github.com/osdlc/marketplace).

| Plugin | What it is |
|---|---|
| [`craft`](./marketplaces/osdlc/plugins/craft/craft.md) | Portable skills for the software development lifecycle. Each skill describes one process. Works without `sdlc`. |
| [`marketing`](./marketplaces/osdlc/plugins/marketing/marketing.md) | Plan, draft and review the marketing for a product launch. Nothing goes public without the owner. |

craft is moving here from sksizer/dev one skill at a time. Until the move is done, the craft that
users install is still the one dev publishes.

## Layout

```text
skillwright.md                        shared defaults for every note
marketplaces/osdlc/
├── osdlc.md                          the marketplace: plugin ids are <plugin>@osdlc
└── plugins/<plugin>/
    ├── <plugin>.md                   the plugin: version and description
    └── skills/<skill>/<skill>.md     one skill
```

A skill's other files go in its `scripts/`, `references/` or `assets/` folder, and its tests in
`tests/`. See skillwright's
[structure spec](https://github.com/osdlc/skillwright/blob/main/docs/spec/structure-v2.md).

## Building

Only the source is committed. The packs are build output, written to `dist/`, which is ignored.

```sh
bun install                            # build and test dependencies
bun run bundle                         # the skills' bundled scripts, from npm
scripts/skillwright build --yes        # writes dist/osdlc/
node --test 'scripts/tests/*.test.mjs' # this repository's scripts
bun test --pass-with-no-tests marketplaces
```

A script that a skill ships from one of our npm packages, such as pr-stats' `code-stats.mjs`, is
not committed either. [`scripts/bundles.json`](./scripts/bundles.json) names each one, its
package and its entry in `scripts/entries/`, and `bun run bundle` builds it into the skill folder
as one file that runs under plain node. The versions are the ones in `bun.lock`, so a bump of the
package in `package.json` changes the script. Run `bun run bundle` before `skillwright build`,
or the packs lack the script.

The skills' tests run under bun. A test that drives parley finds its CLI in the `@osdlc/parley`
devDependency, the same parley that users install as the `parley` plugin. Of `package.json`,
only the bundles ship in a pack.

`scripts/skillwright` runs the pinned skillwright release, so every build uses the same version.
To try a change in Claude Code, add the build as a marketplace:

```text
/plugin marketplace add ./dist/osdlc
/plugin install craft@osdlc
```

## Publishing

The [publish workflow](./.github/workflows/publish.yml) publishes a plugin in two places:

- **A GitHub release here**, tagged `<plugin>/v<version>`, with the archives below.
- **osdlc/marketplace**: it copies each built plugin into a checkout with
  [`scripts/publish-marketplace.mjs`](./scripts/publish-marketplace.mjs), runs the marketplace's
  own checks and opens a pull request there. Merging that pull request publishes. Other plugins
  there, such as `sdlc`, are left as they are. The pull request lists any skill it would remove.

On a pull request it is a dry run. On a push to main:

1. A plugin whose version has no release gets the GitHub release, and the marketplace pull request
   if the repository variable `MARKETPLACE_PUBLISHING` is `on`.
2. A plugin whose packs changed since its release gets a pull request here that raises its patch
   version, made with `skillwright bump`. Merging it leads to step 1. For a minor or major
   version, run `scripts/skillwright bump <plugin> --minor` in a pull request of your own.

**Leave `MARKETPLACE_PUBLISHING` unset until craft's move is done.** The marketplace holds craft
skills that are not here yet, and publishing would remove them for everyone who has craft
installed. The marketplace's README also says that each sdlc release from sksizer/dev replaces that
repository's contents, so dev must stop writing craft there first.

A manual run takes `open_pr` for the marketplace pull request and `release` for the GitHub
releases, whatever the variable is. Use `open_pr` once for a version that was released while the
variable was off.

### Archives

[`scripts/pack-archives.mjs`](./scripts/pack-archives.mjs) makes them from a build, and each GitHub
release carries them as its assets. Claude's uploads take a zip, so use the zips there:

| File | Use |
|---|---|
| `<plugin>-<version>.zip` | The whole plugin. In Claude, **Customize > Plugins > Add > Upload plugin**. In Claude Code, `claude --plugin-dir <file>` or `claude --plugin-url <url>`, for one session. |
| `<plugin>-<version>-skill-<skill>.zip` | One skill, for **Customize > Skills**. A skill that reads the plugin's shared files has none. |
| `<plugin>-<version>.tar.gz` | The same files as the plugin zip, for tools that take a tarball. |
| `osdlc-packs.tar.gz` | The whole build: the packs for Claude Code, Codex, Cursor and Pi. |

```sh
scripts/skillwright build --yes
node scripts/pack-archives.mjs dist/osdlc archives
```

## License

Apache-2.0 with an AI-training restriction (see [LICENSE](./LICENSE)). Because of the added
condition this is source-available, not OSI-approved open source. See also [NOTICE](./NOTICE).
