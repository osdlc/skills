import { afterAll, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  addStep,
  checkSteps,
  findBlocks,
  initText,
  nodeId,
  nextSteps,
  parseSteps,
  pickBlock,
  renderBlock,
  setState,
  summary,
} from '../scripts/plan.mjs'

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts/plan.mjs')
const root = mkdtempSync(join(tmpdir(), 'plan-track-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

// The child runs node on purpose: the script ships as plain node.
const run = (...args) => {
  const r = spawnSync('node', [SCRIPT, ...args], { cwd: root, encoding: 'utf8' })
  return { code: r.status, out: r.stdout, err: r.stderr }
}
let n = 0
const fileWith = (text) => {
  const f = join(root, `f${n++}.md`)
  writeFileSync(f, text)
  return f
}
const block = (id, ...body) => [
  `<!-- plan-track:begin id=${id} -->`,
  ...body,
  `<!-- plan-track:end id=${id} -->`,
]

describe('parse', () => {
  test('reads id, text, after, state and parent', () => {
    const ls = block(
      'p',
      '- [ ] t1 First',
      '- [x] t2 Second (after: t1)',
      '- [ ] t3 Third (after: t1, t2) #doing',
      '  - [ ] t3a Sub #blocked',
      'Some prose that is not a step.',
    )
    const steps = parseSteps(ls, pickBlock(ls))
    expect(steps.map((s) => [s.id, s.text, s.after, s.state, s.parent])).toEqual([
      ['t1', 'First', [], 'todo', null],
      ['t2', 'Second', ['t1'], 'done', null],
      ['t3', 'Third', ['t1', 't2'], 'doing', null],
      ['t3a', 'Sub', [], 'blocked', 't3'],
    ])
  })

  test('skips lines inside the graph section', () => {
    const ls = block(
      'p',
      '- [ ] t1 A',
      '<!-- plan-track:graph:begin -->',
      '- [ ] ghost B',
      '<!-- plan-track:graph:end -->',
    )
    expect(parseSteps(ls, pickBlock(ls)).map((s) => s.id)).toEqual(['t1'])
  })

  test('rejects an unclosed block and asks for --id with several blocks', () => {
    expect(() => findBlocks(['<!-- plan-track:begin id=a -->'])).toThrow('no end marker')
    expect(() => pickBlock([...block('a'), ...block('b')])).toThrow('pass --id')
  })
})

describe('render', () => {
  const ls = block(
    'p',
    '- [x] t1 A',
    '- [ ] t2 B "quoted" (after: t1) #doing',
    '- [ ] t3 C (after: t2)',
  )
  const out = renderBlock(ls, pickBlock(ls)).join('\n')

  test('draws a node per step with its state class and an edge per after', () => {
    expect(out).toContain('```mermaid\nflowchart TD')
    expect(out).toContain('s_t1["t1 · A"]:::done')
    expect(out).toContain('s_t2["t2 · B #quot;quoted#quot;"]:::doing')
    expect(out).toContain('s_t3["t3 · C"]:::todo')
    expect(out).toContain('s_t1 --> s_t2')
    expect(out).toContain('s_t2 --> s_t3')
    for (const st of ['todo', 'doing', 'done', 'blocked']) expect(out).toContain(`classDef ${st} `)
  })

  test('writes the summary line', () => {
    expect(out).toContain('**1/3 done · 1 doing · 0 blocked**')
  })

  test('is idempotent', () => {
    const once = renderBlock(ls, pickBlock(ls))
    const twice = renderBlock(once, pickBlock(once))
    expect(twice).toEqual(once)
  })

  test('draws a sub-step with a dotted edge to its parent', () => {
    const sub = block('p', '- [ ] t1 A', '  - [ ] t1a B')
    expect(renderBlock(sub, pickBlock(sub)).join('\n')).toContain('s_t1a -.-> s_t1')
  })
})

describe('set and add', () => {
  const ls = block('p', '- [ ] t1 A', '- [ ] t2 B (after: t1)')

  test('set moves a step through every state', () => {
    const b = pickBlock(ls)
    expect(setState(ls, b, 't2', 'doing')[2]).toBe('- [ ] t2 B (after: t1) #doing')
    expect(setState(ls, b, 't2', 'blocked')[2]).toBe('- [ ] t2 B (after: t1) #blocked')
    expect(setState(ls, b, 't2', 'done')[2]).toBe('- [x] t2 B (after: t1)')
    const done = setState(ls, b, 't2', 'done')
    expect(setState(done, b, 't2', 'todo')[2]).toBe('- [ ] t2 B (after: t1)')
  })

  test('set rejects an unknown step and an unknown state', () => {
    expect(() => setState(ls, pickBlock(ls), 'zz', 'done')).toThrow('no step zz')
    expect(() => setState(ls, pickBlock(ls), 't1', 'finished')).toThrow('state must be')
  })

  test('add appends after the last step, or under a parent', () => {
    const added = addStep(ls, pickBlock(ls), 't3', 'C', { after: ['t1', 't2'] })
    expect(added[3]).toBe('- [ ] t3 C (after: t1, t2)')
    const nested = addStep(added, pickBlock(added), 't1a', 'Sub', { under: 't1' })
    expect(nested[2]).toBe('  - [ ] t1a Sub')
    expect(() => addStep(ls, pickBlock(ls), 't1', 'dup')).toThrow('already exists')
  })
})

describe('check', () => {
  const problems = (...body) => {
    const ls = block('p', ...body)
    return checkSteps(parseSteps(ls, pickBlock(ls)))
  }

  test('a sound plan has no problems', () => {
    expect(problems('- [ ] t1 A', '- [ ] t2 B (after: t1)')).toEqual([])
  })

  test('reports an unknown after id', () => {
    expect(problems('- [ ] t1 A (after: t9)')).toEqual(['t1: after names unknown id t9'])
  })

  test('reports a duplicate id', () => {
    expect(problems('- [ ] t1 A', '- [ ] t1 B')[0]).toContain('duplicate id t1')
  })

  test('reports a cycle', () => {
    const p = problems('- [ ] t1 A (after: t3)', '- [ ] t2 B (after: t1)', '- [ ] t3 C (after: t2)')
    expect(p).toHaveLength(1)
    expect(p[0]).toStartWith('cycle: ')
  })

  test('reports nesting deeper than one level', () => {
    expect(problems('- [ ] t1 A', '  - [ ] t1a B', '    - [ ] t1b C')).toEqual([
      't1b: nested more than one level',
    ])
  })

  test('reports an indented step with no parent, and a checked step with a tag', () => {
    expect(problems('  - [ ] t1 A')).toEqual(['t1: indented step has no parent step above it'])
    expect(problems('- [x] t1 A #doing')).toEqual(['t1: checked but tagged #doing'])
  })

  test('reports a step whose first word is not an id', () => {
    expect(problems('- [ ] Write tests')).toEqual([
      'line 2: "Write" is not a step id (want one like t1 or db-2)',
    ])
  })
})

describe('next and summary', () => {
  test('next is todo steps whose after, and their parent after, are done', () => {
    const ls = block(
      'p',
      '- [x] t1 A',
      '- [ ] t2 B (after: t1)',
      '- [ ] t3 C (after: t2)',
      '  - [ ] t3a D',
    )
    const steps = parseSteps(ls, pickBlock(ls))
    expect(nextSteps(steps).map((s) => s.id)).toEqual(['t2'])
    expect(summary(steps)).toBe('1/4 done · 0 doing · 0 blocked · next: t2')
  })

  test('a sub-step of a blocked parent is not next', () => {
    const ls = block('p', '- [ ] t1 A #blocked', '  - [ ] t1a B', '- [ ] t2 C', '  - [ ] t2a D')
    expect(nextSteps(parseSteps(ls, pickBlock(ls))).map((s) => s.id)).toEqual(['t2', 't2a'])
  })
})

describe('graph node ids', () => {
  test('ids that differ only in punctuation get distinct nodes', () => {
    const ids = ['a-1', 'a_1', 'a.1', 'a__1', 'a_h1']
    expect(new Set(ids.map(nodeId)).size).toBe(ids.length)
    const ls = block('p', '- [ ] a-1 Hyphen', '- [ ] a_1 Underscore (after: a-1)')
    const out = renderBlock(ls, pickBlock(ls)).join('\n')
    expect(out).toContain(`${nodeId('a-1')}["a-1 · Hyphen"]`)
    expect(out).toContain(`${nodeId('a_1')}["a_1 · Underscore"]`)
    expect(out).toContain(`${nodeId('a-1')} --> ${nodeId('a_1')}`)
  })
})

describe('fenced code', () => {
  const EXAMPLE = ['```markdown', ...block('demo', '- [ ] t1 Example'), '```']

  test('markers inside a fence are not blocks', () => {
    const ls = [...EXAMPLE, '', ...block('real', '- [ ] r1 Real')]
    expect(findBlocks(ls).map((b) => b.id)).toEqual(['real'])
    const out = renderBlock(ls, pickBlock(ls))
    expect(out.slice(0, EXAMPLE.length)).toEqual(EXAMPLE)
  })

  test('a fence inside a block hides its checkbox lines', () => {
    const ls = block('p', '- [ ] t1 A', '~~~', '- [ ] t9 not a step', '~~~')
    expect(parseSteps(ls, pickBlock(ls)).map((s) => s.id)).toEqual(['t1'])
  })
})

describe('input validation', () => {
  const ls = block('p', '- [ ] t1 A')

  test('add refuses bad after ids, multi-line text and non-ids', () => {
    expect(() => addStep(ls, pickBlock(ls), 't2', 'X', { after: ['a)b'] })).toThrow('after id a)b')
    expect(() => addStep(ls, pickBlock(ls), 't2', 'X\nY')).toThrow('one line')
    expect(() => addStep(ls, pickBlock(ls), 't2', 'X\rY')).toThrow('one line')
    expect(() => addStep(ls, pickBlock(ls), 'Write', 'tests')).toThrow('must be letters')
  })
})

describe('files', () => {
  const PROSE_TOP = '# Design\n\nIntro prose.\n'
  const PROSE_MID = '\n## Between\n\n- [ ] not-a-plan-step stays as is\n\n'
  const PROSE_END = '\n## After\n\nClosing prose.\n'
  const twoBlocks = () =>
    fileWith(
      PROSE_TOP +
        block('a', '- [ ] a1 One', '- [ ] a2 Two (after: a1)').join('\n') +
        PROSE_MID +
        block('b', '- [ ] b1 Only').join('\n') +
        PROSE_END,
    )

  test('render and set touch only the named block', () => {
    const f = twoBlocks()
    expect(run('render', f, '--id', 'a').code).toBe(0)
    expect(run('set', f, 'a1', 'done', '--id', 'a').code).toBe(0)
    const text = readFileSync(f, 'utf8')
    expect(text.startsWith(PROSE_TOP)).toBe(true)
    expect(text.endsWith(block('b', '- [ ] b1 Only').join('\n') + PROSE_END)).toBe(true)
    expect(text).toContain(PROSE_MID)
    expect(text).toContain('- [x] a1 One')
    expect(text.match(/plan-track:graph:begin/g)).toHaveLength(1)
  })

  test('without --id a file with two blocks is a usage error', () => {
    const r = run('render', twoBlocks())
    expect(r.code).toBe(2)
    expect(r.err).toContain('pass --id')
  })

  test('render on an unchanged list leaves the file byte for byte', () => {
    const f = twoBlocks()
    run('render', f, '--id', 'b')
    const before = readFileSync(f, 'utf8')
    run('render', f, '--id', 'b')
    expect(readFileSync(f, 'utf8')).toBe(before)
  })

  test('init appends a block without touching existing content, and is a no-op the second time', () => {
    const f = fileWith(PROSE_TOP)
    expect(run('init', f, '--id', 'x').code).toBe(0)
    const once = readFileSync(f, 'utf8')
    expect(once.startsWith(PROSE_TOP)).toBe(true)
    expect(once).toContain('<!-- plan-track:begin id=x -->')
    expect(run('init', f, '--id', 'x').out).toContain('already in')
    expect(readFileSync(f, 'utf8')).toBe(once)
    expect(initText('', 'y')).toStartWith('<!-- plan-track:begin id=y -->')
  })

  test('the full cycle through the CLI', () => {
    const f = fileWith(PROSE_TOP)
    run('init', f, '--id', 'w')
    run('add', f, 't1', 'Design')
    run('add', f, 't2', 'Build', '--after', 't1')
    run('add', f, 't3', 'Ship', '--after', 't2')
    expect(run('set', f, 't1', 'done').out.trim()).toBe('1/3 done · 0 doing · 0 blocked · next: t2')
    expect(run('check', f).code).toBe(0)
    const s = JSON.parse(run('status', f).out)
    expect(s.steps.map((x) => [x.id, x.state, x.next])).toEqual([
      ['t1', 'done', false],
      ['t2', 'todo', true],
      ['t3', 'todo', false],
    ])
  })

  test('check exits 1 on problems and set warns about them', () => {
    const f = fileWith(
      block('p', '- [ ] t1 A (after: t2)', '- [ ] t2 B (after: t1)').join('\n') + '\n',
    )
    const r = run('check', f)
    expect(r.code).toBe(1)
    expect(r.out).toContain('cycle:')
    expect(run('set', f, 't1', 'doing').err).toContain('warning: cycle:')
  })

  test('usage errors exit 2', () => {
    expect(run().code).toBe(2)
    expect(run('frobnicate', 'x.md').code).toBe(2)
    expect(run('init', 'x.md').code).toBe(2)
    expect(run('--help').code).toBe(0)
  })

  test('unknown options exit 2, and -- passes text that starts with a dash', () => {
    const f = fileWith(block('p', '- [ ] t1 A').join('\n') + '\n')
    const bad = run('add', f, 't2', 'Build', '--afer', 't1')
    expect(bad.code).toBe(2)
    expect(bad.err).toContain('--afer')
    expect(readFileSync(f, 'utf8')).not.toContain('t2')
    expect(run('add', f, '--after', 't1', '--', 't2', '--dry-run first').code).toBe(0)
    expect(readFileSync(f, 'utf8')).toContain('- [ ] t2 --dry-run first (after: t1)')
  })

  test('list prints each real block with its summary', () => {
    const f = fileWith(
      ['```', ...block('demo'), '```', '', ...block('a', '- [x] a1 One')].join('\n') + '\n',
    )
    const r = run('list', f)
    expect(r.code).toBe(0)
    expect(r.out.trim()).toBe(`${f}\ta\t1/1 done · 0 doing · 0 blocked`)
  })

  test('a CRLF file keeps CRLF and a second render writes nothing', () => {
    const f = fileWith('# Title\r\n\r\nProse.\r\n')
    run('init', f, '--id', 'c')
    run('add', f, 't1', 'One')
    run('add', f, 't2', 'Two', '--after', 't1')
    run('render', f)
    const once = readFileSync(f, 'utf8')
    expect(once.startsWith('# Title\r\n\r\nProse.\r\n')).toBe(true)
    expect(once.replace(/\r\n/g, '')).not.toContain('\n')
    run('render', f)
    expect(readFileSync(f, 'utf8')).toBe(once)
  })
})
