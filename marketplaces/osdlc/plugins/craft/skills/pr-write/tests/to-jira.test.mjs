import { afterAll, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { toJira } from '../scripts/to-jira.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
const SCRIPT = join(HERE, '..', 'scripts/to-jira.mjs')
const KINDS = join(HERE, '..', '..', '..', 'references', 'pr-body')
const root = mkdtempSync(join(tmpdir(), 'to-jira-'))
afterAll(() => rmSync(root, { recursive: true, force: true }))

// The child runs node on purpose: the script ships as plain node.
const run = (args, input) => {
  const r = spawnSync('node', [SCRIPT, ...args], { cwd: root, encoding: 'utf8', input })
  return { code: r.status, out: r.stdout, err: r.stderr }
}
const lines = (...l) => l.join('\n')

describe('mappings', () => {
  const cases = [
    [
      'headings',
      lines('# One', '## Two', '### Three', '#### Four', '##### Five', '###### Six'),
      lines('h1. One', 'h2. Two', 'h3. Three', 'h4. Four', 'h5. Five', 'h6. Six'),
    ],
    ['bold', 'a **bold** word', 'a *bold* word'],
    ['bold with underscores', 'a __bold__ word', 'a *bold* word'],
    ['italic with a star', 'an *italic* word', 'an _italic_ word'],
    ['italic with an underscore', 'an _italic_ word', 'an _italic_ word'],
    ['inline code', 'run `make test` now', 'run {{make test}} now'],
    [
      'fenced code with a language',
      lines('```ts', 'const a = 1', '```'),
      lines('{code:ts}', 'const a = 1', '{code}'),
    ],
    [
      'fenced code without a language',
      lines('```', 'plain text', '```'),
      lines('{noformat}', 'plain text', '{noformat}'),
    ],
    [
      'fenced code marked text',
      lines('```text', 'x', '```'),
      lines('{noformat}', 'x', '{noformat}'),
    ],
    ['bullets, nested', lines('- a', '  - b', '    - c'), lines('* a', '** b', '*** c')],
    ['numbers, nested', lines('1. a', '   1. b', '2. c'), lines('# a', '## b', '# c')],
    ['mixed nesting', lines('1. a', '   - b', '     1. c'), lines('# a', '#* b', '#*# c')],
    [
      'checkboxes, nested',
      lines('- [x] done', '- [ ] open', '  - [x] sub'),
      lines('* ☑ done', '* ☐ open', '** ☑ sub'),
    ],
    [
      'a wrapped list item joins into one line',
      lines('1. **Lead.** Before,', '   after.'),
      '# *Lead.* Before, after.',
    ],
    ['link', 'see [the docs](https://e.com/d)', 'see [the docs|https://e.com/d]'],
    ['link whose text is its url', '[https://e.com](https://e.com)', '[https://e.com]'],
    ['bare url', 'see https://e.com/a_b*c?d=1+2 now', 'see https://e.com/a_b*c?d=1+2 now'],
    ['bare url before a full stop', 'at https://e.com/x.', 'at https://e.com/x.'],
    [
      'table',
      lines('| A | B |', '| --- | --- |', '| 1 | `x` |', '| 2 | |'),
      lines('||A||B||', '|1|{{x}}|', '|2| |'),
    ],
    [
      'table cell with an escaped pipe',
      lines('| A |', '|---|', '| x \\| y |'),
      lines('||A||', '|x \\| y|'),
    ],
    ['quote', lines('> one **b**', '> two'), lines('{quote}', 'one *b* two', '{quote}')],
    ['rule', lines('a', '', '---', '', 'b'), lines('a', '', '----', '', 'b')],
    ['blank lines', lines('a', '', '', 'b'), lines('a', '', '', 'b')],
    ['a wrapped paragraph joins into one line', lines('one', 'two'), 'one two'],
    ['hard break', lines('one  ', 'two'), 'one \\\\ two'],
    [
      'html comment',
      lines('text', '<!-- sdlc-lease id=1 -->'),
      lines('text', '<!-- sdlc-lease id=1 -->'),
    ],
    ['multi-line html comment', lines('<!-- a', 'b -->'), lines('<!-- a', 'b -->')],
    ['signature line', '<sub>🤖 agent · model · pr-write</sub>', '🤖 agent · model · pr-write'],
    ['strikethrough', 'a ~~gone~~ word', 'a -gone- word'],
  ]
  for (const [name, md, jira] of cases) test(name, () => expect(toJira(md)).toBe(jira))

  test('--strip-comments drops html comments', () => {
    expect(
      toJira(lines('body', '<!-- agent-work -->', '<!-- a', 'b -->'), { stripComments: true }),
    ).toBe('body')
  })
})

describe('review fixes', () => {
  test('text after --> on the same line is kept', () => {
    expect(toJira('<!-- a --> **b**')).toBe('<!-- a -->\n*b*')
    expect(toJira('<!-- a --> **b**', { stripComments: true })).toBe('*b*')
  })
  test('text after --> on the closing line of a multi-line comment is kept', () => {
    expect(toJira('<!-- a\nb --> tail')).toBe('<!-- a\nb -->\ntail')
    expect(toJira('<!-- a\nb --> tail', { stripComments: true })).toBe('tail')
  })
  test('a pipe in a code span stays in its table cell, escaped', () => {
    expect(toJira('| a | b |\n|---|---|\n| `x|y` | `p\\|q` |')).toBe(
      '||a||b||\n|{{x\\|y}}|{{p\\|q}}|',
    )
  })
  test('a lone backtick does not swallow the next separator', () => {
    expect(toJira('| a | b |\n|---|---|\n| ` | c |')).toBe('||a||b||\n|`|c|')
  })
  test('a paragraph starting like a Jira quote or heading is escaped', () => {
    expect(toJira('bq. not a quote')).toBe('bq\\. not a quote')
    expect(toJira('h1. x')).toBe('h1\\. x')
    expect(toJira('h6. x')).toBe('h6\\. x')
    expect(toJira('h7. x')).toBe('h7. x')
    expect(toJira('h1.5 is a version')).toBe('h1.5 is a version')
  })
})

describe('escaping', () => {
  const cases = [
    ['braces', 'a {b}', 'a \\{b\\}'],
    ['brackets', 'a [b]', 'a \\[b\\]'],
    ['pipe', 'a | b', 'a \\| b'],
    ['tilde', 'a ~b', 'a \\~b'],
    ['caret', 'a ^b', 'a \\^b'],
    ['plus', 'a +b', 'a \\+b'],
    ['citation marks', 'a ?? b', 'a \\?\\? b'],
    ['a leading dash', '-x', '\\-x'],
    ['a dash run at a word start', 'pass --force', 'pass \\-\\-force'],
    ['a dash inside a word', 'non-blocking', 'non-blocking'],
    ['a lone star', '2*3', '2\\*3'],
    ['a leading hash', '\\#1 is first', '\\#1 is first'],
    ['an underscore inside a word', 'snake_case', 'snake_case'],
    ['a markdown escape', 'a \\*literal\\* star', 'a \\*literal\\* star'],
  ]
  for (const [name, md, jira] of cases) test(name, () => expect(toJira(md)).toBe(jira))
})

describe('code is never altered', () => {
  const nasty =
    'a **b** _c_ {d} [e](f) |g| ~h ^i +j ?? -k --l # m <sub>n</sub> https://o <!-- p -->'
  test('inline code', () => {
    expect(toJira(`x \`${nasty}\` y`)).toBe(`x {{${nasty}}} y`)
  })
  test('fenced code', () => {
    const body = [
      '# not a heading',
      '- not a list',
      '> not a quote',
      '| not | a table |',
      '---',
      nasty,
    ]
    expect(toJira(lines('```js', ...body, '```'))).toBe(lines('{code:js}', ...body, '{code}'))
    expect(toJira(lines('~~~', ...body, '~~~'))).toBe(lines('{noformat}', ...body, '{noformat}'))
  })
  test('code inside a list item, a table and bold', () => {
    expect(toJira('- **use `a_b*c`**')).toBe('* *use {{a_b*c}}*')
    expect(toJira(lines('| A |', '|---|', '| `{x}` |'))).toBe(lines('||A||', '|{{{x}}}|'))
  })
})

describe('kind examples', () => {
  for (const kind of ['feature', 'bug', 'planning', 'general']) {
    test(kind, () => {
      const doc = readFileSync(join(KINDS, `pr-body-${kind}.md`), 'utf8')
      const md = /```markdown\n([\s\S]*?\n)```\n/.exec(doc)[1]
      const golden = readFileSync(join(HERE, 'golden', `${kind}.jira.txt`), 'utf8')
      expect(toJira(md)).toBe(golden)
    })
  }
})

describe('cli', () => {
  test('reads stdin and writes stdout', () => {
    const r = run([], '## Hi\n')
    expect(r.code).toBe(0)
    expect(r.out).toBe('h2. Hi\n')
  })
  test('reads a file and writes -o', () => {
    const inFile = join(root, 'in.md')
    const outFile = join(root, 'out.txt')
    writeFileSync(inFile, '**x**\n<!-- f -->\n')
    const r = run([inFile, '-o', outFile, '--strip-comments'])
    expect(r.code).toBe(0)
    expect(r.out).toBe('')
    expect(readFileSync(outFile, 'utf8')).toBe('*x*\n')
  })
  test('a missing file fails', () => {
    const r = run([join(root, 'nope.md')])
    expect(r.code).toBe(1)
    expect(r.err).toContain('cannot read')
  })
  test('more than one input file fails', () => {
    const r = run(['a.md', 'b.md'])
    expect(r.code).toBe(2)
    expect(r.err).toContain('at most one input file')
  })
  test('a failed -o write reports and exits 1', () => {
    const inFile = join(root, 'in2.md')
    writeFileSync(inFile, 'x\n')
    const bad = join(root, 'no-such-dir', 'out.txt')
    const r = run([inFile, '-o', bad])
    expect(r.code).toBe(1)
    expect(r.err).toContain(`cannot write ${bad}:`)
    expect(r.err).not.toContain('at ')
  })
  test('an unknown flag fails with usage', () => {
    const r = run(['--bogus'])
    expect(r.code).toBe(2)
    expect(r.err).toContain('Usage')
  })
})
