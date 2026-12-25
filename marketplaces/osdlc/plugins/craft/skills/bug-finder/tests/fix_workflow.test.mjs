/**
 * Control-flow tests for fix.workflow.js, run with stubbed agents.
 */

import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'

import { runWorkflowScript } from './_workflow_script.mjs'

const SCRIPT = join(import.meta.dir, '..', 'scripts', 'fix.workflow.js')
const CHECKS = 'make check'

function finding(title, line) {
  return {
    file: 'lib/a.ts',
    line,
    title,
    why: 'w',
    failureScenario: 'f',
    severity: 'wrong-result',
  }
}

const A = 'alpha off-by-one'
const B = 'beta null deref'

function territory(extra = {}) {
  return {
    id: 'lib-a',
    name: 'lib a',
    worktree: '/wt/lib-a',
    branch: 'bugfix/lib-a',
    paths: ['lib/a.ts'],
    findings: [finding(A, 10), finding(B, 20)],
    ...extra,
  }
}

const fixed = { applied: [], changedFiles: ['lib/a.ts'] }
// The verifier matches verdicts to findings by 1-based index; the titles are
// A then B in `territory()`.
const indexOf = (title) => (title === A ? 1 : 2)
const pinned = (title) => ({
  index: indexOf(title),
  title,
  fixed: true,
  testPins: true,
  noFixNeeded: false,
  reason: 'ok',
})
const notFixed = (title) => ({
  index: indexOf(title),
  title,
  fixed: false,
  testPins: false,
  noFixNeeded: false,
  reason: 'still broken',
})
const verifyResult = (perFinding) => ({
  perFinding,
  qualityOk: true,
  failsOnBase: false,
  regressionRisk: [],
})
const landed = { landed: true, prUrl: 'https://example.test/pr/1' }

const is = (prefix) => (o) => o.label.startsWith(prefix)
const isRepair = (o) => /^fix:.*:repair/.test(o.label)
const callsTo = (calls, pred) => calls.filter((c) => pred(c.opts))

async function run(t, handler) {
  return runWorkflowScript(
    SCRIPT,
    { territories: [t], checks: CHECKS, baseBranch: 'trunk' },
    handler,
  )
}

describe('fix.workflow.js land step', () => {
  test('lands on the given base with one push', async () => {
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o)) return verifyResult([pinned(A), pinned(B)])
      if (is('land:')(o)) return landed
      return fixed
    })
    expect(callsTo(r.calls, is('verify:'))[0].prompt).toContain(CHECKS)
    const land = callsTo(r.calls, is('land:'))
    expect(land).toHaveLength(1)
    expect(land[0].prompt).toContain('gh pr create --base trunk --head bugfix/lib-a')
    expect(land[0].prompt).toContain('push -u origin bugfix/lib-a')
  })

  test('a territory without a worktree is skipped before any agent runs', async () => {
    const r = await run(territory({ worktree: undefined }), () => fixed)
    expect(r.calls).toHaveLength(0)
    expect(r.result.landed[0]).toMatchObject({ landed: false })
  })

  test('without a base branch nothing runs', async () => {
    const r = await runWorkflowScript(SCRIPT, { territories: [territory()] }, () => fixed)
    expect(r.result).toEqual({ error: 'no baseBranch supplied' })
    expect(r.calls).toHaveLength(0)
  })

  test('checks broken by the changes are repaired once, then block the PR', async () => {
    const red = { ...verifyResult([pinned(A), pinned(B)]), qualityOk: false, qualityOutput: 'lint' }
    const r = await run(territory(), (_p, o) => (is('verify:')(o) ? red : fixed))
    expect(callsTo(r.calls, isRepair)).toHaveLength(1)
    expect(callsTo(r.calls, is('land:'))).toHaveLength(0)
    expect(r.result.landed[0]).toMatchObject({ landed: false, reason: 'checks fail: lint' })
  })

  test('checks already red on the base branch neither repair nor block', async () => {
    const red = { ...verifyResult([pinned(A), pinned(B)]), qualityOk: false, failsOnBase: true }
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o)) return red
      return is('land:')(o) ? landed : fixed
    })
    expect(callsTo(r.calls, isRepair)).toHaveLength(0)
    expect(callsTo(r.calls, is('land:'))).toHaveLength(1)
  })

  test('tells the land agent to revert findings the verifier rejected', async () => {
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o)) return verifyResult([pinned(A), notFixed(B)])
      if (is('land:')(o)) return landed
      return fixed
    })
    const land = callsTo(r.calls, is('land:'))
    expect(land).toHaveLength(1)
    const prompt = land[0].prompt
    const verifiedSection = prompt.slice(
      prompt.indexOf('Verified fixes'),
      prompt.indexOf('Did NOT verify'),
    )
    expect(verifiedSection).toContain(A)
    expect(verifiedSection).not.toContain(B)
    expect(prompt).toMatch(new RegExp(`REVERT[^\\n]*\\n[^]*${B}`))
  })

  test('a territory without paths returns landed:false instead of vanishing', async () => {
    const t = territory()
    delete t['paths']
    const r = await run(t, (_p, o) => {
      if (is('verify:')(o)) return verifyResult([pinned(A), pinned(B)])
      if (is('land:')(o)) return landed
      return fixed
    })
    const out = r.result.landed
    expect(out).toHaveLength(1)
    expect(out[0]).toMatchObject({ id: 'lib-a', landed: false })
    expect(callsTo(r.calls, is('fix:'))).toHaveLength(0)
  })
})

describe('fix.workflow.js verify loop', () => {
  test('an agreed not-a-bug finding does not trigger a repair round', async () => {
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o))
        return verifyResult([
          pinned(A),
          {
            index: 2,
            title: B,
            fixed: true,
            testPins: false,
            noFixNeeded: true,
            reason: 'agree: not a bug',
          },
        ])
      if (is('land:')(o)) return landed
      return fixed
    })
    expect(callsTo(r.calls, isRepair)).toHaveLength(0)
    expect(r.logs.some((l) => l.includes('unfixed'))).toBe(false)
  })

  test('a verdict with a retitled finding still matches by index', async () => {
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o))
        return verifyResult([pinned(A), { ...pinned(B), title: 'beta, reworded by the verifier' }])
      if (is('land:')(o)) return landed
      return fixed
    })
    expect(callsTo(r.calls, isRepair)).toHaveLength(0)
    expect(callsTo(r.calls, is('land:'))).toHaveLength(1)
  })

  test('a finding with no verdict is unfixed, so repair runs', async () => {
    let verifies = 0
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o)) {
        verifies += 1
        return verifies === 1 ? verifyResult([pinned(A)]) : verifyResult([pinned(A), pinned(B)])
      }
      if (is('land:')(o)) return landed
      return fixed
    })
    const repairs = callsTo(r.calls, isRepair)
    expect(repairs).toHaveLength(1)
    expect(repairs[0].prompt).toContain(`NOT FIXED: ${B}`)
  })

  test('a repair agent that returns nothing is re-verified before anything lands', async () => {
    let verifies = 0
    const r = await run(territory(), (_p, o) => {
      if (is('verify:')(o)) {
        verifies += 1
        // After the failed repair the tree no longer verifies at all.
        return verifies === 1
          ? verifyResult([pinned(A), notFixed(B)])
          : verifyResult([notFixed(A), notFixed(B)])
      }
      if (isRepair(o)) return null
      if (is('land:')(o)) return landed
      return fixed
    })
    expect(verifies).toBe(2)
    expect(callsTo(r.calls, is('land:'))).toHaveLength(0)
    const out = r.result.landed
    expect(out[0]).toMatchObject({ landed: false })
  })
})
