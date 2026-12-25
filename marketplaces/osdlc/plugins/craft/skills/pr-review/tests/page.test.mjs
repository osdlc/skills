import { describe, expect, setDefaultTimeout, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// Building a page starts node about ten times. That takes over a second on an idle machine, and on a
// busy CI runner a test that builds two pages passed bun's default limit of 5 seconds.
setDefaultTimeout(60_000)

const HERE = dirname(fileURLToPath(import.meta.url))
const SKILLS = join(HERE, '..', '..')
const PARLEY = join(dirname(createRequire(import.meta.url).resolve('@osdlc/parley')), 'parley.js')
const SKILL = join(HERE, '..', 'pr-review.md')
const NOTE = join(HERE, '..', 'references', 'parley-page.md')

// The child runs node on purpose: the bundle is a plain node script, whichever runner runs this test.
const parley = (...args) => {
  const r = spawnSync('node', [PARLEY, ...args], { encoding: 'utf8' })
  return { code: r.status, out: r.stdout + r.stderr }
}

const note = readFileSync(NOTE, 'utf8')

describe('the page note matches the bundle', () => {
  // Every `parley <command> ... --flag` the note names must appear in that command's --help.
  const wanted = new Map()
  for (const [, cmd, rest] of note.matchAll(/`parley ([a-z]+)([^`]*)`/g)) {
    if (!wanted.has(cmd)) wanted.set(cmd, new Set())
    for (const [flag] of rest.matchAll(/--[a-z][a-z-]*/g)) wanted.get(cmd).add(flag)
  }

  test('the note names commands', () => {
    expect(wanted.size).toBeGreaterThanOrEqual(3)
  })

  for (const [cmd, flags] of wanted) {
    test(`parley ${cmd} --help lists ${[...flags].join(' ') || 'the command'}`, () => {
      const r = parley(cmd, '--help')
      expect(r.code, r.out).toBe(0)
      for (const flag of flags) expect(r.out).toContain(flag)
    })
  }

  // The table's second column names block types in backticks: each must exist.
  const types = new Set()
  for (const row of note.split('\n').filter((l) => /^\| `/.test(l))) {
    const cell = row.split('|')[2]
    types.add(cell.match(/`([a-z]+)`/)[1])
  }
  test('the note names the block types', () => {
    expect([...types].sort()).toEqual(['checklist', 'diff', 'prose', 'question', 'table'])
  })
  for (const t of types) {
    test(`parley block ${t} exists`, () => {
      expect(parley('block', t).code).toBe(0)
    })
  }
})

// --- Build the page the way the note says: parley new, then parley add per block. ---

const REVIEW_STATE = join(HERE, '..', 'scripts/review-state.mjs')
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', ...opts })
  return { code: r.status, out: (r.stdout ?? '') + (r.stderr ?? ''), stdout: r.stdout ?? '' }
}
const DIFF =
  'diff --git a/a.ts b/a.ts\n--- a/a.ts\n+++ b/a.ts\n@@ -1 +1 @@\n-const a = 1\n+const a = 2\n'

// The id the note gives: repo name, PR number, first 7 characters of the head.
const pageId = (repo, number, head) => `pr-review-${repo}-${number}-${head.slice(0, 7)}`

// Findings as the draft holds them: page ids d-1.., a line or none.
const FINDINGS = [
  { title: 'Magic number', path: 'a.ts', line: 1, severity: 'warn', body: 'Name it.' },
  { title: 'No test for the new path', path: null, line: null, severity: 'bad', body: 'Add one.' },
  { title: 'Unclear name', path: 'a.ts', line: 1, severity: 'warn', body: 'Rename it.' },
]

function blocksFor(findings) {
  const placed = findings.map((f, i) => ({ ...f, id: `d-${i + 1}` })).filter((f) => f.path)
  const unplaced = findings.map((f, i) => ({ ...f, id: `d-${i + 1}` })).filter((f) => !f.path)
  const all = findings.map((f, i) => ({ ...f, id: `d-${i + 1}` }))
  const blocks = [
    {
      id: 'summary',
      type: 'prose',
      tone: 'note',
      text: 'Changes needed first. Full review of `abc1234`.',
    },
    {
      id: 'pr',
      type: 'table',
      layout: 'fields',
      columns: [
        { id: 'field', title: 'Field' },
        { id: 'value', title: 'Value' },
      ],
      rows: [{ id: 'title', cells: { field: 'Title', value: 'Rename a' } }],
    },
    {
      id: 'checks',
      type: 'table',
      columns: [
        { id: 'name', title: 'Check' },
        { id: 'bucket', title: 'State', kind: 'state' },
      ],
      states: { pass: 'ok', fail: 'bad', pending: 'warn', skipping: 'skip', cancel: 'skip' },
      rows: ['pass', 'fail', 'pending', 'skipping', 'cancel'].map((b) => ({
        id: `c-${b}`,
        cells: { name: `check ${b}`, bucket: b },
      })),
      tally: 'bucket',
    },
    {
      id: 'threads',
      type: 'table',
      columns: [
        { id: 'author', title: 'Author' },
        { id: 'where', title: 'Where' },
        { id: 'text', title: 'Comment' },
      ],
      rows: [{ id: 't-1', cells: { author: 'bob', where: 'a.ts:1', text: 'Why 2?' } }],
    },
    {
      id: 'previous',
      type: 'checklist',
      items: [
        { id: 'prev-1', title: 'Name the constant', state: 'done' },
        { id: 'prev-2', title: 'Cover the error path', state: 'todo' },
      ],
    },
    {
      id: 'change',
      type: 'diff',
      diff: DIFF,
      findings: placed.map((f) => ({
        id: f.id,
        title: f.title,
        file: f.path,
        line: f.line,
        severity: f.severity,
        summary: f.body,
      })),
    },
  ]
  if (unplaced.length) {
    blocks.push({
      id: 'unplaced',
      type: 'checklist',
      items: unplaced.map((f) => ({ id: f.id, title: f.title, state: 'todo' })),
    })
  }
  blocks.push({
    id: 'decide',
    type: 'question',
    questions: [
      ...all.map((f) => ({
        id: `post-${f.id}`,
        prompt: `Post "${f.title}"?`,
        kind: 'single',
        about: f.id,
        recommended: 'post',
        options: [
          { id: 'post', title: 'Post' },
          { id: 'drop', title: 'Drop' },
        ],
      })),
      { id: 'pr-note', prompt: 'A note for the PR summary, if any', kind: 'text' },
    ],
  })
  return blocks
}

function buildPage(dir, id, findings) {
  const n = run('node', [PARLEY, 'new', id, join(dir, 'docs', 'parley')], { cwd: dir })
  expect(n.code, n.out).toBe(0)
  const [summary, ...rest] = blocksFor(findings)
  const set = run(
    'node',
    [
      PARLEY,
      'set',
      join(dir, 'docs', 'parley', `${id}.json`),
      'summary',
      'tone=note',
      `text=${summary.text}`,
    ],
    { cwd: dir },
  )
  expect(set.code, set.out).toBe(0)
  for (const block of rest) {
    const a = run('node', [PARLEY, 'add', id, '--in', id, '--from', '-', '--json'], {
      cwd: dir,
      input: JSON.stringify(block),
    })
    expect(a.code, a.out).toBe(0)
  }
  // The handoff says to clear warnings too, so anything but a bare ok fails.
  const c = run('node', [PARLEY, 'check', join(dir, 'docs', 'parley', `${id}.json`)])
  expect(c.code, c.out).toBe(0)
  expect(c.out).toContain(': ok')
  expect(c.out).not.toMatch(/warn/i)
}

const scratch = () => mkdtempSync(join(tmpdir(), 'pr-review-page-'))

describe('the document the note describes', () => {
  test('built with new and add, it checks clean: threads, cancel and unplaced findings included', () => {
    const dir = scratch()
    buildPage(dir, pageId('dev', 123, 'abcdef0123456789'), FINDINGS)
  })

  test('a page without unplaced findings or threads still checks clean', () => {
    const dir = scratch()
    buildPage(dir, pageId('dev', 124, 'abcdef0123456789'), [FINDINGS[0]])
  })

  test('the id changes with the repo, the number and the head', () => {
    const a = pageId('dev', 5, 'aaaaaaa1')
    expect(
      new Set([
        a,
        pageId('other', 5, 'aaaaaaa1'),
        pageId('dev', 6, 'aaaaaaa1'),
        pageId('dev', 5, 'bbbbbbb1'),
      ]).size,
    ).toBe(4)
  })

  test('a new head gets a fresh document with no verdict, while the old id is refused', () => {
    const dir = scratch()
    const folder = join(dir, 'docs', 'parley')
    const old = pageId('dev', 9, '1111111aaa')
    buildPage(dir, old, FINDINGS)
    expect(run('node', [PARLEY, 'new', old, folder], { cwd: dir }).code).not.toBe(0)
    const next = pageId('dev', 9, '2222222bbb')
    buildPage(dir, next, FINDINGS)
    const r = run('node', [PARLEY, 'answers', next, '--json', folder], { cwd: dir })
    expect(JSON.parse(r.stdout).verdict).toBe('reviewing')
  })
})

describe('record runs after the verdict, for the kept findings', () => {
  test('page ids map to record ids; dropped findings never reach the index', () => {
    const dir = scratch()
    const remote = join(dir, 'remote.git')
    run('git', ['init', '-q', '--bare', remote])
    run('git', ['init', '-q', join(dir, 'w')])
    const w = join(dir, 'w')
    run(
      'git',
      ['-c', 'user.email=a@b', '-c', 'user.name=a', 'commit', '-q', '--allow-empty', '-m', 'i'],
      { cwd: w },
    )
    const head = run('git', ['rev-parse', 'HEAD'], { cwd: w }).stdout.trim()
    const rs = (...args) => run('node', [REVIEW_STATE, ...args, '--remote', remote], { cwd: w })

    expect(rs('claim', '7', '--owner', 's').code).toBe(0)
    // The page holds d-1..d-3. Nothing is recorded yet.
    expect(JSON.parse(rs('read', '7').stdout).state.findings).toEqual([])

    // The verdict drops d-2. The kept findings go to record in page order.
    const answers = { 'post-d-1': 'post', 'post-d-2': 'drop', 'post-d-3': 'post' }
    const kept = FINDINGS.map((f, i) => ({ ...f, page: `d-${i + 1}` })).filter(
      (f) => answers[`post-${f.page}`] === 'post',
    )
    const file = join(dir, 'findings.json')
    writeFileSync(
      file,
      JSON.stringify(kept.map(({ path, line, title }) => ({ path, line, title }))),
    )
    const rec = rs(
      'record',
      '7',
      '--owner',
      's',
      '--head',
      head,
      '--base',
      head,
      '--findings',
      file,
    )
    expect(rec.code, rec.out).toBe(0)
    const ids = JSON.parse(rec.stdout).ids
    const byPage = Object.fromEntries(ids.map(({ index, id }) => [kept[index].page, id]))
    expect(byPage).toEqual({ 'd-1': 'r1-1', 'd-3': 'r1-2' })

    const state = JSON.parse(rs('read', '7').stdout).state
    expect(state.round).toBe(1)
    expect(state.findings.map((f) => f.title)).toEqual(['Magic number', 'Unclear name'])
    expect(state.findings.every((f) => f.status === 'open')).toBe(true)
  })
})

describe('the wait', () => {
  test('answers has --timeout and claim renews for the same owner', () => {
    expect(parley('answers', '--help').out).toContain('--timeout')
    expect(note).toMatch(/--timeout\s+1500/)
    expect(note).toMatch(/exit\s+4/)
    expect(note).toMatch(/Re-read\s+`headRefOid`/)
  })
})

describe('the skill points at the note', () => {
  const skill = readFileSync(SKILL, 'utf8')
  test('--page is in the usage and links the note', () => {
    expect(skill).toContain('[--page]')
    expect(skill).toContain('[[parley-page]]')
  })
  test('the note keeps the no-approve rule and the hand-off', () => {
    expect(note).toContain('[[parley-handoff]]')
    expect(note).toMatch(/event\s+stays\s+`COMMENT`/)
    expect(note).toMatch(/Never\s+merge,\s+approve\s+or\s+resolve/)
  })
  test('the note adds no second state implementation', () => {
    expect(note).not.toContain('refs/pr-review')
    expect(note).toContain('`claim`')
  })
})
