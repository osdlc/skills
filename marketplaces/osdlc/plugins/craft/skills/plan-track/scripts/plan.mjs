#!/usr/bin/env node
// A markdown checklist plan with a generated Mermaid graph. The block format is in plan-track.md
// beside this script. Plain node, no dependencies.
import { existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

export const STATES = ['todo', 'doing', 'done', 'blocked']
const BEGIN = /^<!--\s*plan-track:begin\s+id=([A-Za-z0-9_.-]+)\s*-->\s*$/
const END = /^<!--\s*plan-track:end\s+id=([A-Za-z0-9_.-]+)\s*-->\s*$/
const GRAPH_BEGIN = '<!-- plan-track:graph:begin -->'
const GRAPH_END = '<!-- plan-track:graph:end -->'
const STEP = /^(\s*)([-*+]) \[([ xX])\] (\S+)(?:\s+(.*?))?\s*$/
const FENCE = /^ {0,3}(`{3,}|~{3,})/
/** A step id: letters, digits, `.`, `-` or `_`, starting with a letter or digit, with at least one digit. */
export const STEP_ID = /^(?=[^\d]*\d)[A-Za-z0-9][A-Za-z0-9._-]*$/
const BLOCK_ID = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/
const LABEL_MAX = 60

const COLORS = {
  todo: 'fill:#e5e7eb,stroke:#6b7280,color:#111827',
  doing: 'fill:#bfdbfe,stroke:#1d4ed8,color:#0b1f4d',
  done: 'fill:#bbf7d0,stroke:#15803d,color:#052e16',
  blocked: 'fill:#fecaca,stroke:#b91c1c,color:#450a0a',
}

export class PlanError extends Error {
  constructor(message, code = 1) {
    super(message)
    this.code = code
  }
}

/** For each line, whether it sits inside a fenced code block (fence lines included). */
function fencedLines(lines) {
  const inside = []
  let open = null
  for (const line of lines) {
    const f = line.match(FENCE)
    if (open) {
      inside.push(true)
      if (f && f[1][0] === open[0] && f[1].length >= open.length && !line.slice(f[0].length).trim())
        open = null
    } else if (f) {
      inside.push(true)
      open = f[1]
    } else inside.push(false)
  }
  return inside
}

/** Every plan-track block in `lines` outside fenced code: { id, begin, end } (marker line indexes). */
export function findBlocks(lines) {
  const fenced = fencedLines(lines)
  const blocks = []
  let open = null
  lines.forEach((line, i) => {
    if (fenced[i]) return
    const b = line.match(BEGIN)
    const e = line.match(END)
    if (b) {
      if (open) throw new PlanError(`line ${i + 1}: block ${b[1]} opens inside block ${open.id}`)
      open = { id: b[1], begin: i }
    } else if (e) {
      if (!open || open.id !== e[1])
        throw new PlanError(`line ${i + 1}: end marker for ${e[1]} has no matching begin`)
      blocks.push({ ...open, end: i })
      open = null
    }
  })
  if (open) throw new PlanError(`block ${open.id} has no end marker`)
  const seen = new Set()
  for (const b of blocks) {
    if (seen.has(b.id)) throw new PlanError(`two blocks share the id ${b.id}`)
    seen.add(b.id)
  }
  return blocks
}

/** Pick the block named `id`, or the only block when `id` is not given. */
export function pickBlock(lines, id) {
  const blocks = findBlocks(lines)
  if (id) {
    const b = blocks.find((x) => x.id === id)
    if (!b) throw new PlanError(`no plan-track block with id ${id}`)
    return b
  }
  if (blocks.length === 1) return blocks[0]
  if (blocks.length === 0) throw new PlanError('no plan-track block in this file; run init first')
  throw new PlanError(`several blocks (${blocks.map((b) => b.id).join(', ')}); pass --id`, 2)
}

/** The graph section's line indexes inside a block, or null. */
function graphRange(lines, block) {
  let gb = -1
  for (let i = block.begin + 1; i < block.end; i++) {
    if (lines[i].trim() === GRAPH_BEGIN) gb = i
    else if (lines[i].trim() === GRAPH_END && gb >= 0) return { begin: gb, end: i }
  }
  return null
}

/** Split a comma-separated id list. */
export function splitIds(s) {
  return (s ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
}

/** Split a step's text into text, after-ids and tag. */
function parseRest(rest) {
  let text = rest ?? ''
  let tag = null
  let after = []
  const t = text.match(/\s*#(doing|blocked)\s*$/)
  if (t) {
    tag = t[1]
    text = text.slice(0, t.index)
  }
  const a = text.match(/\s*\(after:\s*([^)]*)\)\s*$/)
  if (a) {
    after = splitIds(a[1])
    text = text.slice(0, a.index)
  }
  return { text: text.trim(), after, tag }
}

/**
 * @typedef {object} Step
 * @property {string} id
 * @property {string} text
 * @property {string[]} after
 * @property {'doing' | 'blocked' | null} tag
 * @property {boolean} checked
 * @property {'todo' | 'doing' | 'done' | 'blocked'} state
 * @property {number} line index of the step's line in the file
 * @property {string} indent
 * @property {string} bullet
 * @property {string | null} parent id of the enclosing top-level step
 * @property {number} depth 0 top level, 1 sub-step, 2 deeper (a problem)
 */

/**
 * The steps in a block, in order. The graph section and fenced code are skipped; non-step lines
 * are left alone.
 * @returns {Step[]}
 */
export function parseSteps(lines, block) {
  const g = graphRange(lines, block)
  const fenced = fencedLines(lines)
  const steps = []
  let top = null
  let subIndent = null
  for (let i = block.begin + 1; i < block.end; i++) {
    if ((g && i >= g.begin && i <= g.end) || fenced[i]) continue
    const m = lines[i].match(STEP)
    if (!m) continue
    const [, indent, bullet, box, id, rest] = m
    const { text, after, tag } = parseRest(rest)
    const checked = box !== ' '
    const step = {
      id,
      text,
      after,
      tag,
      checked,
      state: checked ? 'done' : (tag ?? 'todo'),
      line: i,
      indent,
      bullet,
      parent: null,
      depth: 0,
    }
    if (indent.length === 0) {
      top = step
      subIndent = null
    } else {
      step.parent = top ? top.id : null
      if (subIndent === null) subIndent = indent.length
      step.depth = indent.length > subIndent ? 2 : 1
    }
    steps.push(step)
  }
  return steps
}

/** Problems with a plan's steps, as strings. Empty means the plan is sound. */
export function checkSteps(steps) {
  const problems = []
  const ids = new Map()
  for (const s of steps) {
    if (!STEP_ID.test(s.id))
      problems.push(`line ${s.line + 1}: "${s.id}" is not a step id (want one like t1 or db-2)`)
    if (ids.has(s.id))
      problems.push(`duplicate id ${s.id} (lines ${ids.get(s.id).line + 1} and ${s.line + 1})`)
    else ids.set(s.id, s)
  }
  for (const s of steps) {
    for (const a of s.after) if (!ids.has(a)) problems.push(`${s.id}: after names unknown id ${a}`)
    if (s.depth === 1 && !s.parent)
      problems.push(`${s.id}: indented step has no parent step above it`)
    if (s.depth > 1) problems.push(`${s.id}: nested more than one level`)
    if (s.checked && s.tag) problems.push(`${s.id}: checked but tagged #${s.tag}`)
  }
  const color = new Map()
  const cycles = []
  const visit = (id, path) => {
    color.set(id, 'grey')
    for (const a of ids.get(id).after) {
      if (!ids.has(a)) continue
      if (color.get(a) === 'grey') cycles.push([...path.slice(path.indexOf(a)), a].join(' -> '))
      else if (!color.has(a)) visit(a, [...path, a])
    }
    color.set(id, 'black')
  }
  for (const id of ids.keys()) if (!color.has(id)) visit(id, [id])
  for (const c of cycles) problems.push(`cycle: ${c}`)
  return problems
}

/**
 * Steps not started yet whose `after:`, and their parent's `after:`, are all done. A sub-step of a
 * blocked parent is held too.
 */
export function nextSteps(steps) {
  const byId = new Map(steps.map((s) => [s.id, s]))
  const ready = (s) => s.after.every((a) => byId.get(a)?.state === 'done')
  return steps.filter((s) => {
    const p = s.parent && byId.get(s.parent)
    return s.state === 'todo' && ready(s) && (!p || (p.state !== 'blocked' && ready(p)))
  })
}

export function summary(steps) {
  const n = (st) => steps.filter((s) => s.state === st).length
  const next = nextSteps(steps).map((s) => s.id)
  const parts = [
    `${n('done')}/${steps.length} done`,
    `${n('doing')} doing`,
    `${n('blocked')} blocked`,
  ]
  if (next.length) parts.push(`next: ${next.join(', ')}`)
  return parts.join(' · ')
}

const ESCAPES = { _: '__', '.': '_d', '-': '_h' }
/** A Mermaid node id. Injective: every character outside [A-Za-z0-9] gets its own `_` escape. */
export const nodeId = (id) =>
  `s_${id.replace(/[^A-Za-z0-9]/g, (c) => ESCAPES[c] ?? `_u${c.codePointAt(0).toString(16)}_`)}`

function label(s) {
  const text = s.text.length > LABEL_MAX ? `${s.text.slice(0, LABEL_MAX - 1)}…` : s.text
  const raw = text ? `${s.id} · ${text}` : s.id
  return raw.replace(/"/g, '#quot;').replace(/</g, '#lt;').replace(/>/g, '#gt;')
}

/** The generated graph section, marker lines included. */
export function graphLines(steps) {
  const known = new Set(steps.map((s) => s.id))
  const out = [GRAPH_BEGIN, '', `**${summary(steps)}**`, '', '```mermaid', 'flowchart TD']
  for (const st of STATES) out.push(`  classDef ${st} ${COLORS[st]}`)
  if (!steps.length) out.push('  empty["no steps yet"]:::todo')
  const drawn = new Set()
  for (const s of steps) {
    if (drawn.has(s.id)) continue
    drawn.add(s.id)
    out.push(`  ${nodeId(s.id)}["${label(s)}"]:::${s.state}`)
  }
  for (const s of steps) {
    for (const a of s.after) if (known.has(a)) out.push(`  ${nodeId(a)} --> ${nodeId(s.id)}`)
    if (s.parent) out.push(`  ${nodeId(s.id)} -.-> ${nodeId(s.parent)}`)
  }
  out.push('```', '', GRAPH_END)
  return out
}

/** Regenerate one block's graph section in place. Returns the new lines. */
export function renderBlock(lines, block) {
  const steps = parseSteps(lines, block)
  const fresh = graphLines(steps)
  const g = graphRange(lines, block)
  const out = [...lines]
  if (g) out.splice(g.begin, g.end - g.begin + 1, ...fresh)
  else {
    const gap = out[block.end - 1]?.trim() === '' ? [] : ['']
    out.splice(block.end, 0, ...gap, ...fresh)
  }
  return out
}

function stepLine(s) {
  const after = s.after.length ? ` (after: ${s.after.join(', ')})` : ''
  const tag = s.tag ? ` #${s.tag}` : ''
  const text = s.text ? ` ${s.text}` : ''
  return `${s.indent}${s.bullet} [${s.checked ? 'x' : ' '}] ${s.id}${text}${after}${tag}`
}

/** Set one step's state. Returns the new lines. */
export function setState(lines, block, id, state) {
  if (!STATES.includes(state)) throw new PlanError(`state must be one of ${STATES.join(', ')}`, 2)
  const s = parseSteps(lines, block).find((x) => x.id === id)
  if (!s) throw new PlanError(`no step ${id} in block ${block.id}`)
  const out = [...lines]
  out[s.line] = stepLine({
    ...s,
    checked: state === 'done',
    tag: state === 'doing' || state === 'blocked' ? state : null,
  })
  return out
}

/** Add a step after the last step (or the last sub-step of `under`). Returns the new lines. */
export function addStep(lines, block, id, text, { after = [], under = null } = {}) {
  if (!STEP_ID.test(id))
    throw new PlanError(
      `step id ${id} must be letters, digits, . - or _ with a digit (t1, db-2)`,
      2,
    )
  for (const a of after)
    if (!STEP_ID.test(a)) throw new PlanError(`after id ${a} is not a step id`, 2)
  if (/[\r\n]/.test(text)) throw new PlanError('step text must be one line', 2)
  const steps = parseSteps(lines, block)
  if (steps.some((s) => s.id === id)) throw new PlanError(`step ${id} already exists`)
  let at
  let indent = ''
  if (under) {
    const p = steps.find((s) => s.id === under)
    if (!p) throw new PlanError(`no step ${under} to nest under`)
    if (p.parent) throw new PlanError(`${under} is a sub-step; nesting is one level deep`)
    const kids = steps.filter((s) => s.parent === under)
    indent = kids.length ? kids[0].indent : '  '
    at = (kids.length ? kids[kids.length - 1].line : p.line) + 1
  } else if (steps.length) at = steps[steps.length - 1].line + 1
  else at = graphRange(lines, block)?.begin ?? block.end
  const bullet = steps.length ? steps[0].bullet : '-'
  const out = [...lines]
  // The first step also gets a blank line between the list and the graph section.
  const line = stepLine({ id, text, after, tag: null, checked: false, indent, bullet })
  out.splice(at, 0, line, ...(steps.length ? [] : ['']))
  return out
}

/** The lines of a new, empty block. */
export function emptyBlock(id) {
  if (!BLOCK_ID.test(id)) throw new PlanError(`block id ${id} must be letters, digits, _ . or -`, 2)
  return [
    `<!-- plan-track:begin id=${id} -->`,
    '',
    ...graphLines([]),
    `<!-- plan-track:end id=${id} -->`,
  ]
}

/** Append an empty block to `text` (a file's content, possibly empty). */
export function initText(text, id) {
  const lines = text === '' ? [] : toLines(text)
  if (findBlocks(lines).some((b) => b.id === id)) return null
  while (lines.length && lines[lines.length - 1] === '') lines.pop()
  const out = lines.length ? [...lines, '', ...emptyBlock(id)] : emptyBlock(id)
  return out.join('\n') + '\n'
}

const toLines = (text) => text.replace(/\r\n/g, '\n').split('\n')
const fromLines = (lines, crlf) =>
  crlf ? lines.join('\n').replace(/\n/g, '\r\n') : lines.join('\n')

const COMMANDS = ['init', 'render', 'set', 'add', 'check', 'status', 'list']
const USAGE = `usage: node scripts/plan.mjs <command> <file> [args] [--id <id>]

  init   <file> --id <id>                         append an empty plan block (creates the file)
  render <file>                                   regenerate the graph and summary from the list
  set    <file> <step> <todo|doing|done|blocked>  change one step's state, then render
  add    <file> <step> "<text>" [--after a,b] [--under <step>]
                                                  add a step, then render
  check  <file>                                   report bad or duplicate ids, unknown after: ids, cycles
  status <file>                                   print the steps and states as JSON
  list   <file>...                                print each file's blocks: file, id, summary

--id picks the block when the file holds more than one.
Put -- before the step id when the step text starts with a dash.
Exit codes: 0 ok, 1 problems found or failure, 2 usage.`

function readArgs(argv) {
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      strict: true,
      allowPositionals: true,
      options: {
        id: { type: 'string' },
        after: { type: 'string' },
        under: { type: 'string' },
        help: { type: 'boolean', short: 'h' },
      },
    })
    return { pos: positionals, opt: values }
  } catch (e) {
    if (String(e.code).startsWith('ERR_PARSE_ARGS'))
      throw new PlanError(`${e.message}\n\n${USAGE}`, 2)
    throw e
  }
}

export function main(
  argv,
  io = { out: (s) => process.stdout.write(s + '\n'), err: (s) => process.stderr.write(s + '\n') },
) {
  const { pos, opt } = readArgs(argv)
  const [cmd, file, ...rest] = pos
  if (opt.help || !cmd) {
    io.out(USAGE)
    return opt.help ? 0 : 2
  }
  if (!COMMANDS.includes(cmd)) throw new PlanError(`unknown command ${cmd}\n\n${USAGE}`, 2)
  if (!file) throw new PlanError(`${cmd} needs a file\n\n${USAGE}`, 2)

  if (cmd === 'init') {
    if (!opt.id) throw new PlanError('init needs --id <id>', 2)
    const text = existsSync(file) ? readFileSync(file, 'utf8') : ''
    const next = initText(text, opt.id)
    if (next === null) {
      io.out(`block ${opt.id} already in ${file}`)
      return 0
    }
    writeFileSync(file, text.includes('\r\n') ? next.replace(/\n/g, '\r\n') : next)
    io.out(`added block ${opt.id} to ${file}`)
    return 0
  }

  if (cmd === 'list') {
    for (const f of [file, ...rest]) {
      if (!existsSync(f)) throw new PlanError(`no file ${f}`)
      const ls = toLines(readFileSync(f, 'utf8'))
      for (const b of findBlocks(ls)) io.out(`${f}\t${b.id}\t${summary(parseSteps(ls, b))}`)
    }
    return 0
  }

  if (!existsSync(file)) throw new PlanError(`no file ${file}`)
  const text = readFileSync(file, 'utf8')
  const crlf = text.includes('\r\n')
  const lines = toLines(text)
  const block = pickBlock(lines, opt.id)
  const write = (next) => {
    const updated = renderBlock(next, pickBlock(next, block.id))
    const out = fromLines(updated, crlf)
    if (out !== text) writeFileSync(file, out)
    const steps = parseSteps(updated, pickBlock(updated, block.id))
    for (const p of checkSteps(steps)) io.err(`warning: ${p}`)
    io.out(summary(steps))
    return 0
  }

  switch (cmd) {
    case 'render':
      return write(lines)
    case 'set': {
      const [step, state] = rest
      if (!step || !state) throw new PlanError('set needs <step> <state>', 2)
      return write(setState(lines, block, step, state))
    }
    case 'add': {
      const [step, stepText] = rest
      if (!step || stepText === undefined) throw new PlanError('add needs <step> "<text>"', 2)
      const opts = { after: splitIds(opt.after), under: opt.under ?? null }
      return write(addStep(lines, block, step, stepText, opts))
    }
    case 'check': {
      const problems = checkSteps(parseSteps(lines, block))
      for (const p of problems) io.out(p)
      if (!problems.length) io.out(`ok: ${block.id}`)
      return problems.length ? 1 : 0
    }
    case 'status': {
      const steps = parseSteps(lines, block)
      const next = new Set(nextSteps(steps).map((s) => s.id))
      const out = steps.map((s) => ({
        id: s.id,
        text: s.text,
        state: s.state,
        after: s.after,
        parent: s.parent,
        next: next.has(s.id),
      }))
      io.out(JSON.stringify({ id: block.id, summary: summary(steps), steps: out }, null, 2))
      return 0
    }
  }
}

const invoked =
  process.argv[1] && existsSync(process.argv[1]) ? realpathSync(process.argv[1]) : null
if (invoked && realpathSync(fileURLToPath(import.meta.url)) === invoked) {
  try {
    process.exitCode = main(process.argv.slice(2))
  } catch (e) {
    if (!(e instanceof PlanError)) throw e
    process.stderr.write(`scripts/plan.mjs: ${e.message}\n`)
    process.exitCode = e.code
  }
}
