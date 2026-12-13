#!/usr/bin/env node
// Convert a markdown PR body (the pr-body format) to Jira wiki markup. Plain node, no dependencies.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const USAGE = `Usage: node scripts/to-jira.mjs [<in.md>] [-o <out.txt>] [--strip-comments]

Reads markdown from <in.md>, or stdin when no file is given, and writes Jira wiki markup to
<out.txt>, or stdout. --strip-comments drops HTML comments, such as machine footers.`

const FENCE = /^(\s*)(`{3,}|~{3,})\s*([^`\s]*)[^`]*$/
const HEADING = /^ {0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/
const RULE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/
const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/
const QUOTE = /^ {0,3}>\s?(.*)$/
const TABLE_SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/
const NOFORMAT_LANGS = new Set(['text', 'txt', 'plain', 'plaintext'])

// Private-use characters mark protected spans and generated emphasis while plain text is escaped.
const P_OPEN = '\uE000'
const P_CLOSE = '\uE001'
const BOLD = '\uE002'
const ITALIC = '\uE003'
const STRIKE = '\uE004'
const BREAK = '\uE005'

/** Convert markdown text to Jira wiki markup. */
export function toJira(md, { stripComments = false } = {}) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n')
  return convertBlocks(lines, { stripComments }).join('\n')
}

function convertBlocks(lines, opts) {
  const out = []
  let list = [] // stack of { indent, mark } for the open list
  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    const fence = FENCE.exec(line)
    if (fence) {
      const [, indent, marker, lang] = fence
      const body = []
      i++
      while (i < lines.length && !isFenceClose(lines[i], marker)) {
        body.push(lines[i].startsWith(indent) ? lines[i].slice(indent.length) : lines[i])
        i++
      }
      i++ // the closing fence
      const tag =
        lang && !NOFORMAT_LANGS.has(lang.toLowerCase()) ? `code:${lang.toLowerCase()}` : 'noformat'
      const close = tag === 'noformat' ? '{noformat}' : '{code}'
      out.push(`{${tag}}`, ...body, close)
      list = []
      continue
    }

    if (/^\s*<!--/.test(line)) {
      // A comment block ends at its first `-->`; text after it is a line of its own.
      const block = [line]
      while (!block[block.length - 1].includes('-->') && i + 1 < lines.length)
        block.push(lines[++i])
      const last = block[block.length - 1]
      const end = last.indexOf('-->')
      const tail = end >= 0 ? last.slice(end + 3) : ''
      if (!opts.stripComments)
        out.push(...block.slice(0, -1), end >= 0 ? last.slice(0, end + 3) : last)
      if (tail.trim() !== '') lines[i] = tail
      else i++
      continue
    }

    if (line.trim() === '') {
      out.push('')
      i++
      continue
    }

    const heading = HEADING.exec(line)
    if (heading) {
      out.push(`h${heading[1].length}. ${inline(heading[2], opts)}`)
      list = []
      i++
      continue
    }

    if (RULE.test(line)) {
      out.push('----')
      list = []
      i++
      continue
    }

    if (QUOTE.test(line)) {
      const inner = []
      while (i < lines.length && QUOTE.test(lines[i])) inner.push(QUOTE.exec(lines[i++])[1])
      out.push('{quote}', ...convertBlocks(inner, opts), '{quote}')
      list = []
      continue
    }

    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      TABLE_SEP.test(lines[i + 1]) &&
      lines[i + 1].includes('-')
    ) {
      out.push(
        `||${splitRow(line)
          .map((c) => cell(c, opts))
          .join('||')}||`,
      )
      i += 2
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        out.push(
          `|${splitRow(lines[i])
            .map((c) => cell(c, opts))
            .join('|')}|`,
        )
        i++
      }
      list = []
      continue
    }

    const item = ITEM.exec(line)
    if (item) {
      const [, indentText, marker, rest] = item
      const indent = indentText.replace(/\t/g, '    ').length
      const mark = /\d/.test(marker) ? '#' : '*'
      while (list.length && indent < list[list.length - 1].indent) list.pop()
      if (!list.length || indent > list[list.length - 1].indent) list.push({ indent, mark })
      else list[list.length - 1].mark = mark
      const parts = [rest]
      i++
      while (i < lines.length && isContinuation(lines[i], indent))
        parts.push(lines[i++].trimStart())
      let text = joinLines(parts)
      let box = ''
      const check = /^\[([ xX])\]\s+/.exec(text)
      if (check) {
        box = check[1] === ' ' ? '☐ ' : '☑ '
        text = text.slice(check[0].length)
      }
      out.push(`${list.map((l) => l.mark).join('')} ${box}${inline(text, opts)}`)
      continue
    }

    // A paragraph: soft-wrapped lines join into one, since Jira renders each newline as a break.
    const parts = [line.trimStart()]
    i++
    while (i < lines.length && isContinuation(lines[i], -1)) parts.push(lines[i++].trimStart())
    list = []
    out.push(escapeLeading(inline(joinLines(parts), opts)))
  }
  return out
}

function isFenceClose(line, marker) {
  const m = /^\s*(`{3,}|~{3,})\s*$/.exec(line)
  return m !== null && m[1][0] === marker[0] && m[1].length >= marker.length
}

// A line that continues the paragraph or list item above it.
function isContinuation(line, itemIndent) {
  if (line.trim() === '') return false
  if (FENCE.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line)) return false
  if (/^\s*<!--/.test(line) || /^\s*\|/.test(line)) return false
  if (ITEM.test(line)) return false
  return itemIndent < 0 || /^\s/.test(line)
}

// Joins wrapped lines; a markdown hard break (trailing backslash or two spaces) becomes `\\`.
function joinLines(parts) {
  return parts
    .map((p, n) =>
      n < parts.length - 1 && /(\\| {2,})$/.test(p)
        ? `${p.replace(/(\\| +)$/, '')} ${BREAK}`
        : p.trimEnd(),
    )
    .join(' ')
    .trim()
}

function escapeLeading(text) {
  return text.replace(/^#/, '\\#').replace(/^(bq|h[1-6])\.(?=\s|$)/, '$1\\.')
}

function splitRow(row) {
  let s = row.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1)
  const cells = []
  let cur = ''
  let tick = 0
  for (let k = 0; k < s.length; k++) {
    const ch = s[k]
    if (ch === '\\' && s[k + 1] === '|') {
      cur += '\\|'
      k++
    } else if (ch === '`') {
      let n = 1
      while (s[k + n] === '`') n++
      cur += '`'.repeat(n)
      k += n - 1
      if (tick === n) tick = 0
      else if (!tick && findRun(s, k + 1, n) >= 0) tick = n
    } else if (ch === '|' && !tick) {
      cells.push(cur)
      cur = ''
    } else cur += ch
  }
  cells.push(cur)
  return cells
}

function cell(text, opts) {
  return inline(text.trim(), { ...opts, table: true }) || ' '
}

const URL = /^(?:https?|ftp):\/\/[^\s<>]*[^\s<>.,;:!?'")\]]/

/** Convert one line of inline markdown. Code spans, URLs and comments are left exactly as written. */
function inline(text, opts = {}) {
  const kept = []
  const keep = (s) => `${P_OPEN}${kept.push(s) - 1}${P_CLOSE}`
  let src = ''
  let k = 0
  while (k < text.length) {
    const rest = text.slice(k)
    let m
    if (rest[0] === '`') {
      const run = /^`+/.exec(rest)[0]
      const end = findRun(text, k + run.length, run.length)
      if (end >= 0) {
        let code = text.slice(k + run.length, end)
        if (/^ .*[^ ].* $/.test(code)) code = code.slice(1, -1)
        if (opts.table) code = code.replace(/\\?\|/g, '\\|')
        src += keep(`{{${code}}}`)
        k = end + run.length
        continue
      }
      src += run
      k += run.length
      continue
    }
    if ((m = /^<!--[\s\S]*?-->/.exec(rest))) {
      if (!opts.stripComments) src += keep(m[0])
      k += m[0].length
      continue
    }
    if ((m = /^<\/?sub>/i.exec(rest))) {
      k += m[0].length
      continue
    }
    if ((m = /^<((?:https?|ftp):\/\/[^\s>]+)>/.exec(rest))) {
      src += keep(m[1])
      k += m[0].length
      continue
    }
    if ((m = /^!?\[((?:\\.|[^\]\\])*)\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/.exec(rest))) {
      const [all, label, href] = m
      if (all[0] === '!') src += keep(`!${href}!`)
      else if (label === href) src += keep(`[${href}]`)
      else src += keep(`[${inline(label, opts).replace(/(?<!\\)\]/g, '\\]') || href}|${href}]`)
      k += all.length
      continue
    }
    if (
      /^(?:https?|ftp):\/\//.test(rest) &&
      (k === 0 || /[\s(]/.test(text[k - 1])) &&
      (m = URL.exec(rest))
    ) {
      src += keep(m[0])
      k += m[0].length
      continue
    }
    if ((m = /^\\([!-/:-@[-`{-~])/.exec(rest))) {
      src += keep(escapeChar(m[1]))
      k += 2
      continue
    }
    src += rest[0]
    k++
  }

  src = src
    .replace(/\*\*\*(?=\S)(.+?)(?<=\S)\*\*\*/g, `${ITALIC}${BOLD}$1${BOLD}${ITALIC}`)
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, `${BOLD}$1${BOLD}`)
    .replace(/(?<![\p{L}\p{N}_])__(?=\S)(.+?)(?<=\S)__(?![\p{L}\p{N}_])/gu, `${BOLD}$1${BOLD}`)
    .replace(/(?<!\*)\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?!\*)/g, `${ITALIC}$1${ITALIC}`)
    .replace(/(?<![\p{L}\p{N}_])_(?=\S)(.+?)(?<=\S)_(?![\p{L}\p{N}_])/gu, `${ITALIC}$1${ITALIC}`)
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, `${STRIKE}$1${STRIKE}`)

  src = escapeText(src)
    .replaceAll(BOLD, '*')
    .replaceAll(ITALIC, '_')
    .replaceAll(STRIKE, '-')
    .replaceAll(BREAK, '\\\\')
  return src.replace(new RegExp(`${P_OPEN}(\\d+)${P_CLOSE}`, 'g'), (_, n) => kept[Number(n)])
}

// The index of the next backtick run of exactly `n` from `from`, or -1.
function findRun(text, from, n) {
  const re = /`+/g
  re.lastIndex = from
  let m
  while ((m = re.exec(text))) if (m[0].length === n) return m.index
  return -1
}

// Escapes plain text so Jira reads it as written.
function escapeText(s) {
  return s
    .replace(/[{}[\]|~^+*]/g, '\\$&')
    .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '\\_')
    .replace(/\?\?/g, '\\?\\?')
    .replace(/(^|\s)(-+)(?=\S)/g, (_, pre, dashes) => pre + '\\-'.repeat(dashes.length))
}

function escapeChar(ch) {
  if (ch === '?') return '?'
  return /[{}[\]|~^+*_\-!#]/.test(ch) ? `\\${ch}` : ch
}

function main(argv) {
  let args
  try {
    args = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        out: { type: 'string', short: 'o' },
        'strip-comments': { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    })
  } catch (err) {
    process.stderr.write(`${err.message}\n${USAGE}\n`)
    return 2
  }
  if (args.values.help) {
    process.stdout.write(`${USAGE}\n`)
    return 0
  }
  if (args.positionals.length > 1) {
    process.stderr.write(`at most one input file\n${USAGE}\n`)
    return 2
  }
  const [input] = args.positionals
  let md
  try {
    md = readFileSync(input ?? 0, 'utf8')
  } catch (err) {
    process.stderr.write(`cannot read ${input ?? 'stdin'}: ${err.message}\n`)
    return 1
  }
  const jira = toJira(md, { stripComments: args.values['strip-comments'] })
  if (args.values.out) {
    try {
      writeFileSync(args.values.out, jira)
    } catch (err) {
      process.stderr.write(`cannot write ${args.values.out}: ${err.message}\n`)
      return 1
    }
  } else process.stdout.write(jira)
  return 0
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2))
}
