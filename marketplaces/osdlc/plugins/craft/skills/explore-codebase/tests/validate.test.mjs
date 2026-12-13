import { describe, expect, test } from 'bun:test'

import { validate } from '../scripts/render_map.mjs'

/** A one-figure page around `diagram`. */
const page = (/** @type {unknown} */ diagram) => ({
  title: 't',
  lede: 'l',
  sections: [{ heading: 'h', blocks: [{ type: 'figure', caption: 'c', diagram }] }],
})

// Each payload below used to pass validate() and then render a broken SVG
// (a NaN or infinite viewBox, a dropped subtree) or never return.
describe('validate rejects payloads the renderer cannot draw', () => {
  test('pipeline outputs with no boxes', () => {
    const d = { kind: 'pipeline', stages: [{ title: 'a' }], outputs: { label: 'OUT', boxes: [] } }
    expect(() => validate(page(d))).toThrow('outputs.boxes')
  })

  test('containment group with `items: []` beside `groups`', () => {
    const d = {
      kind: 'containment',
      groups: [
        { title: 'Outer', items: [], groups: [{ title: 'ChildA', items: [{ name: 'x' }] }] },
      ],
    }
    expect(() => validate(page(d))).toThrow('not both')
  })

  test('containment group with only `items: []`', () => {
    const d = { kind: 'containment', groups: [{ title: 'g', items: [] }] }
    expect(() => validate(page(d))).toThrow('groups[0]')
  })

  test.each([0, -1, 1.5, 5, '2'])('containment columns %p', (columns) => {
    const d = { kind: 'containment', columns, groups: [{ title: 'g', items: [{ name: 'a' }] }] }
    expect(() => validate(page(d))).toThrow('diagram.columns')
  })

  test.each([0, -1, 5])('nested group columns %p', (columns) => {
    const d = {
      kind: 'containment',
      groups: [{ title: 'g', columns, groups: [{ title: 'k', items: [{ name: 'a' }] }] }],
    }
    expect(() => validate(page(d))).toThrow('groups[0].columns')
  })

  test.each([0, -1, 7])('inventory columns %p', (columns) => {
    const d = { kind: 'inventory', label: 'x', columns, items: [{ name: 'a' }] }
    expect(() => validate(page(d))).toThrow('diagram.columns')
  })

  test('in-range columns still pass', () => {
    expect(() =>
      validate(page({ kind: 'inventory', label: 'x', columns: 6, items: [{ name: 'a' }] })),
    ).not.toThrow()
    expect(() =>
      validate(
        page({
          kind: 'containment',
          columns: 4,
          groups: [{ title: 'g', columns: 1, groups: [{ title: 'k', items: [{ name: 'a' }] }] }],
        }),
      ),
    ).not.toThrow()
  })
})
