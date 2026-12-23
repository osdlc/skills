// Entry for the single-file `review-state.mjs` that the pr-review skill ships, bundled from
// `@osdlc/review-state` by scripts/bundle-scripts.ts. It exports the pure parsers the skill's
// tests import, and runs the command line only when it is the script node was started with, so
// importing it has no effect.
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { main } from '@osdlc/review-state'

export {
  diffFiles,
  main,
  parseJsonArrays,
  parseReviewState,
  validateAnswers,
  validateFindings,
} from '@osdlc/review-state'

const script = process.argv[1]
if (script && realpathSync(script) === realpathSync(fileURLToPath(import.meta.url))) {
  process.exitCode = main(process.argv.slice(2), {
    stdout: (t) => process.stdout.write(t),
    stderr: (t) => process.stderr.write(t),
    cwd: process.cwd(),
  })
}
