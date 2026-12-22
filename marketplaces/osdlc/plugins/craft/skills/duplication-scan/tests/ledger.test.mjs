import { afterAll, describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import {
  applyVerdicts,
  convergence,
  emptyLedger,
  mergeFindings,
  mergeObjections,
  reportTables,
} from '../scripts/ledger.mjs'

function finding(id, extra = {}) {
  return {
    id,
    title: `finding ${id}`,
    type: 'exact_clone',
    sites: [
      { path: 'a.ts', lines: '1-10', sha: 'abc', product: 'p', package: 'x' },
      { path: 'b.ts', lines: '1-10', sha: 'abc', product: 'p', package: 'y' },
    ],
    confidence: 0.7,
    status: 'proposed',
    verdict_notes: '',
    ...extra,
  }
}

const noFolds = { round: 1, folds: new Map() }

describe('mergeFindings', () => {
  test('assigns ids, folds a secondary into a primary, and records doc drift', () => {
    const ledger = emptyLedger({})
    const r1 = { charter_id: 'R1.1', findings: [finding('R1.1-F01'), finding('R1.1-F02')] }
    const r2 = {
      charter_id: 'R1.2',
      findings: [
        finding('R1.2-F01', {
          sites: [{ path: 'c.ts', lines: '5-9', sha: 'abc', product: 'p', package: 'z' }],
          confidence: 0.9,
        }),
      ],
      doc_drift: [{ doc: 'README.md:3', claim: 'x', fact: 'y' }],
    }
    const { idmap } = mergeFindings(ledger, [r1, r2], {
      round: 1,
      folds: new Map([['R1.2-F01', 'R1.1-F01']]),
    })
    expect(idmap).toEqual({
      'R1.1-F01': 'F-0001',
      'R1.1-F02': 'F-0002',
      'R1.2-F01': 'F-0001(merged)',
    })
    expect(ledger.findings).toHaveLength(2)
    const primary = ledger.findings[0]
    expect(primary.sites).toHaveLength(3)
    expect(primary.confidence).toBe(0.9)
    expect(primary.merged_from?.[0]?.['id']).toBe('R1.2-F01')
    expect(ledger.doc_drift).toHaveLength(1)
  })

  test('a chained fold (A=B, B=C) lands every secondary in the final primary', () => {
    const ledger = emptyLedger({})
    const at = (path) => ({
      sites: [{ path, lines: '1-2', sha: 'abc', product: 'p', package: 'x' }],
    })
    const { idmap } = mergeFindings(
      ledger,
      [
        { charter_id: 'A', findings: [finding('A-F01', at('a.ts'))] },
        { charter_id: 'B', findings: [finding('B-F01', at('b.ts'))] },
        { charter_id: 'C', findings: [finding('C-F01', at('c.ts'))] },
      ],
      {
        round: 1,
        folds: new Map([
          ['B-F01', 'C-F01'],
          ['A-F01', 'B-F01'],
        ]),
      },
    )
    expect(ledger.findings).toHaveLength(1)
    const root = ledger.findings[0]
    expect(root.sites.map((s) => s['path']).sort()).toEqual(['a.ts', 'b.ts', 'c.ts'])
    expect(root.merged_from?.map((m) => m['id']).sort()).toEqual(['A-F01', 'B-F01'])
    expect(idmap['A-F01']).toBe('F-0001(merged)')
  })

  test('a fold cycle fails instead of dropping its findings', () => {
    const ledger = emptyLedger({})
    const cycle = () =>
      mergeFindings(
        ledger,
        [
          { charter_id: 'A', findings: [finding('A-F01')] },
          { charter_id: 'B', findings: [finding('B-F01')] },
        ],
        {
          round: 1,
          folds: new Map([
            ['A-F01', 'B-F01'],
            ['B-F01', 'A-F01'],
          ]),
        },
      )
    expect(cycle).toThrow(/fold cycle/)
    expect(ledger.findings).toEqual([])
  })

  test('a charter-local id reused across charters fails instead of dropping a finding', () => {
    const ledger = emptyLedger({})
    const clash = () =>
      mergeFindings(
        ledger,
        [
          { charter_id: 'R1.1', findings: [finding('F-01')] },
          { charter_id: 'R1.2', findings: [finding('F-01')] },
        ],
        noFolds,
      )
    expect(clash).toThrow(/charter-prefixed/)
    expect(ledger.findings).toEqual([])
  })

  test('evidence for an unknown finding is reported, not dropped silently', () => {
    const ledger = emptyLedger({})
    const { unknown } = mergeFindings(
      ledger,
      [{ charter_id: 'R1.1', findings: [], evidence_for_existing: { 'F-0042': 'x' } }],
      noFolds,
    )
    expect(unknown).toEqual(['F-0042'])
  })

  test("evidence carrying sites amends the finding's site list", () => {
    const ledger = emptyLedger({})
    mergeFindings(ledger, [{ charter_id: 'R1.1', findings: [finding('R1.1-F01')] }], noFolds)
    mergeFindings(
      ledger,
      [
        {
          charter_id: 'R2.1',
          findings: [],
          evidence_for_existing: {
            'F-0001': {
              note: 'recount',
              sites: [
                { path: 'a.ts', lines: '1-10' },
                { path: 'c.ts', lines: '3' },
              ],
            },
          },
        },
      ],
      { round: 2, folds: new Map() },
    )
    const f = ledger.findings[0]
    expect(f.sites.map((s) => s['path'])).toEqual(['a.ts', 'b.ts', 'c.ts'])
    expect(f.round_last_amended).toBe(2)
  })
})

describe('mergeObjections', () => {
  test('a self-refutation naming an unknown objection is reported', () => {
    const ledger = emptyLedger({})
    const { unknown } = mergeObjections(
      ledger,
      [{ charter_id: 'A1.1', self_refutations: [{ objection: 'O-0099', refuted_by: 'x' }] }],
      1,
    )
    expect(unknown).toEqual(['O-0099'])
    expect(ledger.self_refutations).toEqual([])
  })

  test('a known self-refutation marks its objection', () => {
    const ledger = emptyLedger({})
    mergeFindings(ledger, [{ charter_id: 'R1.1', findings: [finding('R1.1-F01')] }], noFolds)
    mergeObjections(
      ledger,
      [
        {
          charter_id: 'A1.1',
          objections: [
            { id: 'A1.1-O01', against: 'F-0001', severity: 'minor', claim: 'c', evidence: 'e' },
          ],
        },
      ],
      1,
    )
    const { unknown } = mergeObjections(
      ledger,
      [{ charter_id: 'A2.1', self_refutations: [{ objection: 'O-0001', refuted_by: 'new' }] }],
      2,
    )
    expect(unknown).toEqual([])
    expect(ledger.objections[0].self_refuted_round).toBe(2)
    expect(ledger.objections[0].disposition).toBe('unresolved')
  })
})

describe('applyVerdicts', () => {
  test('a status outside the enum fails before the ledger changes', () => {
    const ledger = emptyLedger({})
    mergeFindings(ledger, [{ charter_id: 'R1.1', findings: [finding('R1.1-F01')] }], noFolds)
    const bad = () =>
      applyVerdicts(ledger, [{ verdicts: [{ finding: 'F-0001', status: 'acepted' }] }], 1)
    expect(bad).toThrow(/acepted/)
    expect(ledger.findings[0].status).toBe('proposed')
    expect(ledger.findings[0].verdict_history).toBeUndefined()
  })

  test('a disposition outside the enum fails', () => {
    const ledger = emptyLedger({})
    const bad = () =>
      applyVerdicts(ledger, [{ dispositions: [{ objection: 'O-0001', disposition: 'upheld' }] }], 1)
    expect(bad).toThrow(/upheld/)
  })
})

describe('convergence', () => {
  test('evidence added to an accepted finding re-opens its failed-falsification requirement', () => {
    const ledger = emptyLedger({})
    mergeFindings(ledger, [{ charter_id: 'R1.1', findings: [finding('R1.1-F01')] }], noFolds)
    mergeObjections(
      ledger,
      [{ charter_id: 'A1.1', survived: [{ finding: 'F-0001', tried: [1], note: 'held' }] }],
      1,
    )
    applyVerdicts(ledger, [{ verdicts: [{ finding: 'F-0001', status: 'accepted' }] }], 1)
    expect(convergence(ledger, 2).accepted_without_failed_falsification_report).toEqual([])

    mergeFindings(
      ledger,
      [{ charter_id: 'R2.1', findings: [], evidence_for_existing: { 'F-0001': 'a new site' } }],
      { round: 2, folds: new Map() },
    )
    expect(ledger.findings[0].status).toBe('accepted')
    expect(convergence(ledger, 2).accepted_without_failed_falsification_report).toEqual(['F-0001'])

    mergeObjections(
      ledger,
      [{ charter_id: 'A2.1', survived: [{ finding: 'F-0001', tried: [1], note: 'again' }] }],
      2,
    )
    expect(convergence(ledger, 2).accepted_without_failed_falsification_report).toEqual([])
  })

  test('objections, verdicts, and the quiet-round checklist', () => {
    const ledger = emptyLedger({})
    mergeFindings(
      ledger,
      [{ charter_id: 'R1.1', findings: [finding('R1.1-F01'), finding('R1.1-F02')] }],
      noFolds,
    )
    const { idmap } = mergeObjections(
      ledger,
      [
        {
          charter_id: 'A1.1',
          objections: [
            { id: 'A1.1-O01', against: 'F-0001', class: '6', severity: 'minor' },
            { id: 'A1.1-O02', against: 'F-0002', class: '7', severity: 'fatal' },
          ],
          survived: [{ finding: 'F-0001', tried: [1, 2, 7], note: 'held' }],
        },
      ],
      1,
    )
    expect(idmap['A1.1-O01']).toBe('O-0001')

    const before = convergence(ledger, 1)
    expect(before.quiet).toBe(false)
    expect(before.non_terminal).toEqual(['F-0001', 'F-0002'])
    expect(before.unresolved_fatal_or_material).toEqual(['O-0002'])

    const { changed, missing } = applyVerdicts(
      ledger,
      [
        {
          verdicts: [
            {
              finding: 'F-0001',
              status: 'accepted',
              verdict_notes: 'meets rubric',
              rank_inputs: { benefit: 3, confidence: 0.7, cost: 1 },
            },
            { finding: 'F-0002', status: 'rejected', verdict_notes: 'fatal sustained' },
            { finding: 'F-0404', status: 'rejected' },
          ],
          dispositions: [
            { objection: 'O-0001', disposition: 'sustained' },
            { objection: 'O-0002', disposition: 'sustained' },
          ],
        },
      ],
      1,
    )
    expect(changed).toBe(2)
    expect(missing).toEqual(['F-0404'])
    expect(ledger.findings[0].verdict_notes).toContain('[r1] meets rubric')

    // Round 1 changed verdicts; an idle round 2 is quiet because F-0001's
    // round-1 report covers its final form.
    expect(convergence(ledger, 1).quiet).toBe(false)
    const r2 = convergence(ledger, 2)
    expect(r2.quiet).toBe(true)
    expect(r2.counts).toEqual({ accepted: 1, rejected: 1 })

    applyVerdicts(ledger, [{ verdicts: [{ finding: 'F-0002', status: 'accepted' }] }], 3)
    const r3 = convergence(ledger, 3)
    expect(r3.quiet).toBe(false)
    expect(r3.accepted_without_failed_falsification_report).toEqual(['F-0002'])

    const tables = reportTables(ledger)
    expect(tables).toContain('| 1 | F-0001 |')
    expect(tables).toContain('## Rejected')
  })
})

describe('command line', () => {
  const SCRIPT = join(import.meta.dir, '../scripts/ledger.mjs')
  const root = mkdtempSync(join(tmpdir(), 'duplication-ledger-'))
  afterAll(() => rmSync(root, { recursive: true, force: true }))
  const cli = (...args) => spawnSync('node', [SCRIPT, ...args], { cwd: root, encoding: 'utf8' })
  const put = (name, value) => {
    writeFileSync(join(root, name), JSON.stringify(value))
    return name
  }
  const ledgerText = () => readFileSync(join(root, '.scan/ledger.json'), 'utf8')

  test('a scan runs end to end, and a quiet round is the latest round', () => {
    expect(cli('init', '--param', 'MAX_ROUNDS=5').status).toBe(0)
    expect(cli('init').status).toBe(1)

    const merged = cli(
      'merge-findings',
      '--round',
      '1',
      put('r1.json', { charter_id: 'R1.1', findings: [finding('R1.1-F01')] }),
    )
    expect(merged.stdout).toContain('R1.1-F01 -> F-0001')
    const held = { finding: 'F-0001', tried: [1], note: 'held' }
    cli('merge-objections', '--round', '1', put('a1.json', { charter_id: 'A1', survived: [held] }))
    const verdict = { finding: 'F-0001', status: 'accepted' }
    cli('apply-verdicts', '--round', '1', put('v1.json', { verdicts: [verdict] }))
    expect(cli('status').stdout).toContain('quiet: false')

    cli('apply-verdicts', '--round', '2', put('v2.json', { verdicts: [verdict] }))
    const status = cli('status').stdout
    expect(status).toContain('round 2:')
    expect(status).toContain('quiet: true')
    expect(cli('report-tables').stdout).toContain('| 1 | F-0001 |')
  })

  test('a repeated merge, a bad finding and a round that never ran are refused', () => {
    const before = ledgerText()
    const again = cli('merge-findings', '--round', '3', 'r1.json')
    expect(again.stderr).toContain('already in the ledger')
    const nosites = { charter_id: 'R3', findings: [{ id: 'R3-F01', title: 't', sites: null }] }
    expect(cli('merge-findings', '--round', '3', put('n.json', nosites)).status).toBe(1)
    const loud = { id: 'A3-O1', against: 'F-0001', severity: 'Fatal' }
    const file = put('s.json', { charter_id: 'A3', objections: [loud] })
    expect(cli('merge-objections', '--round', '3', file).stderr).toContain('severity')
    expect(cli('status', '--round', '9').stderr).toContain('has not run')
    expect(ledgerText()).toBe(before)
  })

  test('bad input exits 1 and leaves the ledger as it was', () => {
    const before = ledgerText()
    const bad = put('bad.json', { verdicts: [{ finding: 'F-0001', status: 'nope' }] })
    for (const args of [
      ['apply-verdicts', '--round', '3', bad],
      ['apply-verdicts', bad],
      ['merge-findings', '--round', 'x', bad],
      ['merge-findings', '--round', '3', 'absent.json'],
      ['toString'],
    ])
      expect(cli(...args).status).toBe(1)
    expect(ledgerText()).toBe(before)
  })
})
