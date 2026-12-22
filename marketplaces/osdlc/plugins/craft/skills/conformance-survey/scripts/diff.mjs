// Compares two differential-probe outputs line by line.
//
//   node scripts/diff.mjs <a.jsonl> <b.jsonl> [inputs.jsonl]
//
// Each file holds one JSON object per line, `{ "id": n, ...fields }`, in the same order. Prints,
// per field, how many lines differ and the first four, with the input when it is given. Exits 0
// when nothing differs, 1 when something does or the files do not line up, 2 on bad usage.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

// `-0` and integers past 2^53 keep their source text: JSON.parse would turn them into `0` and the
// nearest double, and a real divergence would compare equal.
const exact = (_, v, context) =>
  typeof v === 'number' && (Object.is(v, -0) || (Number.isInteger(v) && !Number.isSafeInteger(v)))
    ? { number: context.source }
    : v

export const parseLines = (text) =>
  text
    .split('\n')
    .filter((l) => l.trim() !== '')
    .map((l) => JSON.parse(l, exact))

const byKey = ([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)

// Neither side's key order is reliable: serde_json sorts a Value's keys (unless built with
// preserve_order) but writes a derived struct in field order, and JSON.stringify keeps
// insertion order.
export const canon = (v) =>
  JSON.stringify(v, (_, x) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x).sort(byKey))
      : x,
  )

/** The problem that stops the comparison, or the differing line indexes per field. */
export function compare(a, b, inputs) {
  if (a.length !== b.length)
    return { problem: `line counts differ: ${a.length} and ${b.length}; did one runner crash?` }
  if (inputs && inputs.length !== a.length)
    return {
      problem: `${a.length} output lines for ${inputs.length} inputs; did both runners stop early?`,
    }
  const byField = new Map()
  for (let i = 0; i < a.length; i++) {
    const want = inputs ? inputs[i].id : a[i].id
    if (canon(a[i].id) !== canon(want) || canon(b[i].id) !== canon(want))
      return {
        problem: `line ${i + 1}: ids differ (${canon(a[i].id)}, ${canon(b[i].id)}, input ${canon(want)})`,
      }
    for (const field of new Set([...Object.keys(a[i]), ...Object.keys(b[i])])) {
      if (canon(a[i][field]) === canon(b[i][field])) continue
      if (!byField.has(field)) byField.set(field, [])
      byField.get(field).push(i)
    }
  }
  return { byField }
}

function main([aPath, bPath, inPath]) {
  if (!aPath || !bPath) {
    console.error('usage: node scripts/diff.mjs <a.jsonl> <b.jsonl> [inputs.jsonl]')
    return 2
  }
  const read = (p) => parseLines(readFileSync(p, 'utf8'))
  const [a, b] = [read(aPath), read(bPath)]
  const inputs = inPath ? read(inPath) : undefined
  const { problem, byField } = compare(a, b, inputs)
  if (problem) {
    console.error(problem)
    return 1
  }
  if (byField.size === 0) {
    console.log(`no differences in ${a.length} lines`)
    return 0
  }
  for (const [field, lines] of byField) {
    console.log(`${field}: ${lines.length} of ${a.length} lines differ`)
    for (const i of lines.slice(0, 4)) {
      if (inputs) console.log(`  input ${canon(inputs[i])}`)
      console.log(`    ${aPath}: ${canon(a[i][field])}`)
      console.log(`    ${bPath}: ${canon(b[i][field])}`)
    }
  }
  return 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.exit(main(process.argv.slice(2)))
