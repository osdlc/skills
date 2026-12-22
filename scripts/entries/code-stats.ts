// Entry for the single-file `code-stats.mjs` that the pr-stats skill ships: `count`, `diff`,
// `compare` and `prep` under plain node, every dependency inlined but the optional peers of
// `@osdlc/code-stats`, and `@osdlc/system-model`, which only `describe` loads and which would
// nearly double the file. The skill's `describe` therefore stops with "Cannot find package"
// unless the package can be found from the script.
//
// It is not the package's `bin/code-stats.js` (a bare side-effect import, which the package's
// `sideEffects: false` lets the bundler drop) nor `dist/cli/bin.js`, which carries the devlink
// hook that would hand a run to a project's own install. The skill's copy runs as it is, so this
// calls `runMain` itself, with no hook. The app is not an export of the package, hence the path
// into its `dist/`.
import { runMain } from '@osdlc/cli-tool'

import { app } from '../../node_modules/@osdlc/code-stats/dist/cli/main.js'

await runMain(app.main, { name: app.name, version: app.version })
