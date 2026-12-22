#!/usr/bin/env node
// The duplication-scan ledger: one JSON file under the scan's work directory that holds every
// finding, objection and failed-falsification report across rounds. Agents write one JSON file per
// charter; these commands fold them in, assign the stable F-nnnn and O-nnnn ids the report cites,
// apply the Arbiter's verdicts, and print the convergence checklist the skill's exit decision reads.
//
//   node ledger.mjs init             [--workdir .scan] [--param K=V]...
//   node ledger.mjs merge-findings   [--workdir .scan] --round <n> [--fold SEC=PRIM]... <charter.json>...
//   node ledger.mjs merge-objections [--workdir .scan] --round <n> <adversary.json>...
//   node ledger.mjs apply-verdicts   [--workdir .scan] --round <n> <arbiter.json>...
//   node ledger.mjs status           [--workdir .scan] [--round <n>]
//   node ledger.mjs report-tables    [--workdir .scan]
//
// Paths resolve from the current directory. Bad input exits 1 and leaves the ledger unchanged.
// Node 22 or later, no dependencies.

import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

export const STATUSES = ['proposed', 'contested', 'accepted', 'rejected', 'deferred']
export const SEVERITIES = ['fatal', 'material', 'minor']
const DISPOSITIONS = ['sustained', 'overruled', 'unresolved']
export const TERMINAL = ['accepted', 'rejected', 'contested', 'deferred']

function invalid(message) {
  throw new Error(message)
}

export function ledgerPath(workdir) {
  return join(workdir, 'ledger.json')
}

export function emptyLedger(params) {
  return {
    schema: 'duplication-scan/ledger/v1',
    latest_round: 0,
    parameters: params,
    findings: [],
    objections: [],
    survived: [],
    self_refutations: [],
    doc_drift: [],
  }
}

export function loadLedger(workdir) {
  const raw = readJsonFile(ledgerPath(workdir))
  return { ...emptyLedger({}), ...raw }
}

export function saveLedger(workdir, ledger) {
  writeFileSync(ledgerPath(workdir), JSON.stringify(ledger, null, 1) + '\n')
}

export function readJsonFile(path) {
  if (!existsSync(path)) invalid(`input file missing: ${path}`)
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (err) {
    return invalid(`malformed JSON in ${path}: ${err.message}`)
  }
}

const pad = (n) => String(n).padStart(4, '0')

function asArray(v) {
  return Array.isArray(v) ? v : []
}

function oneOf(allowed, value, what) {
  if (typeof value === 'string' && allowed.includes(value)) return value
  return invalid(`${what} ${JSON.stringify(value)} is not one of ${allowed.join(', ')}`)
}

const siteKey = (x) => `${String(x['path'])}:${String(x['lines'])}`

/** Append the sites `f` does not already cite. */
function addSites(f, sites) {
  const seen = new Set(f.sites.map(siteKey))
  for (const site of sites) if (!seen.has(siteKey(site))) f.sites.push(site)
}

/**
 * Assign `F-nnnn` ids to every charter's findings. `folds` maps a secondary
 * charter-local id to the primary it folds into (sites unioned, the
 * secondary kept under `merged_from`). A chain of folds lands in its last
 * primary; a cycle is rejected. An `evidence_for_existing` entry is
 * kept under the finding's `round_evidence`, and any `sites` it carries are
 * added to the finding's own. Returns charter-local id → ledger id,
 * and the finding ids `evidence_for_existing` named that the ledger lacks.
 */
export function mergeFindings(ledger, charters, opts) {
  // Keyed by `<charter>/<charter-local id>` so a reused id fails loudly
  // instead of overwriting another charter's finding.
  const all = new Map()
  const charterOf = new Map()
  const keyOf = new Map()
  for (const d of charters) {
    const cid = String(d['charter_id'] ?? '?')
    for (const f of asArray(d['findings'])) {
      if (!f.id || !f.title || !Array.isArray(f.sites))
        invalid(`charter ${cid} finding ${f.id ?? '?'} needs an id, a title and a sites list`)
      if (ledger.findings.some((x) => x.charter === cid && x.source_id === f.id))
        invalid(`finding ${f.id} of charter ${cid} is already in the ledger`)
      const key = `${cid}/${f.id}`
      if (all.has(key)) invalid(`charter ${cid} emits finding id ${f.id} twice`)
      const clash = keyOf.get(f.id)
      if (clash)
        invalid(
          `finding id ${f.id} emitted by ${charterOf.get(clash)} and ${cid}; ids must be charter-prefixed (<charter_id>-F<nn>)`,
        )
      all.set(key, f)
      charterOf.set(key, cid)
      keyOf.set(f.id, key)
    }
  }
  const foldKey = (id) =>
    keyOf.get(id) ?? invalid(`fold references unknown charter finding id ${id}`)
  const direct = new Map([...opts.folds].map(([sec, prim]) => [foldKey(sec), foldKey(prim)]))
  // Point each secondary at the root of its chain: a primary that is itself
  // folded would otherwise be skipped below, losing what was folded into it.
  const rootOf = (key) => {
    const seen = new Set()
    let at = key
    while (direct.has(at)) {
      if (seen.has(at)) invalid(`fold cycle through ${all.get(key)?.id ?? key}`)
      seen.add(at)
      at = direct.get(at)
    }
    return at
  }
  const folds = new Map([...direct.keys()].map((sec) => [sec, rootOf(sec)]))
  for (const [sec, prim] of folds) {
    const p = all.get(prim)
    const s = all.get(sec)
    addSites(p, s.sites)
    p.merged_from = [
      ...(p.merged_from ?? []),
      {
        id: s.id,
        charter: charterOf.get(sec) ?? null,
        title: s.title,
        type: s.type,
        divergence: s['divergence'] ?? null,
        evidence: s['evidence'] ?? null,
        proposal: s['proposal'] ?? null,
        cost: s['cost'] ?? null,
        confidence: s.confidence,
      },
    ]
    p.confidence = Math.max(p.confidence, s.confidence)
  }
  const idmap = {}
  let n = ledger.findings.length + 1
  for (const [key, f] of all) {
    if (folds.has(key)) continue
    const id = `F-${pad(n++)}`
    idmap[f.id] = id
    ledger.findings.push({
      ...f,
      id,
      charter: charterOf.get(key) ?? '?',
      source_id: f.id,
      status: 'proposed',
      verdict_notes: f.verdict_notes ?? '',
      round_first_seen: opts.round,
      round_last_changed: opts.round,
      round_last_amended: opts.round,
    })
  }
  for (const [sec, prim] of folds) {
    const s = all.get(sec)
    const p = all.get(prim)
    idmap[s.id] = `${idmap[p.id] ?? '?'}(merged)`
  }

  const unknown = []
  const byId = new Map(ledger.findings.map((f) => [f.id, f]))
  for (const d of charters) {
    const cid = String(d['charter_id'] ?? '?')
    const ev = d['evidence_for_existing']
    if (ev && typeof ev === 'object') {
      for (const [key, value] of Object.entries(ev)) {
        const fid = key.split('_')[0] ?? key
        const f = byId.get(fid)
        if (!f) {
          unknown.push(fid)
          continue
        }
        f.round_evidence = [
          ...(f.round_evidence ?? []),
          { round: opts.round, charter: cid, key, evidence: value },
        ]
        if (value && typeof value === 'object') addSites(f, asArray(value['sites']))
        f.round_last_amended = opts.round
      }
    }
    for (const item of asArray(d['doc_drift']))
      ledger.doc_drift.push({ round: opts.round, charter: cid, item })
  }
  return { idmap, unknown }
}

/**
 * Assign `O-nnnn` ids to Adversary objections and record `survived` entries
 * and self-refutations. `unknown` lists self-refutations naming an objection
 * the ledger does not hold.
 */
export function mergeObjections(ledger, files, round) {
  const idmap = {}
  const unknown = []
  let n = ledger.objections.length + 1
  const byId = new Map(ledger.objections.map((o) => [o.id, o]))
  for (const d of files) {
    const cid = String(d['charter_id'] ?? '?')
    for (const o of asArray(d['objections'])) {
      oneOf(SEVERITIES, o.severity, `objection ${o.id} severity`)
      if (!ledger.findings.some((f) => f.id === o.against)) unknown.push(String(o.against))
      const id = `O-${pad(n++)}`
      idmap[o.id] = id
      const entry = {
        ...o,
        id,
        source_id: o.id,
        charter: cid,
        round,
        disposition:
          o.disposition === undefined
            ? 'unresolved'
            : oneOf(DISPOSITIONS, o.disposition, `objection ${o.id} disposition`),
      }
      ledger.objections.push(entry)
      byId.set(id, entry)
    }
    for (const s of asArray(d['survived'])) ledger.survived.push({ ...s, charter: cid, round })
    for (const s of asArray(d['self_refutations'])) {
      const target = byId.get(String(s['objection']))
      if (!target) {
        unknown.push(String(s['objection']))
        continue
      }
      ledger.self_refutations.push({ ...s, charter: cid, round })
      target.self_refuted_round = round
      target['self_refutation'] = s['refuted_by'] ?? ''
    }
  }
  return { idmap, unknown }
}

/**
 * Apply Arbiter verdicts and objection dispositions. A status or disposition
 * outside its enum fails the whole call before the ledger changes; `missing`
 * lists finding or objection ids the ledger does not hold.
 */
export function applyVerdicts(ledger, files, round) {
  for (const d of files) {
    for (const v of asArray(d['verdicts']))
      oneOf(STATUSES, v['status'], `verdict for ${String(v['finding'])}: status`)
    for (const dsp of asArray(d['dispositions']))
      oneOf(DISPOSITIONS, dsp['disposition'], `objection ${String(dsp['objection'])} disposition`)
  }
  const byF = new Map(ledger.findings.map((f) => [f.id, f]))
  const byO = new Map(ledger.objections.map((o) => [o.id, o]))
  let changed = 0
  const missing = []
  for (const d of files) {
    for (const v of asArray(d['verdicts'])) {
      const f = byF.get(String(v['finding']))
      if (!f) {
        missing.push(String(v['finding']))
        continue
      }
      const to = v['status']
      const from = f.status
      const notes = String(v['verdict_notes'] ?? '')
      const rank = v['rank_inputs'] ?? undefined
      const entry = { round, from, to, notes }
      if (rank) {
        entry.rank_inputs = rank
        f.rank_inputs = rank
      }
      f.verdict_history = [...(f.verdict_history ?? []), entry]
      f.verdict_notes = `${f.verdict_notes}\n[r${round}] ${notes}`.trim()
      if (to !== from) {
        f.status = to
        f.round_last_changed = round
        changed++
      }
    }
    for (const dsp of asArray(d['dispositions'])) {
      const o = byO.get(String(dsp['objection']))
      if (!o) {
        missing.push(String(dsp['objection']))
        continue
      }
      o.disposition = dsp['disposition']
      o['arbiter_note'] = dsp['note'] ?? ''
    }
  }
  return { changed, missing }
}

/** The latest round the ledger has seen; `status`'s default round. */
export function latestRound(ledger) {
  return ledger.latest_round
}

export function convergence(ledger, round) {
  const counts = {}
  for (const f of ledger.findings) counts[f.status] = (counts[f.status] ?? 0) + 1
  const statusChanges = []
  for (const f of ledger.findings) {
    for (const h of f.verdict_history ?? []) {
      if (h.round === round && h.from !== h.to)
        statusChanges.push({ finding: f.id, from: h.from, to: h.to })
    }
  }
  const fatalOrMaterial = (o) => o.severity === 'fatal' || o.severity === 'material'
  const newFatalOrMaterial = ledger.objections
    .filter((o) => o.round === round && fatalOrMaterial(o))
    .map((o) => o.id)
  const nonTerminal = ledger.findings.filter((f) => !TERMINAL.includes(f.status)).map((f) => f.id)
  const unresolved = ledger.objections
    .filter((o) => o.disposition === 'unresolved' && fatalOrMaterial(o))
    .map((o) => o.id)
  const newAbove = ledger.findings
    .filter((f) => f.round_first_seen === round && f.confidence > 0.5)
    .map((f) => f.id)
  const lacking = []
  for (const f of ledger.findings) {
    if (f.status !== 'accepted') continue
    const settled = Math.max(f.round_last_changed, f.round_last_amended ?? 0)
    if (!ledger.survived.some((s) => s.finding === f.id && s.round >= settled)) lacking.push(f.id)
  }
  const quiet =
    newAbove.length === 0 &&
    statusChanges.length === 0 &&
    newFatalOrMaterial.length === 0 &&
    nonTerminal.length === 0 &&
    unresolved.length === 0 &&
    lacking.length === 0
  return {
    round,
    counts,
    new_findings_above_0_5: newAbove,
    status_changes: statusChanges,
    new_fatal_or_material: newFatalOrMaterial,
    non_terminal: nonTerminal,
    unresolved_fatal_or_material: unresolved,
    accepted_without_failed_falsification_report: lacking,
    quiet,
  }
}

function rank(f) {
  const r = f.rank_inputs ?? {}
  const b = r.benefit ?? 0
  const c = r.confidence ?? f.confidence ?? 0
  const k = r.cost ?? 5
  return { b, c, k, score: (b * c) / Math.max(k, 1) }
}

/** The markdown tables `report.md` starts from. */
export function reportTables(ledger) {
  const out = []
  const accepted = ledger.findings
    .filter((f) => f.status === 'accepted')
    .sort((x, y) => rank(y).score - rank(x).score)
  out.push('## Accepted (ranked by benefit × confidence ÷ cost)', '')
  out.push(
    '| # | ID | Title | Type | Sites | B | Conf | Cost | Score |',
    '|---:|---|---|---|---:|---:|---:|---:|---:|',
  )
  accepted.forEach((f, i) => {
    const r = rank(f)
    out.push(
      `| ${i + 1} | ${f.id} | ${f.title.slice(0, 110).replaceAll('|', '\\|')} | \`${f.type}\` | ${f.sites.length} | ${r.b} | ${r.c.toFixed(2)} | ${r.k} | ${r.score.toFixed(2)} |`,
    )
  })
  for (const st of ['contested', 'deferred', 'rejected']) {
    out.push('', `## ${st[0]?.toUpperCase()}${st.slice(1)}`, '')
    for (const f of ledger.findings.filter((x) => x.status === st)) {
      const note = f.verdict_notes.trim().split('\n').at(-1) ?? ''
      out.push(`- **${f.id}** — ${f.title.slice(0, 120)}`, `  - ${note.slice(0, 400)}`)
    }
  }
  return out.join('\n') + '\n'
}

function convergenceLines(c) {
  const list = (ids) => `[${ids.join(', ')}]`
  return [
    `round ${c.round}: ${JSON.stringify(c.counts)}`,
    `new findings > 0.5: ${c.new_findings_above_0_5.length}; status changes: ${c.status_changes.length}; new fatal/material: ${c.new_fatal_or_material.length}`,
    `non-terminal: ${list(c.non_terminal)}; unresolved fatal/material: ${list(c.unresolved_fatal_or_material)}`,
    `accepted without failed-falsification report: ${list(c.accepted_without_failed_falsification_report)}`,
    `quiet: ${c.quiet}`,
  ]
}

const idLines = ({ idmap, unknown }) => [
  ...Object.entries(idmap).map(([from, to]) => `${from} -> ${to}`),
  ...(unknown.length > 0 ? [`unknown ids: ${unknown.join(', ')}`] : []),
]

function splitPair(flag, pair) {
  const at = pair.indexOf('=')
  if (at < 1 || at === pair.length - 1) invalid(`${flag} needs KEY=VALUE, got ${pair}`)
  return [pair.slice(0, at), pair.slice(at + 1)]
}

const COMMANDS = {
  init(o) {
    const params = Object.fromEntries(o.param.map((p) => splitPair('--param', p)))
    if (existsSync(ledgerPath(o.workdir)))
      invalid(`ledger already exists at ${ledgerPath(o.workdir)}`)
    mkdirSync(join(o.workdir, 'rounds'), { recursive: true })
    mkdirSync(join(o.workdir, 'data'), { recursive: true })
    const ledger = emptyLedger(params)
    return { ledger, save: true, lines: [] }
  },
  'merge-findings'(o) {
    const folds = new Map(o.fold.map((p) => splitPair('--fold', p)))
    const ledger = loadLedger(o.workdir)
    const merged = mergeFindings(ledger, o.files.map(readJsonFile), { round: o.round, folds })
    const dir = join(o.workdir, 'rounds', `r${o.round}`)
    mkdirSync(dir, { recursive: true })
    const path = join(dir, 'idmap.json')
    // Another merge of the same round may have written its own part.
    const idmap = { ...(existsSync(path) ? readJsonFile(path) : {}), ...merged.idmap }
    writeFileSync(path, JSON.stringify(idmap, null, 1) + '\n')
    return { ledger, save: true, lines: idLines(merged) }
  },
  'merge-objections'(o) {
    const ledger = loadLedger(o.workdir)
    const merged = mergeObjections(ledger, o.files.map(readJsonFile), o.round)
    return { ledger, save: true, lines: idLines(merged) }
  },
  'apply-verdicts'(o) {
    const ledger = loadLedger(o.workdir)
    const { changed, missing } = applyVerdicts(ledger, o.files.map(readJsonFile), o.round)
    return {
      ledger,
      save: true,
      lines: [
        `status changes: ${changed}`,
        ...idLines({ idmap: {}, unknown: missing }),
        ...convergenceLines(convergence(ledger, o.round)),
      ],
    }
  },
  status(o) {
    const ledger = loadLedger(o.workdir)
    const latest = latestRound(ledger)
    if (o.round > latest) invalid(`round ${o.round} has not run; the latest is ${latest}`)
    return { ledger, lines: convergenceLines(convergence(ledger, o.round ?? latest)) }
  },
  'report-tables'(o) {
    const ledger = loadLedger(o.workdir)
    return { ledger, lines: [reportTables(ledger)] }
  },
}

const MERGES = ['merge-findings', 'merge-objections', 'apply-verdicts']

/** Run one command and return the text it prints. Throws on bad input. */
export function run(argv) {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      workdir: { type: 'string', default: '.scan' },
      round: { type: 'string' },
      param: { type: 'string', multiple: true, default: [] },
      fold: { type: 'string', multiple: true, default: [] },
    },
  })
  const [name, ...files] = positionals
  if (!Object.hasOwn(COMMANDS, name ?? ''))
    invalid(`usage: ledger.mjs <${Object.keys(COMMANDS).join('|')}>`)
  if (values.round !== undefined && !/^\d+$/.test(values.round))
    invalid(`--round needs a whole number, got ${values.round}`)
  if (MERGES.includes(name) && values.round === undefined) invalid(`${name} needs --round`)
  if (MERGES.includes(name) && files.length === 0) invalid(`${name} needs at least one JSON file`)
  const round = values.round === undefined ? undefined : Number(values.round)
  const { ledger, save, lines } = COMMANDS[name]({ ...values, round, files })
  if (save) {
    ledger.latest_round = Math.max(ledger.latest_round, round ?? 0)
    saveLedger(values.workdir, ledger)
  }
  return [
    ...lines,
    `DUPLICATION-SCAN-LEDGER-OK cmd=${name} findings=${ledger.findings.length} objections=${ledger.objections.length}`,
  ].join('\n')
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(run(process.argv.slice(2)))
  } catch (err) {
    console.error(`ledger: ${err.message}`)
    process.exit(1)
  }
}
