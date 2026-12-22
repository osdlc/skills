#!/usr/bin/env bun
/**
 * bundle-scripts.ts: build each script a skill ships from its npm package, as one ESM file that
 * runs under plain `node` with nothing installed beside it.
 *
 *   bun scripts/bundle-scripts.ts
 *
 * `scripts/bundles.json` lists the bundles. Each names the `package` it comes from, the `entry`
 * that bundles it and the `out` file in the skill. Every import is inlined but the package's own
 * peerDependencies and each name in `external`, which stay imports looked up at run time. The
 * banner names the package and its installed version. The out files are gitignored: CI and the
 * publish workflow run this before `skillwright build`, so the packs carry them.
 *
 * Bun runs it: it calls `Bun.build`. The versions are the ones in `bun.lock`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'

interface Bundle {
  package: string
  entry: string
  out: string
  external?: string[]
}

interface PackageJson {
  name: string
  version: string
  peerDependencies?: Record<string, string>
}

const ROOT = resolve(import.meta.dirname, '..')
const require = createRequire(join(ROOT, 'package.json'))

function fail(message: string): never {
  process.stderr.write(`bundle-scripts: ${message}\n`)
  process.exit(1)
}

/** The installed package's manifest. Bun resolves `<name>/package.json` even past an exports map. */
const manifest = (name: string): PackageJson =>
  JSON.parse(readFileSync(require.resolve(`${name}/package.json`), 'utf8')) as PackageJson

/**
 * Bun marks each bundled module with a comment holding its install path, and the path of a
 * package with peer dependencies ends in a hash of the lockfile's resolution. The hash changes
 * with the lockfile, not with the code, so it is dropped.
 */
const stripInstallHashes = (text: string): string =>
  text.replace(/^(\/\/ .*?node_modules\/.*?)\+[0-9a-f]{16}(\/)/gm, '$1$2')

const bundles = JSON.parse(readFileSync(join(ROOT, 'scripts/bundles.json'), 'utf8')) as Bundle[]
for (const b of bundles) {
  const pkg = manifest(b.package)
  const external = [...new Set([...Object.keys(pkg.peerDependencies ?? {}), ...(b.external ?? [])])]
  const result = await Bun.build({
    entrypoints: [join(ROOT, b.entry)],
    target: 'node',
    format: 'esm',
    external,
    minify: false,
    root: ROOT,
  })
  if (!result.success) fail(`${b.entry}: ${result.logs.map(String).join('\n')}`)
  if (result.outputs.length !== 1) fail(`${b.entry}: expected one output file`)
  const banner = `#!/usr/bin/env node\n// GENERATED from ${pkg.name}@${pkg.version} by scripts/bundle-scripts.ts. Do not edit.\n`
  const text = banner + stripInstallHashes(await result.outputs[0]!.text()).replace(/^#!.*\n/, '')
  const out = join(ROOT, b.out)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, text, { mode: 0o755 })
  process.stdout.write(`bundle-scripts: wrote ${b.out} from ${pkg.name}@${pkg.version}\n`)
}
