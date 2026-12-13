import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

import { HARNESSES, mergeManifest, publish } from '../publish-marketplace.mjs'

test('mergeManifest replaces an entry in place and keeps the others', () => {
  const target = {
    name: 'osdlc',
    plugins: [
      { name: 'craft', source: 'old', version: '0.7.0' },
      { name: 'sdlc', source: 's', version: '0.15.0' },
    ],
  }
  const built = { plugins: [{ name: 'craft', source: 'new' }] }
  const merged = mergeManifest(target, built, ['craft'], { craft: '0.9.0' })
  assert.deepEqual(merged.plugins, [
    { name: 'craft', source: 'new', version: '0.9.0' },
    { name: 'sdlc', source: 's', version: '0.15.0' },
  ])
  assert.equal(merged.name, 'osdlc')
})

test('mergeManifest adds a new entry in name order', () => {
  const target = { plugins: [{ name: 'alpha' }, { name: 'sdlc' }] }
  const built = { plugins: [{ name: 'craft', source: 'c' }] }
  const merged = mergeManifest(target, built, ['craft'], { craft: '1.0.0' })
  assert.deepEqual(
    merged.plugins.map((e) => e.name),
    ['alpha', 'craft', 'sdlc'],
  )
  assert.equal(merged.plugins[1].version, undefined, 'no versions in the target, none added')
})

test('mergeManifest refuses a plugin the build has no entry for', () => {
  assert.throws(() => mergeManifest({ plugins: [] }, { plugins: [] }, ['craft'], {}), /no entry for craft/)
})

function tree(root, files) {
  for (const [rel, body] of Object.entries(files)) {
    const path = join(root, rel)
    mkdirSync(join(path, '..'), { recursive: true })
    writeFileSync(path, typeof body === 'string' ? body : JSON.stringify(body))
  }
}

test('publish replaces the built packs and leaves every other plugin alone', () => {
  const dir = mkdtempSync(join(tmpdir(), 'publish-'))
  const build = join(dir, 'build')
  const market = join(dir, 'market')
  const files = { build: {}, market: { 'LICENSE': 'kept' } }
  for (const h of HARNESSES) {
    files.build[`${h.packs}/craft/${h.packManifest}`] = { name: 'craft', version: '0.9.0' }
    files.build[`${h.packs}/craft/skills/new/SKILL.md`] = 'new'
    files.market[`${h.packs}/craft/skills/old/SKILL.md`] = 'old'
    files.market[`${h.packs}/sdlc/skills/task/SKILL.md`] = 'sdlc'
    if (h.manifest) {
      files.build[h.manifest] = { name: 'osdlc', plugins: [{ name: 'craft', source: 'c' }] }
      files.market[h.manifest] = {
        name: 'osdlc',
        plugins: [
          { name: 'craft', source: 'c', version: '0.7.0' },
          { name: 'sdlc', source: 's', version: '0.15.0' },
        ],
      }
    }
  }
  tree(build, files.build)
  tree(market, files.market)

  const report = publish(build, market)

  assert.equal(report.length, HARNESSES.length)
  for (const h of HARNESSES) {
    assert.equal(readFileSync(join(market, h.packs, 'craft/skills/new/SKILL.md'), 'utf8'), 'new')
    assert.throws(() => readFileSync(join(market, h.packs, 'craft/skills/old/SKILL.md')))
    assert.equal(readFileSync(join(market, h.packs, 'sdlc/skills/task/SKILL.md'), 'utf8'), 'sdlc')
    if (h.manifest) {
      const m = JSON.parse(readFileSync(join(market, h.manifest), 'utf8'))
      assert.deepEqual(m.plugins, [
        { name: 'craft', source: 'c', version: '0.9.0' },
        { name: 'sdlc', source: 's', version: '0.15.0' },
      ])
    }
  }
  assert.equal(readFileSync(join(market, 'LICENSE'), 'utf8'), 'kept')
})
