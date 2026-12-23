// Take the comments out of source text, so that two versions of a file can be compared by their code.
//
// It is a lexer for strings and comments, not a parser. Where a construct is ambiguous it leans
// towards keeping text as code, so that a doubtful edit is reported instead of passed. It keeps on
// purpose: tooling directives, shebangs, and docstrings, which are strings the program can read.
// Known gaps, where a changed comment marker inside a literal can pass: `/` regexes outside JavaScript,
// a template literal nested in another, `$(…)` inside a shell string, C# `@"…"` over several lines,
// Lua `[[…]]` strings, and text after Ruby's `__END__`. A project's own checks still run after the gate.

const C = { line: ['//'], block: [['/*', '*/']], strings: ['"', "'"] }
const JS = { ...C, strings: ['"', "'", '`'], multiline: ['`'], regex: true }
const RUST = {
  ...C,
  nested: true,
  strings: ['"'],
  multiline: ['"'],
  charLiteral: true,
  docTests: true,
}
const HASH = { line: ['#'], block: [], strings: ['"""', "'''", '"', "'"], indent: true }
const SHELL = {
  line: ['#'],
  block: [],
  strings: ['"', "'"],
  multiline: ['"', "'"],
  heredoc: /^<<-?\s*(["']?)([A-Za-z_]\w*)\1/,
}
const TRIPLE = { ...C, nested: true, strings: ['"""', '"', "'"] }
const CSS = { line: [], block: [['/*', '*/']], strings: ['"', "'"] }

const LANGUAGES = {
  '.js .mjs .cjs .ts .mts .cts': JS,
  '.jsx .tsx': { ...JS, jsx: true },
  '.c .h .cc .cpp .hpp .cs .dart .proto .zig': C,
  '.java': { ...TRIPLE, nested: false },
  '.kt .kts .swift .scala': TRIPLE,
  '.go': { ...C, strings: ['"', "'", '`'], multiline: ['`'], raw: ['`'], cgo: true },
  '.rs': RUST,
  '.php': {
    ...C,
    line: ['//', '#'],
    multiline: ['"', "'"],
    heredoc: /^<<<\s*(["']?)([A-Za-z_]\w*)\1/,
  },
  '.css': CSS,
  '.scss': { ...CSS, line: ['//'] },
  '.py .ex .exs': HASH,
  '.r': { ...HASH, strings: ['"', "'"], multiline: ['"', "'"] },
  '.rb': {
    ...SHELL,
    heredoc: /^<<[-~]?(["'`]?)([A-Z_]\w*)\1/,
    block: [['=begin', '=end']],
    blockAtLineStart: true,
  },
  '.sh .bash': { ...SHELL, raw: ["'"] },
  '.sql': {
    line: ['--'],
    block: [['/*', '*/']],
    strings: ["'", '"'],
    multiline: ["'"],
    raw: ["'"],
  },
  '.lua': { line: ['--'], block: [['--[[', ']]']], strings: ['"', "'"] },
  '.hs': { line: ['--'], block: [['{-', '-}']], nested: true, strings: ['"'], indent: true },
}
const BY_EXT = new Map(
  Object.entries(LANGUAGES).flatMap(([exts, lang]) => exts.split(' ').map((e) => [e, lang])),
)
const MARKUP = new Set(['.vue', '.svelte'])

/** A comment that a tool reads, tied to its place in the file. */
export const DIRECTIVE = new RegExp(
  [
    '@ts-(check|expect-error|ignore|nocheck)|eslint-|stylelint-|biome-ignore|oxlint-|prettier-ignore',
    '(c8|v8|istanbul) ignore|@vite-ignore|webpack[A-Z]|@jsx|[@#]__[A-Z_]+__|sourceMappingURL',
    '@(jest|vitest)-environment|^/// ?<reference',
    'noqa|^# *type:|^# *fmt:|pylint:|pyright:|mypy:|frozen_string_literal|rubocop:|shellcheck',
    '^//(go:|export |line )|^// ?\\+build|^// *(unordered )?output:|nolint',
    '^// *ignore(_for_file)?:|swift-tools-version|^\\{-#|clang-format|fall ?through|\\bpragma\\b',
    'SPDX-|^\\W*(Copyright|\\(c\\)) ',
  ].join('|'),
  'im',
)

export const canStrip = (ext) => BY_EXT.has(ext) || MARKUP.has(ext)

/** Code lines of `text` as `{ line, code }`, comments and blank lines left out. */
export function codeLines(text, ext) {
  const indent = MARKUP.has(ext) || BY_EXT.get(ext).indent
  const kept = MARKUP.has(ext) ? stripMarkup(text) : strip(text, BY_EXT.get(ext))
  return kept
    .split('\n')
    .map((raw, i) => ({ line: i + 1, code: indent ? raw.trimEnd() : raw.trim() }))
    .filter(({ code }) => code.trim() !== '')
}

/** Scripts and styles by their own rules, and `<!-- -->` everywhere else. */
function stripMarkup(text) {
  const parts = /(<!--[\s\S]*?-->)|(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\3>)/g
  return text.replace(parts, (_all, comment, open, tag, body, close) => {
    if (comment) return DIRECTIVE.test(comment) ? comment : blank(comment)
    return open + strip(body, tag === 'script' ? JS : BY_EXT.get('.scss')) + close
  })
}

/** Keep the line count, so that a line number still means the source line. */
const blank = (s) => s.replace(/[^\n]+/g, '')

function strip(text, lang) {
  const out = []
  let inDocTest = false
  let i = text.startsWith('#!') ? endOfLine(text, 0) : 0
  out.push(text.slice(0, i))
  while (i < text.length) {
    const comment = blockEnd(text, i, lang) ?? lineCommentEnd(text, i, lang)
    if (comment === null) {
      const literal =
        heredocEnd(text, i, lang) ??
        stringEnd(text, i, lang) ??
        (lang.regex ? regexEnd(text, i, out, lang) : null)
      out.push(literal === null ? text[i] : protect(text.slice(i, literal)))
      if (/\S/.test(text[i])) inDocTest = false
      i = literal ?? i + 1
      continue
    }
    const piece = text.slice(i, comment)
    const fence = lang.docTests && /^\/\/[/!]\s*```/.test(piece)
    const keep =
      DIRECTIVE.test(piece) ||
      fence ||
      inDocTest ||
      (lang.cgo && /^\s*import "C"/.test(text.slice(comment, comment + 200)))
    if (fence) inDocTest = !inDocTest
    if (keep) out.push(piece)
    else if (
      lang.jsx &&
      /(^|\n)[ \t]*\{$/.test(recent(out)) &&
      /^\}[ \t]*(\n|$)/.test(text.slice(comment, comment + 200))
    ) {
      // A `{/* note */}` alone on its lines is a JSX comment, braces included.
      out.pop()
      out.push(blank(piece))
      i = comment + 1
      continue
    } else out.push(blank(piece) || ' ')
    i = comment
  }
  // Runs of spaces are where a comment was, or formatting. Neither is code, save for indentation.
  return out.join('').replace(/(\S)[ \t]+/g, '$1 ')
}

/** Mark the spaces and line starts of a literal, so that they are compared and not tidied away. */
const protect = (s) =>
  s.replaceAll(' ', '\u0001').replaceAll('\t', '\u0002').replaceAll('\n', '\n\u0003')

/** The text of a code line as it stands in the source. */
export const readable = (code) =>
  code.replaceAll('\u0001', ' ').replaceAll('\u0002', '\t').replaceAll('\u0003', '').trim()

/** The end of the output so far. Joining all of it for each look back would be quadratic. */
const recent = (out) => out.slice(-200).join('')

const endOfLine = (text, i) => {
  const at = text.indexOf('\n', i)
  return at < 0 ? text.length : at
}

const atLineStart = (text, i) => i === 0 || text[i - 1] === '\n'

function heredocEnd(text, i, lang) {
  if (!lang.heredoc || !text.startsWith('<<', i) || text[i - 1] === '<') return null
  const m = lang.heredoc.exec(text.slice(i, i + 200))
  if (!m) return null
  const close = new RegExp(`\\n[ \\t]*${m[2]}\\b`, 'g')
  close.lastIndex = i + m[0].length
  // Without a closing word it was a shift or an append, not a heredoc.
  return close.test(text) ? close.lastIndex : null
}

function blockEnd(text, i, lang) {
  const pair = lang.block.find(([open]) => text.startsWith(open, i))
  if (!pair || (lang.blockAtLineStart && !atLineStart(text, i))) return null
  const [open, close] = pair
  let depth = 1
  let at = i + open.length
  while (at < text.length && depth > 0) {
    if (text.startsWith(close, at)) {
      depth--
      at += close.length
    } else if (lang.nested && text.startsWith(open, at)) {
      depth++
      at += open.length
    } else at++
  }
  return at
}

function lineCommentEnd(text, i, lang) {
  const mark = lang.line.find((m) => text.startsWith(m, i))
  if (!mark) return null
  // `https://…` in JSX text or an unquoted CSS url.
  if (mark === '//' && text[i - 1] === ':') return null
  // `#[attribute]` in PHP, and `$#`, `${x#y}` or `a#b` in a shell, are code.
  if (mark === '#' && text[i + 1] === '[') return null
  if (mark === '#' && lang.heredoc && i > 0 && !/[\s;(]/.test(text[i - 1])) return null
  return endOfLine(text, i)
}

function stringEnd(text, i, lang) {
  if (lang.charLiteral && /['r]/.test(text[i])) {
    const char = /^'(\\[^\n]{1,10}?|[^\\'\n])'/.exec(text.slice(i, i + 14))
    if (char) return i + char[0].length
    const raw = /^r(#*)"/.exec(text.slice(i, i + 20))
    if (raw && !/\w/.test(text[i - 1] ?? '')) {
      const at = text.indexOf(`"${raw[1]}`, i + raw[0].length)
      return at < 0 ? text.length : at + 1 + raw[1].length
    }
  }
  const quote = lang.strings.find((q) => text.startsWith(q, i))
  // The `'` of C++'s 1'000 is a separator.
  if (!quote || (quote === "'" && /\d'\d/.test(text.slice(i - 1, i + 2)))) return null
  const multiline = quote.length === 3 || lang.multiline?.includes(quote)
  const escapes = !lang.raw?.includes(quote)
  for (let at = i + quote.length; at < text.length; at++) {
    if (escapes && text[at] === '\\') at++
    else if (text.startsWith(quote, at)) return at + quote.length
    else if (text[at] === '\n' && !multiline) return at
  }
  return text.length
}

/** A JavaScript regex literal: a `/` where a value may start, closed on the same line. */
function regexEnd(text, i, out, lang) {
  if (text[i] !== '/' || (lang.jsx && text[i + 1] === '>')) return null
  const prev = recent(out).trimEnd()
  const valueMayStart =
    prev === '' ||
    /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) ||
    /\b(return|typeof|case|in|of)$/.test(prev)
  // `</b>` closes a tag, and `i++ / 2` divides.
  if (!valueMayStart || (lang.jsx && prev.endsWith('<')) || /(\+\+|--)$/.test(prev)) return null
  const m = /^\/(?:\\[^\n]|\[(?:\\[^\n]|[^\]\\\n])*\]|[^/\\[\n])+\/[a-z]*/.exec(
    text.slice(i, i + 2000),
  )
  return m ? i + m[0].length : null
}
