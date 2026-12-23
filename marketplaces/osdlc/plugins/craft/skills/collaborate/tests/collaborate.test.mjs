/**
 * The collaborate skill on parley's document mode. The first group checks the note: the three
 * safety rules verbatim, and the commands and flags it names. The second has one case per rule,
 * but each checks what parley does (the page reads the file fresh, parley never writes it, a
 * proposed change shows on its thread unwritten), not what an agent following the note does. They
 * cannot fail if the note's procedure drifts; the verbatim check is the only guard on that.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
// Long-lived process management: the test holds `parley serve` open while it runs, which the
// capture-only command seam cannot do.
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PARLEY = join(dirname(createRequire(import.meta.url).resolve('@osdlc/parley')), 'parley.js')
const NOTE = readFileSync(join(HERE, '..', 'collaborate.md'), 'utf8')
const RULES = [
  'Re-read the file before acting.',
  "Never overwrite the person's text.",
  'Show every change before writing it.',
]

const root = mkdtempSync(join(tmpdir(), 'collaborate-'))
const state = join(root, 'state')
const file = join(root, 'Plan.md')
const TEXT = '# Plan\n\n## Goals\n\nShip it.\n\n@agent:draft the risks\n'
// The child runs node on purpose: the bundle is a plain node script, whichever runner runs this test.
const env = { ...process.env, XDG_STATE_HOME: state }
const parley = (...args) => {
  const r = spawnSync('node', [PARLEY, ...args], { cwd: root, encoding: 'utf8', env })
  return { code: r.status, out: r.stdout + r.stderr }
}

describe('the note', () => {
  test('states the three safety rules verbatim', () => {
    for (const rule of RULES) expect(NOTE).toContain(rule)
  })

  // Every `parley <command> ... --flag` the note names must appear in that command's --help.
  const wanted = new Map()
  for (const [, cmd, rest] of NOTE.matchAll(/`parley ([a-z]+)([^`]*)`/g)) {
    if (!wanted.has(cmd)) wanted.set(cmd, new Set())
    for (const [flag] of rest.matchAll(/--[a-z][a-z-]*/g)) wanted.get(cmd).add(flag)
  }
  test('names serve, answers and stop', () => {
    expect([...wanted.keys()].sort()).toEqual(['answers', 'serve', 'stop'])
  })
  for (const [cmd, flags] of wanted)
    test(`parley ${cmd} --help lists ${[...flags].join(' ') || 'the command'}`, () => {
      const r = parley(cmd, '--help')
      expect(r.code, r.out).toBe(0)
      for (const flag of flags) expect(r.out).toContain(flag)
    })
})

describe('the safety rules on document mode', () => {
  let server
  let base
  beforeAll(async () => {
    mkdirSync(join(root, '.git'))
    writeFileSync(file, TEXT)
    server = spawn('node', [PARLEY, 'serve', 'Plan.md', '--port', '0', '--json'], {
      cwd: root,
      env,
    })
    base = await new Promise((done, fail) => {
      let out = ''
      server.stdout.on('data', (d) => {
        out += d
        const line = out.split('\n').find((l) => l.startsWith('{'))
        if (line) done(new URL(JSON.parse(line).url).origin)
      })
      server.on('exit', (code) => fail(new Error(`serve exited ${code}: ${out}`)))
    })
  })
  afterAll(() => {
    server?.kill()
    rmSync(root, { recursive: true, force: true })
  })

  test('re-read the file before acting: the page and answers read the file as it is now', async () => {
    expect(await (await fetch(`${base}/d/plan`)).text()).toContain('Ship it.')
    writeFileSync(file, TEXT.replace('Ship it.', 'Ship it on Friday.'))
    expect(await (await fetch(`${base}/d/plan`)).text()).toContain('Ship it on Friday.')
    writeFileSync(file, TEXT)
  })

  test("never overwrite the person's text: a comment and a reply leave the file as it was", async () => {
    const got = await fetch(`${base}/a/plan`)
    const answers = await got.json()
    const comment = { id: 'c1', node: 's-goals', text: 'Which risks?', at: 't', sent: 't' }
    const put = await fetch(`${base}/a/plan`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json', 'if-match': got.headers.get('etag') },
      body: JSON.stringify({ ...answers, comments: [comment] }),
    })
    expect(put.status).toBe(200)
    expect(parley('answers', 'plan', '.').out).toContain('Which risks?')
    const r = parley('answers', 'plan', '.', '--reply', 'c1', '--text', 'Rollback and data loss.')
    expect(r.code, r.out).toBe(0)
    expect(readFileSync(file, 'utf8')).toBe(TEXT)
    const saved = JSON.parse(readFileSync(join(root, 'plan.answers.json'), 'utf8'))
    expect(saved.comments[0].replies[0].text).toBe('Rollback and data loss.')
  })

  test('show every change before writing it: a proposed change shows on its thread, unwritten', async () => {
    const proposal = 'Proposed under Goals:\n\n## Risks\n\n- Rollback loses data.'
    const r = parley('answers', 'plan', '.', '--reply', 'c1', '--text', proposal)
    expect(r.code, r.out).toBe(0)
    const page = await (await fetch(`${base}/a/plan`)).json()
    expect(page.comments[0].replies.map((m) => m.text)).toContain(proposal)
    expect(readFileSync(file, 'utf8')).not.toContain('## Risks')
  })
})
