import { afterAll, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { canon, compare, parseLines } from '../scripts/diff.mjs'

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts/diff.mjs')
const root = mkdtempSync(join(tmpdir(), 'conformance-diff-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

let n = 0
const file = (lines) => {
  const p = join(root, `f${n++}.jsonl`)
  writeFileSync(
    p,
    lines.map((l) => (typeof l === 'string' ? l : JSON.stringify(l))).join('\n') + '\n',
  )
  return p
}
// The child runs node on purpose: the script ships as plain node.
const run = (...args) => {
  const r = spawnSync('node', [SCRIPT, ...args], { encoding: 'utf8' })
  return { code: r.status, out: r.stdout, err: r.stderr }
}

describe('canon', () => {
  test('ignores key order, nested too', () => {
    expect(canon({ b: 1, a: { d: 2, c: 3 } })).toBe(canon({ a: { c: 3, d: 2 }, b: 1 }))
  })
  test('sorts by key alone, so values that stringify alike do not tie', () => {
    expect(canon({ a: 'b,c', 'a,b': 'c' })).toBe(canon({ 'a,b': 'c', a: 'b,c' }))
  })
  test('does not call toString on nested values', () => {
    expect(() => canon({ x: { toString: 0 }, y: 1 })).not.toThrow()
  })
  test('keeps array order', () => {
    expect(canon([1, 2])).not.toBe(canon([2, 1]))
  })
})

describe('parseLines', () => {
  test('keeps -0 apart from 0', () => {
    const [a, b] = parseLines('{"v":-0}\n{"v":0}\n')
    expect(canon(a)).not.toBe(canon(b))
  })
  test('keeps integers past 2^53 exact', () => {
    const [a, b] = parseLines('{"v":9007199254740993}\n{"v":9007199254740992}\n')
    expect(canon(a)).not.toBe(canon(b))
  })
  test('reads 1.0 and 1 as the same number', () => {
    const [a, b] = parseLines('{"v":1.0}\n{"v":1}\n')
    expect(canon(a)).toBe(canon(b))
  })
})

describe('compare', () => {
  test('reports differing fields, including one missing on a side', () => {
    const { byField } = compare([{ id: 1, x: 1, y: 2 }], [{ id: 1, x: 2 }])
    expect([...byField.keys()].sort()).toEqual(['x', 'y'])
  })
  test('refuses outputs shorter than the inputs', () => {
    const r = compare([{ id: 1 }], [{ id: 1 }], [{ id: 1 }, { id: 2 }])
    expect(r.problem).toContain('stop early')
  })
  test('refuses ids that do not match the inputs', () => {
    expect(compare([{ id: 2 }], [{ id: 2 }], [{ id: 1 }]).problem).toContain('ids differ')
  })
})

describe('the command', () => {
  test('exits 0 with no differences', () => {
    const a = file([{ id: 1, v: { a: 1, b: 2 } }])
    const b = file(['{"id":1,"v":{"b":2,"a":1}}'])
    const r = run(a, b)
    expect(r.code).toBe(0)
    expect(r.out).toContain('no differences in 1 lines')
  })
  test('exits 1 and prints the input of a differing line', () => {
    const r = run(file([{ id: 1, v: 3 }]), file([{ id: 1, v: 4 }]), file([{ id: 1, text: 'x' }]))
    expect(r.code).toBe(1)
    expect(r.out).toContain('v: 1 of 1 lines differ')
    expect(r.out).toContain('"text":"x"')
  })
  test('exits 1 when line counts differ', () => {
    expect(run(file([{ id: 1 }, { id: 2 }]), file([{ id: 1 }])).code).toBe(1)
  })
  test('exits 2 without two files', () => {
    expect(run().code).toBe(2)
  })
  test('fails on malformed JSON', () => {
    expect(run(file(['{']), file([{ id: 1 }])).code).not.toBe(0)
  })
})
