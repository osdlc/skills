import { afterAll, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PARLEY = join(dirname(createRequire(import.meta.url).resolve('@osdlc/parley')), 'parley.js')
const NOTE = join(HERE, '..', 'decision-make.md')
const root = mkdtempSync(join(tmpdir(), 'decision-make-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

// The child runs node on purpose: the bundle is a plain node script, whichever runner runs this test.
const parley = (args, input) => {
  const r = spawnSync('node', [PARLEY, ...args], { cwd: root, encoding: 'utf8', input })
  return { code: r.status, out: r.stdout + r.stderr }
}
const addBlock = (doc, block, ...extra) =>
  parley(['add', doc, '--in', doc, ...extra, '--from', '-', '--json'], JSON.stringify(block))

const sampleBlocks = (recommended) => ({
  prior: {
    id: 'prior-art',
    type: 'prose',
    title: 'Prior art',
    text: 'Notes app: adopt, local storage.',
  },
  tradeoffs: {
    id: 'store-choice',
    type: 'tradeoffs',
    question: 'q-store',
    criteria: [{ id: 'c-ops', title: 'Operational cost', weight: 2 }],
    scores: [
      { criterion: 'c-ops', option: 'db', score: 3 },
      { criterion: 'c-ops', option: 'local', score: 5 },
    ],
  },
  question: {
    id: 'decide',
    type: 'question',
    questions: [
      {
        id: 'q-store',
        prompt: 'Where should drafts be stored?',
        kind: 'single',
        recommended,
        options: [
          { id: 'db', title: 'In the database', detail: 'Costs a table. Forecloses offline use.' },
          {
            id: 'local',
            title: 'In the browser',
            detail: 'Costs sync. Nothing to run, so chosen.',
          },
        ],
      },
      {
        id: 'q-reopen',
        prompt: 'What would reopen this choice? Proposed: drafts must reach a second device.',
        kind: 'text',
      },
    ],
  },
})

/** Build the page the way the note says: criteria before the question. */
function build(id, recommended) {
  const b = sampleBlocks(recommended)
  expect(parley(['new', id, '--title', 'Where should drafts be stored?']).code).toBe(0)
  expect(addBlock(id, b.prior).code).toBe(0)
  const q = addBlock(id, b.question)
  if (q.code !== 0) return q
  const t = addBlock(id, b.tradeoffs, '--before', 'decide')
  expect(t.code, t.out).toBe(0)
  return parley(['check', `docs/parley/${id}.json`])
}

describe('decision page built with the parley commands', () => {
  test('a sample decision passes parley check, criteria before the question', () => {
    const check = build('drafts', 'local')
    expect(check.code, check.out).toBe(0)
    const doc = JSON.parse(readFileSync(join(root, 'docs/parley/drafts.json'), 'utf8'))
    expect(doc.blocks.map((b) => b.type)).toEqual(['prose', 'prose', 'tradeoffs', 'question'])
  })

  test('add rejects recommended naming a missing option', () => {
    const rejected = build('bad', 'nope')
    expect(rejected.code).not.toBe(0)
    expect(rejected.out).toContain('is not an option id')
  })
})

describe('the note matches the bundle', () => {
  // Every `parley <command> ... --flag` the note names must appear in that command's --help.
  const note = readFileSync(NOTE, 'utf8')
  const spans = [...note.matchAll(/`parley ([a-z]+)([^`]*)`/g)]
  const wanted = new Map()
  for (const [, cmd, rest] of spans) {
    for (const [flag] of rest.matchAll(/--[a-z][a-z-]*/g)) {
      if (!wanted.has(cmd)) wanted.set(cmd, new Set())
      wanted.get(cmd).add(flag)
    }
  }

  test('the note names flags', () => {
    expect(wanted.size).toBeGreaterThanOrEqual(2)
  })

  for (const [cmd, flags] of wanted) {
    test(`parley ${cmd} --help lists ${[...flags].join(' ')}`, () => {
      const help = parley([cmd, '--help'])
      expect(help.code, help.out).toBe(0)
      for (const flag of flags) expect(help.out).toContain(flag)
    })
  }
})
