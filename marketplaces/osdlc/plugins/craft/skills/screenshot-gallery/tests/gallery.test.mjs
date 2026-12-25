import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  categoryAnchors,
  inline,
  isSafeHref,
  missingImages,
  render,
  shotLabel,
  unlistedImages,
  run,
  validate,
} from '../scripts/gallery.mjs'

const themes = (stem, caption) => ({
  kind: 'themes',
  caption,
  shots: [
    { src: `${stem}--light.png`, theme: 'light' },
    { src: `${stem}--dark.png`, theme: 'dark' },
  ],
})

const sample = {
  title: 'Sample <set>',
  summary: 'See `notes.md` and [the PR](https://github.com/acme/app/pull/1).',
  pr: { number: 1, url: 'https://github.com/acme/app/pull/1' },
  sections: [
    { id: 'today', title: 'Today', items: [themes('today', 'Today')] },
    {
      id: 'a',
      title: 'A',
      category: 'Layouts',
      notes: [{ kind: 'decision', text: 'Pick one' }],
      items: [
        {
          kind: 'before-after',
          caption: 'Tree',
          shots: [
            { src: 'tree--before.png', role: 'before' },
            { src: 'tree--after.png', role: 'after' },
          ],
        },
        {
          kind: 'variants',
          caption: 'Options',
          shots: [
            { src: 'opt-a.png', label: 'A' },
            { src: 'opt-b.png', label: 'B' },
            { src: 'opt-c.png', label: 'C' },
          ],
        },
      ],
    },
  ],
}

const errorsOf = validate

function parsed(data) {
  expect(errorsOf(data)).toEqual([])
  return data
}

function withItem(item) {
  return { title: 't', sections: [{ id: 's', title: 's', items: [item] }] }
}

describe('schema', () => {
  test('accepts the sample', () => {
    expect(errorsOf(sample)).toEqual([])
  })

  test('rejects unknown keys and a missing title', () => {
    const errors = errorsOf({ sections: sample.sections, extra: 1 })
    expect(errors.some((e) => e.startsWith('title'))).toBe(true)
    expect(errors.some((e) => e.includes('extra'))).toBe(true)
  })

  test('reports malformed data without throwing', () => {
    for (const data of [null, [], 'x', { title: 't', sections: 'x' }, withItem(null)])
      expect(errorsOf(data).length).toBeGreaterThan(0)
  })

  test('a note needs no kind, and $schema is allowed', () => {
    const data = structuredClone(sample)
    data.$schema = './gallery.schema.json'
    data.sections[0].notes = [{ text: 'plain' }]
    expect(render(parsed(data))).toContain('<p class="note note-note"><b>Note:</b> plain</p>')
  })

  test('names the field that is wrong', () => {
    const item = { kind: 'single', caption: '', shots: [{ src: 'a.png' }] }
    expect(errorsOf(withItem(item))).toEqual([
      'sections.0.items.0.caption: must be a non-empty string',
    ])
  })

  test('rejects duplicate section ids', () => {
    const s = sample.sections[0]
    expect(errorsOf({ title: 't', sections: [s, s] })).toContain(
      'sections.1.id: duplicate section id "today"',
    )
  })

  test.each([
    '/abs.png',
    '//server/share/a.png',
    '\\\\server\\share\\a.png',
    'sub\\a.png',
    'C:/a.png',
    'https://x.test/a.png',
    'data:image/png;base64,AAAA',
    'javascript:alert(1)',
    '../a.png',
    'sub/../../a.png',
    'sub//a.png',
    'a\u0001.png',
    '',
  ])('rejects image path %p', (src) => {
    const errors = errorsOf(withItem({ kind: 'single', caption: 'c', shots: [{ src }] }))
    expect(errors.join()).toContain('inside the gallery folder')
  })

  test('accepts paths inside the folder', () => {
    for (const src of ['a.png', 'sub/a b.png', './a.png'])
      expect(errorsOf(withItem({ kind: 'single', caption: 'c', shots: [{ src: src }] }))).toEqual(
        [],
      )
  })

  test.each([
    'javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:msgbox(1)',
    'ftp://x.test/a',
    '\u0001javascript:alert(1)',
    'https://x.test/a\u0000b',
  ])('rejects pr.url %p', (url) => {
    expect(errorsOf({ ...sample, pr: { number: 1, url } }).join()).toContain('pr.url')
  })

  test.each([
    [{ kind: 'single', caption: 'c', shots: [{ src: 'a.png' }, { src: 'b.png' }] }, 'exactly one'],
    [{ kind: 'themes', caption: 'c', shots: [{ src: 'a.png' }, { src: 'b.png' }] }, 'has a theme'],
    [
      {
        kind: 'themes',
        caption: 'c',
        shots: [
          { src: 'a.png', theme: 'light' },
          { src: 'b.png', theme: 'light' },
        ],
      },
      'repeat a theme',
    ],
    [
      {
        kind: 'before-after',
        caption: 'c',
        shots: [
          { src: 'a.png', role: 'before' },
          { src: 'b.png', role: 'before' },
        ],
      },
      'at least one "before" and one "after"',
    ],
    [
      {
        kind: 'mock-built',
        caption: 'c',
        shots: [
          { src: 'a.png', role: 'before' },
          { src: 'b.png', role: 'built' },
        ],
      },
      'role "mock" or "built"',
    ],
    [
      { kind: 'variants', caption: 'c', shots: [{ src: 'a.png', label: 'A' }, { src: 'b.png' }] },
      'has a label',
    ],
  ])('enforces kind rules: %#', (item, message) => {
    expect(errorsOf(withItem(item)).join()).toContain(message)
  })
})

describe('render', () => {
  test('escapes captions and keeps code and safe links', () => {
    expect(inline('<b>&"x"</b>')).toBe('&lt;b&gt;&amp;&quot;x&quot;&lt;/b&gt;')
    expect(inline('see `a<b>`')).toBe('see <code>a&lt;b&gt;</code>')
    expect(inline('[pr](https://x.test/?a=1&b=2)')).toBe(
      '<a href="https://x.test/?a=1&amp;b=2">pr</a>',
    )
    expect(inline('[x](javascript:alert(1))')).toBe('[x](javascript:alert(1))')
    expect(inline('[x](notes.md#a)')).toBe('<a href="notes.md#a">x</a>')
  })

  test.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '\u0001javascript:alert(1)',
    'java\tscript:alert(1)',
    'java\u0000script:alert(1)',
    'data:text/html,x',
    'vbscript:msgbox(1)',
    '//evil.test/a',
    '/root/a',
    '\\\\evil\\a',
    'https:evil.test',
  ])('refuses link %p', (url) => {
    expect(isSafeHref(url)).toBe(false)
    expect(inline(`[x](${url})`)).not.toContain('<a ')
  })

  test.each([
    'https://x.test/a?b=1',
    'http://x.test',
    '#section-a',
    'notes.md',
    '../docs/a.md',
    'a?x=1:2',
  ])('allows link %p', (url) => {
    expect(isSafeHref(url)).toBe(true)
  })

  test.each(['['.repeat(50_000), '[a]('.repeat(20_000), '[a'.repeat(20_000)])(
    'renders long bracket runs in linear time (%#)',
    (text) => {
      const start = performance.now()
      inline(text)
      expect(performance.now() - start).toBeLessThan(500)
    },
  )

  test('the example in the skill note is a valid gallery', () => {
    const skill = readFileSync(join(import.meta.dir, '..', 'screenshot-gallery.md'), 'utf8')
    const json = skill.split('```json')[1]?.split('```')[0] ?? ''
    expect(errorsOf(JSON.parse(json))).toEqual([])
  })

  test('escapes captions in the page and in alt text', () => {
    const html = render(
      parsed(
        withItem({
          kind: 'single',
          caption: '<script>alert(1)</script>',
          shots: [{ src: 'a.png' }],
        }),
      ),
    )
    expect(html).not.toContain('<script>alert(1)')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('alt="&lt;script&gt;alert(1)&lt;/script&gt;"')
  })

  test('renders the toc, categories, kinds, notes and shot labels', () => {
    const html = render(parsed(sample))
    expect(html).toContain('<title>Sample &lt;set&gt;</title>')
    expect(html).toContain(
      '<a href="#section-today"><span>Today</span><span class="count">2</span></a>',
    )
    expect(html).toContain('<section id="section-today">')
    expect(html).toContain('<p class="toc-cat">Layouts</p>')
    expect(html).toContain('<h2 class="category" id="category-layouts">Layouts</h2>')
    expect(html).toContain('<h3>A</h3>')
    expect(html).toContain('<h2>Today</h2>')
    expect(html).toContain('<b>Asked:</b> Pick one')
    expect(html).toContain('<span class="kind">Before / after</span>')
    expect(html).toContain('data-label="Before"')
    expect(html).toContain('data-label="Light"')
    expect(html).toContain('style="--cols: 3"')
    expect(html).toContain('<a href="https://github.com/acme/app/pull/1">#1</a>')
    expect(html).toContain('<dialog class="lightbox" aria-modal="true"')
    expect(html).not.toMatch(/\{\{\w+\}\}/)
  })

  test('labels shots from role and theme', () => {
    expect(shotLabel({ src: 'a', role: 'mock', theme: 'dark' })).toBe('Mock, dark')
    expect(shotLabel({ src: 'a', theme: 'dark' })).toBe('Dark')
    expect(shotLabel({ src: 'a', label: 'A', role: 'mock' })).toBe('A')
    expect(shotLabel({ src: 'a' })).toBe('')
  })

  test('encodes image paths', () => {
    const html = render(
      parsed(withItem({ kind: 'single', caption: 'c', shots: [{ src: 'sub dir/a b#1.png' }] })),
    )
    expect(html).toContain('src="sub%20dir/a%20b%231.png"')
  })
})

describe('ids', () => {
  test('dedupes repeated categories and slugs non-ASCII names stably', () => {
    const ids = categoryAnchors(['Layouts', 'États', 'Layouts', '日本', '日本', '韓国'])
    expect(ids.slice(0, 3)).toEqual(['category-layouts', 'category-tats', 'category-layouts-2'])
    expect(ids[3]).toMatch(/^category-[0-9a-f]+$/)
    expect(ids[4]).toBe(`${ids[3]}-2`)
    expect(ids[5]).not.toBe(ids[3])
    expect(categoryAnchors(['日本'])).toEqual([ids[3] ?? ''])
    expect(categoryAnchors(['Layouts', 'Layouts', 'Layouts 2'])).toEqual([
      'category-layouts',
      'category-layouts-2',
      'category-layouts-2-2',
    ])
    expect(categoryAnchors(['Layouts 2', 'Layouts', 'Layouts'])).toEqual([
      'category-layouts-2',
      'category-layouts',
      'category-layouts-3',
    ])
  })

  test('a section id cannot collide with the page ids', () => {
    const g = parsed({
      title: 't',
      sections: [
        { id: 'content', title: 'c', category: 'X', items: [themes('a', 'a')] },
        { id: 'lb-caption', title: 'd', items: [themes('b', 'b')] },
        { id: 'e', title: 'e', category: 'X', items: [themes('c', 'c')] },
      ],
    })
    const ids = [...render(g).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toContain('section-content')
    expect(ids).toContain('category-x-2')
  })
})

describe('images and cli', () => {
  function fixture(files, data = sample) {
    const dir = mkdtempSync(join(tmpdir(), 'screenshot-gallery-'))
    for (const f of files) writeFileSync(join(dir, f), 'png')
    writeFileSync(join(dir, 'gallery.json'), JSON.stringify(data))
    return dir
  }
  const allFiles = [
    'today--light.png',
    'today--dark.png',
    'tree--before.png',
    'tree--after.png',
    'opt-a.png',
    'opt-b.png',
    'opt-c.png',
  ]

  test('reports each missing image as an error', () => {
    const dir = fixture(allFiles.filter((f) => f !== 'opt-b.png'))
    expect(missingImages(parsed(sample), dir)).toEqual([
      'sections.1.items.1.shots.1.src: no file at opt-b.png',
    ])
  })

  test('lists images no shot names', () => {
    const dir = fixture([...allFiles, 'stray.png', 'notes.txt'])
    expect(unlistedImages(parsed(sample), dir)).toEqual(['stray.png'])
  })

  test('cli fails on a broken image path and writes nothing', () => {
    const dir = fixture(allFiles.slice(1))
    const r = run([dir])
    expect(r.code).toBe(1)
    expect(r.err.join('\n')).toContain('no file at today--light.png')
  })

  test('cli fails on invalid gallery.json', () => {
    const dir = fixture(allFiles, { title: 't', sections: [] })
    const r = run([join(dir, 'gallery.json')])
    expect(r.code).toBe(1)
    expect(r.err.join('\n')).toContain('sections')
  })

  test('cli writes an index, then --check passes and catches drift', () => {
    const dir = fixture([...allFiles, 'stray.png'])
    const written = run([dir])
    expect(written.code).toBe(0)
    expect(written.err.join()).toContain('stray.png is in the folder but no shot lists it')
    const html = readFileSync(join(dir, 'index.html'), 'utf8')
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(run([dir, '--check']).code).toBe(0)
    writeFileSync(join(dir, 'index.html'), `${html}\n<!-- edited -->\n`)
    const stale = run([dir, '--check'])
    expect(stale.code).toBe(1)
    expect(stale.err.join()).toContain('is stale')
  })

  test('cli names a bad flag instead of throwing', () => {
    expect(run(['x', '--nope']).code).toBe(1)
  })
})
