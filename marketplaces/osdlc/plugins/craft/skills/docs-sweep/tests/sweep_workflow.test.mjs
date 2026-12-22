/**
 * Control-flow tests for sweep.workflow.js, run with stubbed agents.
 */

import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

import { runWorkflowScript } from '../../bug-finder/tests/_workflow_script.mjs'

const SCRIPT = join(import.meta.dir, '..', 'scripts', 'sweep.workflow.js')

const shards = [{ id: 's1', band: 'a', lines: 10, files: [{ path: 'lib/a.ts', blocks: ['1-10'] }] }]
const swept = {
  shard: 's1',
  files_read: 1,
  files_edited: 0,
  declined: 1,
  removed: 0,
  stale_found: [],
}

async function sweepPrompt(reportOnly) {
  const run = await runWorkflowScript(SCRIPT, { shards, rubric: 'RUBRIC', reportOnly }, () => swept)
  const calls = run.calls.filter((c) => c.opts.label === 'sweep:s1')
  expect(calls).toHaveLength(1)
  return calls[0].prompt
}

describe('sweep.workflow.js reportOnly', () => {
  test('the report-only sweep brief forbids edits', async () => {
    const prompt = await sweepPrompt(true)
    expect(prompt).toContain('REPORT-ONLY')
    expect(prompt).not.toContain('fix it even when that makes it longer')
  })

  test('the normal sweep brief still asks for fixes', async () => {
    const prompt = await sweepPrompt(false)
    expect(prompt).not.toContain('REPORT-ONLY')
    expect(prompt).toContain('fix it even when that makes it longer')
  })
})

describe('sweep.workflow.js verification', () => {
  const verdict = { shard: 's1', checked: 1, corrections: [] }
  const labels = async (first, extra = {}) => {
    const run = await runWorkflowScript(SCRIPT, { shards, rubric: 'RUBRIC', ...extra }, (_p, o) =>
      o.label.startsWith('sweep:') ? first : verdict,
    )
    return { labels: run.calls.map((c) => c.opts.label), result: run.result }
  }

  test('an edited shard gets both reviews', async () => {
    const run = await labels({ ...swept, files_edited: 1 })
    expect(run.labels).toEqual(['sweep:s1', 'removals:s1', 'claims:s1'])
    expect(run.result.unreviewed).toEqual([])
  })

  test('an untouched or report-only shard gets none', async () => {
    expect((await labels(swept)).labels).toEqual(['sweep:s1'])
    expect((await labels({ ...swept, files_edited: 1 }, { reportOnly: true })).labels).toEqual([
      'sweep:s1',
    ])
  })

  test('a shard whose sweep failed is still reviewed, and counts as failed', async () => {
    const run = await labels(null)
    expect(run.labels).toEqual(['sweep:s1', 'removals:s1', 'claims:s1'])
    expect(run.result.shards).toEqual({ total: 1, swept: 0, failed: ['s1'] })
  })

  test('a review that returns nothing is named', async () => {
    const run = await runWorkflowScript(SCRIPT, { shards, rubric: 'RUBRIC' }, (_p, o) =>
      o.label.startsWith('sweep:') ? { ...swept, files_edited: 1 } : null,
    )
    expect(run.result.unreviewed).toEqual(['removals:s1', 'claims:s1'])
  })

  test('no rubric, no run', async () => {
    const run = await runWorkflowScript(SCRIPT, { shards }, () => swept)
    expect(run.calls).toHaveLength(0)
    expect(run.result).toEqual({ error: 'no rubric supplied' })
  })
})
