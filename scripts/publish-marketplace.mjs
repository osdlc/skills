#!/usr/bin/env node
// Copy the plugins a skillwright build made into a checkout of osdlc/marketplace.
//
//   node scripts/publish-marketplace.mjs <build> <marketplace>
//
// <build> is the built marketplace, `dist/osdlc`. <marketplace> is a checkout of
// osdlc/marketplace. For every plugin in <build>, and for every harness:
//
//   - its pack folder in <marketplace> is replaced with the built one;
//   - its entry in that harness's marketplace manifest is replaced, or added in
//     name order. The entry carries the pack's version where the manifest's
//     other entries carry one.
//
// Every other plugin, and every other file in <marketplace>, is left as it is:
// osdlc/marketplace also holds `sdlc`, which another repository publishes.
// Prints one line per plugin and harness. Node 22 or later, no dependencies.

import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** Where each harness keeps its packs, its marketplace manifest and its pack manifest. */
export const HARNESSES = [
  {
    name: 'claude',
    packs: '.claude-plugin/packs',
    manifest: '.claude-plugin/marketplace.json',
    packManifest: '.claude-plugin/plugin.json',
  },
  {
    name: 'codex',
    packs: '.agents/packs',
    manifest: '.agents/plugins/marketplace.json',
    packManifest: '.codex-plugin/plugin.json',
  },
  {
    name: 'cursor',
    packs: '.cursor-plugin/packs',
    manifest: '.cursor-plugin/marketplace.json',
    packManifest: '.cursor-plugin/plugin.json',
  },
  { name: 'pi', packs: '.pi/packs', manifest: null, packManifest: 'package.json' },
]

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'))
const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`)

/**
 * Merge `built`'s entries for `plugins` into `target`, a marketplace manifest. An entry
 * that replaces one keeps its place; a new one goes in name order. `versions` maps a
 * plugin to its pack version, written when the target's entries carry versions.
 */
export function mergeManifest(target, built, plugins, versions) {
  const entries = [...(target.plugins ?? [])]
  const versioned = entries.some((e) => typeof e.version === 'string')
  for (const name of plugins) {
    const entry = built.plugins.find((e) => e.name === name)
    if (!entry) throw new Error(`the built manifest has no entry for ${name}`)
    const next = { ...entry }
    if (versioned && next.version === undefined && versions[name]) next.version = versions[name]
    const at = entries.findIndex((e) => e.name === name)
    if (at !== -1) entries[at] = next
    else {
      const before = entries.findIndex((e) => e.name > name)
      entries.splice(before === -1 ? entries.length : before, 0, next)
    }
  }
  return { ...target, plugins: entries }
}

/** Publish every plugin in `build` into `marketplace`. Returns the lines it reports. */
export function publish(build, marketplace) {
  const report = []
  for (const h of HARNESSES) {
    const packs = join(build, h.packs)
    if (!existsSync(packs)) throw new Error(`${packs} is missing: build every harness`)
    const plugins = readdirSync(packs, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
    const versions = {}
    for (const p of plugins) {
      const manifest = readJson(join(packs, p, h.packManifest))
      versions[p] = manifest.version
      const dest = join(marketplace, h.packs, p)
      rmSync(dest, { recursive: true, force: true })
      cpSync(join(packs, p), dest, { recursive: true })
      report.push(`${h.name}/${p}  ${manifest.version ?? 'no version'}`)
    }
    if (h.manifest) {
      const targetPath = join(marketplace, h.manifest)
      if (!existsSync(targetPath)) throw new Error(`${targetPath} is missing`)
      const merged = mergeManifest(
        readJson(targetPath),
        readJson(join(build, h.manifest)),
        plugins,
        versions,
      )
      writeJson(targetPath, merged)
    }
  }
  return report
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [build, marketplace] = process.argv.slice(2)
  if (!build || !marketplace) {
    console.error('usage: publish-marketplace.mjs <build> <marketplace>')
    process.exit(2)
  }
  for (const line of publish(build, marketplace)) console.log(line)
}
