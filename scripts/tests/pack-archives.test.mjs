import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'

import { outsideFiles, pack, specFrontmatter } from '../pack-archives.mjs'

const write = (root, files) => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
}
const note = (name, body = '') =>
  `---\nname: ${name}\ndescription: Does ${name}.\nargument-hint: "[x]"\n---\n\n${body}\n`

test('specFrontmatter drops the keys the specification does not name, with their nested lines', () => {
  const text = '---\nname: a\nhooks:\n  Stop:\n    - x\nmetadata:\n  k: v\n---\nargument-hint: body\n'
  assert.equal(specFrontmatter(text), '---\nname: a\nmetadata:\n  k: v\n---\nargument-hint: body\n')
})

test('specFrontmatter refuses a note with no frontmatter', () => {
  assert.throws(() => specFrontmatter('# a\n'), /no frontmatter/)
})

test('specFrontmatter refuses an angle bracket in the description', () => {
  assert.throws(() => specFrontmatter('---\nname: a\ndescription: Use <x>.\n---\n'), /angle bracket/)
})

test('outsideFiles finds only existing files outside the skill', () => {
  const plugin = mkdtempSync(join(tmpdir(), 'outside-'))
  write(plugin, {
    'references/shared.md': 'x',
    'references/root.md': 'x',
    'skills/a/SKILL.md': 'See ../../references/shared.md. Not ../../references/gone.md.',
    'skills/a/references/own.md': 'See ../SKILL.md and ${CLAUDE_PLUGIN_ROOT}/references/root.md',
  })
  assert.deepEqual(outsideFiles(join(plugin, 'skills/a'), plugin), [
    join(plugin, 'references/root.md'),
    join(plugin, 'references/shared.md'),
  ])
})

test('pack writes the plugin archives, a zip per self-contained skill, and checksums', () => {
  const root = mkdtempSync(join(tmpdir(), 'pack-'))
  const build = join(root, 'osdlc')
  const out = join(root, 'out')
  write(join(build, '.claude-plugin/packs/craft'), {
    '.claude-plugin/plugin.json': '{"name":"craft","version":"1.2.3"}',
    'references/shared.md': 'x',
    'skills/alone/SKILL.md': note('alone'),
    'skills/alone/scripts/run.mjs': '#!/usr/bin/env node\n',
    'skills/tied/SKILL.md': note('tied', 'Read [it](../../references/shared.md).'),
  })
  chmodSync(join(build, '.claude-plugin/packs/craft/skills/alone/scripts/run.mjs'), 0o755)

  const report = pack(build, out)
  assert.deepEqual(readdirSync(out).sort(), [
    'SHA256SUMS',
    'craft-1.2.3-skill-alone.zip',
    'craft-1.2.3.tar.gz',
    'craft-1.2.3.zip',
    'osdlc-packs.tar.gz',
  ])
  assert.ok(report.includes('tied: no skill zip, it reads references/shared.md'))
  assert.equal(readFileSync(join(out, 'SHA256SUMS'), 'utf8').trim().split('\n').length, 4)

  const tarred = execFileSync('tar', ['-tzf', join(out, 'craft-1.2.3.tar.gz')], { encoding: 'utf8' })
  assert.match(tarred, /^craft\/\.claude-plugin\/plugin\.json$/m)
  assert.match(tarred, /^craft\/LICENSE$/m)

  const whole = execFileSync('tar', ['-tzf', join(out, 'osdlc-packs.tar.gz')], { encoding: 'utf8' })
  assert.match(whole, /^osdlc\/LICENSE$/m)
  assert.match(whole, /^osdlc\/\.claude-plugin\/packs\/craft\/references\/shared\.md$/m)

  const zipped = execFileSync('unzip', ['-Z', join(out, 'craft-1.2.3-skill-alone.zip')], { encoding: 'utf8' })
  assert.match(zipped, /^-rwxr-xr-x.* alone\/scripts\/run\.mjs$/m, 'the script stays executable')
  const skill = execFileSync('unzip', ['-p', join(out, 'craft-1.2.3-skill-alone.zip'), 'alone/SKILL.md'], {
    encoding: 'utf8',
  })
  assert.doesNotMatch(skill, /argument-hint/)
})
