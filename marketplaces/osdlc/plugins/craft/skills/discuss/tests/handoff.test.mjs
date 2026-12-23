import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const SKILLS = join(HERE, '..', '..')
const PARLEY = join(dirname(createRequire(import.meta.url).resolve('@osdlc/parley')), 'parley.js')
const NOTES = [
  join(SKILLS, '..', 'references', 'parley-handoff.md'),
  join(SKILLS, 'discuss', 'discuss.md'),
  join(SKILLS, 'explain', 'explain.md'),
  join(SKILLS, 'decision-make', 'decision-make.md'),
]

// The child runs node on purpose: the bundle is a plain node script, whichever runner runs this test.
const help = (cmd) => {
  const r = spawnSync('node', [PARLEY, cmd, '--help'], { encoding: 'utf8' })
  return { code: r.status, out: r.stdout + r.stderr }
}

describe('the hand-off notes match the bundle', () => {
  // Every `parley <command> ... --flag` the notes name must appear in that command's --help.
  const wanted = new Map()
  for (const file of NOTES) {
    const text = readFileSync(file, 'utf8')
    for (const [, cmd, rest] of text.matchAll(/`parley ([a-z]+)([^`]*)`/g)) {
      if (!wanted.has(cmd)) wanted.set(cmd, new Set())
      for (const [flag] of rest.matchAll(/--[a-z][a-z-]*/g)) wanted.get(cmd).add(flag)
    }
  }

  test('the notes name commands', () => {
    expect(wanted.size).toBeGreaterThanOrEqual(5)
  })

  for (const [cmd, flags] of wanted) {
    test(`parley ${cmd} --help lists ${[...flags].join(' ') || 'the command'}`, () => {
      const r = help(cmd)
      expect(r.code, r.out).toBe(0)
      for (const flag of flags) expect(r.out).toContain(flag)
    })
  }
})

describe('parley is optional', () => {
  const ref = readFileSync(NOTES[0], 'utf8')
  test('the hand-off says to continue when parley cannot run', () => {
    expect(ref).toMatch(/do\s+not\s+stop/)
    expect(ref).not.toContain('plugin install')
  })
  for (const file of NOTES.slice(1)) {
    test(`${file.split('/').pop()} points at the hand-off`, () => {
      expect(readFileSync(file, 'utf8')).toContain('[[parley-handoff]]')
    })
  }
})
