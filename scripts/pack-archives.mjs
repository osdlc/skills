#!/usr/bin/env node
// Pack the plugins a skillwright build made into the files a release carries.
//
//   node scripts/pack-archives.mjs <build> <out>
//
// <build> is the built marketplace, `dist/osdlc`. <out> is emptied first. It gets:
//
//   <plugin>-<version>.zip             the Claude plugin, for Claude's "Upload plugin" and for
//                                      `claude --plugin-dir` and `--plugin-url`
//   <plugin>-<version>.tar.gz          the same files, for tools that take a tarball
//   <plugin>-<version>-skill-<s>.zip   one skill, for Claude's "Upload skill"
//   <marketplace>-packs.tar.gz         the whole build, every harness, with LICENSE and NOTICE at
//                                      the top. osdlc/marketplace is assembled from this file.
//   SHA256SUMS                         the checksum of each file above
//
// Claude's uploads take a zip, not a tarball. A plugin archive holds one folder named after the
// plugin, with LICENSE and NOTICE added. A skill zip holds one folder named after the skill. Its
// frontmatter keeps only the keys of the Agent Skills specification, because Claude's skill
// upload refuses others such as `argument-hint`. A skill that reads a file of its plugin outside
// its own folder would break alone, so it gets no zip and is reported.
//
// Node 22 or later and the `zip` and `tar` commands, no other dependencies.

import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve, sep } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')

/** The frontmatter keys of https://agentskills.io/specification. */
const SKILL_KEYS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
])

const folders = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()

/** `text`, a SKILL.md, without the top-level frontmatter keys the specification does not name. */
export function specFrontmatter(text) {
  const match = /^---\n([\s\S]*?\n)---\n/.exec(text)
  if (!match) throw new Error('SKILL.md has no frontmatter')
  let keep = true
  const lines = match[1].split('\n').filter((line) => {
    const key = /^([\w-]+):/.exec(line)?.[1]
    if (key) keep = SKILL_KEYS.has(key)
    return keep || line === ''
  })
  // Claude's skill upload refuses angle brackets in a description.
  if (lines.some((line) => /^description:.*[<>]/.test(line)))
    throw new Error('the description has an angle bracket, which Claude refuses on upload')
  return `---\n${lines.join('\n')}---\n${text.slice(match[0].length)}`
}

/** The files outside `skill` that its markdown names, by relative path or from the plugin root. */
export function outsideFiles(skill, plugin) {
  const found = new Set()
  for (const file of readdirSync(skill, { recursive: true })) {
    if (!file.endsWith('.md')) continue
    const path = join(skill, file)
    const text = readFileSync(path, 'utf8')
    const targets = [
      ...[...text.matchAll(/(?:\.\.\/)+[\w./-]+/g)].map((m) => resolve(dirname(path), m[0])),
      ...[...text.matchAll(/\$\{?CLAUDE_PLUGIN_ROOT\}?\/([\w./-]+)/g)].map((m) =>
        resolve(plugin, m[1]),
      ),
    ].map((t) => t.replace(/\.$/, ''))
    for (const t of targets) {
      if (!t.startsWith(resolve(skill) + sep) && existsSync(t)) found.add(t)
    }
  }
  return [...found].sort()
}

// COPYFILE_DISABLE keeps macOS tar from adding `._` files.
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, env: { ...process.env, COPYFILE_DISABLE: '1' } })
const zip = (out, cwd, folder) => run('zip', ['-qrX', out, folder], cwd)
const tar = (out, cwd, folder) => run('tar', ['-czf', out, folder], cwd)

/** Pack every plugin in `build` into `out`. Returns the lines it reports. */
export function pack(build, out) {
  build = resolve(build)
  out = resolve(out)
  const report = []
  const packs = join(build, '.claude-plugin/packs')
  if (!existsSync(packs)) throw new Error(`${packs} is missing: run scripts/skillwright build`)
  rmSync(out, { recursive: true, force: true })
  mkdirSync(out, { recursive: true })
  const stage = mkdtempSync(join(tmpdir(), 'pack-archives-'))
  try {
    for (const plugin of folders(packs)) {
      const source = join(packs, plugin)
      const manifest = JSON.parse(readFileSync(join(source, '.claude-plugin/plugin.json'), 'utf8'))
      if (!manifest.version) throw new Error(`${plugin} has no version`)
      const name = `${plugin}-${manifest.version}`

      const staged = join(stage, 'plugins', plugin)
      cpSync(source, staged, { recursive: true })
      for (const f of ['LICENSE', 'NOTICE']) copyFileSync(join(ROOT, f), join(staged, f))
      zip(join(out, `${name}.zip`), dirname(staged), plugin)
      tar(join(out, `${name}.tar.gz`), dirname(staged), plugin)
      report.push(`${name}.zip`, `${name}.tar.gz`)

      const skills = join(source, 'skills')
      for (const skill of existsSync(skills) ? folders(skills) : []) {
        const outside = outsideFiles(join(skills, skill), source)
        if (outside.length > 0) {
          const files = outside.map((f) => f.slice(source.length + 1)).join(', ')
          report.push(`${skill}: no skill zip, it reads ${files}`)
          continue
        }
        const dest = join(stage, 'skills', plugin, skill)
        cpSync(join(skills, skill), dest, { recursive: true })
        const note = join(dest, 'SKILL.md')
        try {
          writeFileSync(note, specFrontmatter(readFileSync(note, 'utf8')))
        } catch (e) {
          throw new Error(`${plugin}/${skill}: ${e.message}`)
        }
        for (const f of ['LICENSE', 'NOTICE']) copyFileSync(join(ROOT, f), join(dest, f))
        zip(join(out, `${name}-skill-${skill}.zip`), dirname(dest), skill)
        report.push(`${name}-skill-${skill}.zip`)
      }
    }
    const marketplace = basename(build)
    const whole = join(stage, 'whole', marketplace)
    cpSync(build, whole, { recursive: true })
    for (const f of ['LICENSE', 'NOTICE']) copyFileSync(join(ROOT, f), join(whole, f))
    tar(join(out, `${marketplace}-packs.tar.gz`), dirname(whole), marketplace)
    report.push(`${marketplace}-packs.tar.gz`)
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
  const sums = readdirSync(out)
    .sort()
    .map((f) => `${createHash('sha256').update(readFileSync(join(out, f))).digest('hex')}  ${f}\n`)
  writeFileSync(join(out, 'SHA256SUMS'), sums.join(''))
  return report
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [build, out] = process.argv.slice(2)
  if (!build || !out) {
    console.error('usage: pack-archives.mjs <build> <out>')
    process.exit(2)
  }
  for (const line of pack(build, out)) console.log(line)
}
