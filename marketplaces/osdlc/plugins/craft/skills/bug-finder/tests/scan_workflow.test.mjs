/**
 * Control-flow tests for scan.workflow.js, run with stubbed agents.
 */

import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

import { runWorkflowScript } from './_workflow_script.mjs'

const SCRIPT = join(import.meta.dir, '..', 'scripts', 'scan.workflow.js')

function finding(file, line, title) {
  return {
    file,
    line,
    altitude: 'in-function',
    title,
    why: 'w',
    failureScenario: 'f',
    severity: 'wrong-result',
    reachableToday: 'yes',
  }
}

const territory = (extra = {}) => ({
  id: 'lib-a',
  name: 'lib a',
  paths: ['lib/a.ts'],
  ...extra,
})

function territories(result) {
  return result.territories
}

const isScan = (o) => o.label.startsWith('scan:')
const notRefuted = {
  refuted: false,
  reason: 'stands',
  severity: 'latent',
  reachableToday: 'only-for-consumers',
}

describe('scan.workflow.js known findings', () => {
  test('round 1 prompts list the territory known findings', async () => {
    const run = await runWorkflowScript(
      SCRIPT,
      { territories: [territory({ known: ['lib/a.ts:10 — off-by-one in the loop'] })] },
      () => ({ findings: [] }),
    )
    const round1 = run.calls.filter((c) => isScan(c.opts) && c.opts.label.endsWith(':r1'))
    expect(round1).toHaveLength(3)
    for (const c of round1) expect(c.prompt).toContain('off-by-one in the loop')
  })

  test('a re-reported known finding is not a fresh candidate', async () => {
    const run = await runWorkflowScript(
      SCRIPT,
      { territories: [territory({ known: ['lib/a.ts:10 — off-by-one'] })] },
      (_p, o) => (isScan(o) ? { findings: [finding('lib/a.ts', 10, 'off-by-one')] } : notRefuted),
    )
    expect(run.calls.filter((c) => c.opts.label.startsWith('validate:'))).toHaveLength(0)
    expect(territories(run.result)[0].confirmed).toEqual([])
  })
})

describe('scan.workflow.js failed rounds', () => {
  test('a round where every lens failed stops the scan and flags scanFailed', async () => {
    const rounds = new Set()
    const run = await runWorkflowScript(SCRIPT, { territories: [territory()] }, (_p, o) => {
      if (!isScan(o)) return notRefuted
      rounds.add(o.label.split(':').pop())
      if (o.label.endsWith(':r1')) return { findings: [finding('lib/a.ts', 3, 'real bug')] }
      return null
    })
    const t = territories(run.result)[0]
    expect(t.scanFailed).toBe(true)
    expect([...rounds]).toEqual(['r1', 'r2'])
    expect(t.confirmed.map((f) => f.title)).toEqual(['real bug'])
  })

  test('one failed lens marks the scan partial and does not count as a dry round', async () => {
    const run = await runWorkflowScript(SCRIPT, { territories: [territory()] }, (_p, o) =>
      o.label.includes(':in-module:') ? null : { findings: [] },
    )
    expect(territories(run.result)[0]).toMatchObject({ scanFailed: false, partial: true })
    expect(run.calls.some((c) => c.opts.label.endsWith(':r2'))).toBe(true)
  })

  test('a territory no lens ever answered for is flagged scanFailed', async () => {
    const run = await runWorkflowScript(SCRIPT, { territories: [territory()] }, () => null)
    const t = territories(run.result)[0]
    expect(t.scanFailed).toBe(true)
    expect(run.logs.some((l) => l.includes('lib-a') && /fail/i.test(l))).toBe(true)
  })
})

describe('scan.workflow.js validation', () => {
  test("a confirmed finding carries the refuter's ratings and the finder's claim", async () => {
    const run = await runWorkflowScript(SCRIPT, { territories: [territory()] }, (_p, o) =>
      isScan(o) ? { findings: [finding('lib/a.ts', 3, 'real bug')] } : notRefuted,
    )
    expect(territories(run.result)[0].confirmed[0]).toMatchObject({
      claimedSeverity: 'wrong-result',
      severity: 'latent',
      reachableToday: 'only-for-consumers',
    })
  })

  test('a territory with candidates is validated without a scan', async () => {
    const given = territory({ candidates: [finding('lib/a.ts', 3, 'recovered')] })
    const run = await runWorkflowScript(SCRIPT, { territories: [given] }, () => notRefuted)
    expect(run.calls.filter((c) => isScan(c.opts))).toHaveLength(0)
    expect(territories(run.result)[0].confirmed.map((f) => f.title)).toEqual(['recovered'])
  })

  test('a failed refuter leaves the candidate unvalidated, and a refuted one is dropped', async () => {
    const given = territory({
      candidates: [finding('lib/a.ts', 3, 'unjudged'), finding('lib/a.ts', 9, 'refuted')],
    })
    const run = await runWorkflowScript(SCRIPT, { territories: [given] }, (_p, o) =>
      o.label.endsWith(':3') ? null : { ...notRefuted, refuted: true },
    )
    const t = territories(run.result)[0]
    expect(t.confirmed).toEqual([])
    expect(t.unvalidated.map((f) => f.title)).toEqual(['unjudged'])
  })
})
