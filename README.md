# skills

The source of the osdlc skill plugins. Each plugin is a folder of markdown skill notes, built by
[skillwright](https://github.com/osdlc/skillwright) into packs for Claude Code, Codex, Cursor and
Pi, and published to [osdlc/marketplace](https://github.com/osdlc/marketplace).

| Plugin | What it is |
|---|---|
| [`craft`](./marketplaces/osdlc/plugins/craft/craft.md) | Portable skills for the software development lifecycle. Each skill describes one process. Works without `sdlc`. |

craft is moving here from sksizer/dev one skill at a time. Until the move is done, the craft that
users install is still the one dev publishes.

## Layout

```text
skillwright.md                        shared defaults for every note
marketplaces/osdlc/
├── osdlc.md                          the marketplace: plugin ids are <plugin>@osdlc
└── plugins/craft/
    ├── craft.md                      the plugin: version and description
    └── skills/<skill>/<skill>.md     one skill
```

A skill's other files go in its `scripts/`, `references/` or `assets/` folder, and its tests in
`tests/`. See skillwright's
[structure spec](https://github.com/osdlc/skillwright/blob/main/docs/spec/structure-v2.md).

## Building

Only the source is committed. The packs are build output, written to `dist/`, which is ignored.

```sh
scripts/skillwright build --yes        # writes dist/osdlc/
node --test 'scripts/tests/*.test.mjs' # this repository's scripts
bun install                            # test dependencies, such as the parley CLI
bun test --pass-with-no-tests marketplaces
```

The skills' tests run under bun. A test that drives parley finds its CLI in the `@osdlc/parley`
devDependency, the same parley that users install as the `parley` plugin. `package.json` holds
test dependencies only: nothing in it ships in a pack.

`scripts/skillwright` runs the pinned skillwright release, so every build uses the same version.
To try a change in Claude Code, add the build as a marketplace:

```text
/plugin marketplace add ./dist/osdlc
/plugin install craft@osdlc
```

## Publishing

The [publish workflow](./.github/workflows/publish.yml) builds the packs, copies each built plugin
into a checkout of osdlc/marketplace with
[`scripts/publish-marketplace.mjs`](./scripts/publish-marketplace.mjs), and runs the marketplace's
own checks. Other plugins there, such as `sdlc`, are left as they are.

- On every pull request it is a dry run and shows what would change.
- Run it by hand with `open_pr` to open a release pull request on osdlc/marketplace. Merging that
  pull request publishes. Raise the plugin's `version` in its note first.

## License

Apache-2.0 with an AI-training restriction (see [LICENSE](./LICENSE)). Because of the added
condition this is source-available, not OSI-approved open source. See also [NOTICE](./NOTICE).
