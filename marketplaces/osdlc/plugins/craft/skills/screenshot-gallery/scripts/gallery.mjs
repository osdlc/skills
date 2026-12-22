#!/usr/bin/env node
// Render a screenshot set's gallery.json into the index.html beside it.
//
//   node gallery.mjs <dir | dir/gallery.json>           write index.html
//   node gallery.mjs <dir | dir/gallery.json> --check   exit 1 if index.html is stale
//
// The page is static HTML with the data baked in, so it opens from disk with no server. Exit 1
// means gallery.json is invalid, a listed image is missing, or the page is stale. Images that no
// shot lists are warnings. The fields are in ../references/gallery-json.md.
//
// Node 22 or later, no dependencies.

import {
  existsSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const KIND_LABEL = {
  single: '',
  themes: 'Light / dark',
  'before-after': 'Before / after',
  'mock-built': 'Mock / built',
  variants: 'Variants',
}

const NOTE_LABEL = {
  note: 'Note:',
  decision: 'Asked:',
  outcome: 'Outcome:',
}

const IMAGE_EXT = /\.(png|jpe?g|gif|webp|avif|svg)$/i

/** True when `s` holds whitespace, a C0 or C1 control character, or DEL. */
export function hasSpaceOrControl(s) {
  for (const ch of s) {
    const c = ch.codePointAt(0) ?? 0
    if (c <= 0x20 || (c >= 0x7f && c <= 0x9f) || /\s/.test(ch)) return true
  }
  return false
}

/** True when `p` is a plain relative path that stays inside the gallery folder. */
export function isInsidePath(p) {
  if (p === '' || p.startsWith('/') || /[\\:]/.test(p)) return false
  if ([...p].some((ch) => (ch.codePointAt(0) ?? 0) < 0x20 || ch === '\u007f')) return false
  return p.split('/').every((seg) => seg !== '' && seg !== '..')
}

// ── validation ──────────────────────────────────────────────────────────────

const PAIRS = { 'before-after': ['before', 'after'], 'mock-built': ['mock', 'built'] }

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)

const text = (v) => (typeof v === 'string' && v !== '' ? [] : ['must be a non-empty string'])
const oneOf = (allowed) => (v) =>
  allowed.includes(v) ? [] : [`must be one of ${allowed.join(', ')}`]
const src = (v) =>
  typeof v === 'string' && isInsidePath(v)
    ? []
    : [
        'must be a relative path inside the gallery folder: no "..", leading "/", backslash, ":" or control character',
      ]
const sectionId = (v) =>
  typeof v === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(v)
    ? []
    : ['use lowercase letters, digits and hyphens']
const positive = (v) => (Number.isSafeInteger(v) && v > 0 ? [] : ['must be a positive integer'])
const webUrl = (v) =>
  typeof v === 'string' && !hasSpaceOrControl(v) && /^https?:\/\/[^/\\]/i.test(v) && URL.canParse(v)
    ? []
    : ['must be an http or https URL']

/** Prefix each error with the key it sits under. An error is `path: message` or a bare message. */
const under = (key, errors) =>
  errors.map((e) => (/^[\w$.]+: /.test(e) ? `${key}.${e}` : `${key}: ${e}`))

/** An array of at least `min` entries, each checked by `check`. */
const listOf = (check, min) => (v) => {
  if (!Array.isArray(v) || v.length < min) return [`must be a list with at least ${min} entries`]
  return v.flatMap((entry, i) => under(i, check(entry)))
}

/** An object with the given fields and no others; `rule` sees it only when every field is valid. */
const shape =
  (required, optional, rule = () => []) =>
  (v) => {
    if (!isObject(v)) return ['must be an object']
    const fields = { ...required, ...optional }
    const errors = [
      ...Object.keys(required)
        .filter((k) => v[k] === undefined)
        .map((k) => `${k}: is required`),
      ...Object.entries(v)
        .filter(([, value]) => value !== undefined)
        .flatMap(([k, value]) =>
          Object.hasOwn(fields, k) ? under(k, fields[k](value)) : [`${k}: unknown field`],
        ),
    ]
    return errors.length > 0 ? errors : rule(v)
  }

function itemRule({ kind, shots }) {
  const bad = (message) => [`shots: ${message}`]
  if (kind === 'single') return shots.length === 1 ? [] : bad('a single item has exactly one shot')
  if (shots.length < 2) return bad(`a ${kind} item has at least two shots`)
  if (kind === 'variants')
    return shots.every((s) => s.label) ? [] : bad('every shot in a variants item has a label')
  if (kind === 'themes') {
    if (shots.some((s) => !s.theme)) return bad('every shot in a themes item has a theme')
    const distinct = new Set(shots.map((s) => s.theme)).size
    return distinct === shots.length ? [] : bad('themes item shots repeat a theme')
  }
  const [a, b] = PAIRS[kind]
  if (shots.some((s) => s.role !== a && s.role !== b))
    return bad(`every shot in a ${kind} item has role "${a}" or "${b}"`)
  return shots.some((s) => s.role === a) && shots.some((s) => s.role === b)
    ? []
    : bad(`a ${kind} item has at least one "${a}" and one "${b}" shot`)
}

const shotCheck = shape(
  { src },
  {
    label: text,
    alt: text,
    role: oneOf(['before', 'after', 'mock', 'built']),
    theme: oneOf(['light', 'dark']),
  },
)
const itemCheck = shape(
  { kind: oneOf(Object.keys(KIND_LABEL)), caption: text, shots: listOf(shotCheck, 1) },
  { note: text },
  itemRule,
)
const noteCheck = shape({ text }, { kind: oneOf(Object.keys(NOTE_LABEL)) })
const sectionCheck = shape(
  { id: sectionId, title: text, items: listOf(itemCheck, 1) },
  { category: text, summary: text, notes: listOf(noteCheck, 0) },
)
const galleryCheck = shape(
  { title: text, sections: listOf(sectionCheck, 1) },
  {
    $schema: text,
    summary: text,
    pr: shape({ number: positive, url: webUrl }, {}),
    capture: text,
    checklist: listOf(text, 0),
  },
  ({ sections }) =>
    sections.flatMap((s, i) =>
      sections.findIndex((x) => x.id === s.id) < i
        ? [`sections.${i}.id: duplicate section id "${s.id}"`]
        : [],
    ),
)

/** Every problem with parsed gallery.json data, as `path: message` lines. */
export const validate = (data) => galleryCheck(data)

// ── rendering ───────────────────────────────────────────────────────────────

export function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/**
 * Link allowlist: an http(s) URL, a `#` anchor, or a relative path. Anything
 * with whitespace or a control character is refused before the scheme check,
 * since browsers strip those and would read `\u0001javascript:` as a scheme.
 */
export function isSafeHref(url) {
  if (hasSpaceOrControl(url)) return false
  if (/^https?:\/\/[^/\\]/i.test(url)) return true
  if (url.startsWith('#')) return true
  return !url.startsWith('/') && !url.includes('\\') && !/^[^/?#]*:/.test(url)
}

/** Escape text, then turn `code` spans and [label](url) links into markup. */
export function inline(text) {
  const parts = text.split(/(`[^`]+`)/)
  return parts
    .map((part) => {
      if (part.length > 2 && part.startsWith('`') && part.endsWith('`'))
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`
      return escapeHtml(part).replace(/\[([^[\]]+)\]\(([^()[\]\s]+)\)/g, (whole, label, url) =>
        isSafeHref(url) ? `<a href="${url}">${label}</a>` : whole,
      )
    })
    .join('')
}

function cap(word) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

export function shotLabel(shot) {
  if (shot.label) return shot.label
  const role = shot.role ? cap(shot.role) : ''
  if (role && shot.theme) return `${role}, ${shot.theme}`
  return role || (shot.theme ? cap(shot.theme) : '')
}

function encodeSrc(src) {
  return escapeHtml(src.split('/').map(encodeURIComponent).join('/'))
}

function renderShot(item, shot) {
  const label = shotLabel(shot)
  const alt = shot.alt ?? (label ? `${item.caption} — ${label}` : item.caption)
  const attrs = [
    `type="button"`,
    `class="shot"`,
    `data-label="${escapeHtml(label)}"`,
    shot.theme ? `data-theme="${shot.theme}"` : '',
    shot.role ? `data-role="${shot.role}"` : '',
    `aria-label="${escapeHtml(`Open full size: ${alt}`)}"`,
  ].filter(Boolean)
  return [
    `<button ${attrs.join(' ')}>`,
    `<img src="${encodeSrc(shot.src)}" alt="${escapeHtml(alt)}" loading="lazy" />`,
    label ? `<span class="shot-label">${escapeHtml(label)}</span>` : '',
    `</button>`,
  ].join('')
}

function renderItem(item) {
  const n = item.shots.length
  const cols = n <= 3 ? n : Math.ceil(n / 2)
  const kind = KIND_LABEL[item.kind]
  return [
    `<figure class="item" data-kind="${item.kind}">`,
    `<div class="shots" style="--cols: ${cols}">${item.shots.map((s) => renderShot(item, s)).join('')}</div>`,
    `<figcaption>${kind ? `<span class="kind">${kind}</span>` : ''}<span class="caption-text">${inline(item.caption)}</span></figcaption>`,
    item.note ? `<p class="item-note">${inline(item.note)}</p>` : '',
    `</figure>`,
  ].join('')
}

function renderSection(section, heading) {
  return [
    `<section id="${sectionAnchor(section.id)}">`,
    `<${heading}>${inline(section.title)}</${heading}>`,
    section.summary ? `<p class="summary">${inline(section.summary)}</p>` : '',
    ...(section.notes ?? []).map(
      ({ kind = 'note', text }) =>
        `<p class="note note-${kind}"><b>${NOTE_LABEL[kind]}</b> ${inline(text)}</p>`,
    ),
    ...section.items.map(renderItem),
    `</section>`,
  ].join('\n')
}

/** Consecutive sections sharing a category, in order. Uncategorised runs have category undefined. */
function groups(sections) {
  const out = []
  for (const s of sections) {
    const last = out.at(-1)
    if (last && last.category === s.category) last.sections.push(s)
    else out.push({ category: s.category, sections: [s] })
  }
  return out
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** FNV-1a, as a stable fallback slug for a name with no ASCII letters or digits. */
function hash(text) {
  let h = 0x811c9dc5
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0
  return h.toString(16)
}

/** Page ids are namespaced so a section id cannot collide with the template's own ids. */
export function sectionAnchor(id) {
  return `section-${id}`
}

/** One unique id per category heading; a repeated category gets a numeric suffix. */
export function categoryAnchors(categories) {
  const used = new Set()
  return categories.map((c) => {
    const base = `category-${slugify(c) || hash(c)}`
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    return id
  })
}

function shotCount(section) {
  return section.items.reduce((n, item) => n + item.shots.length, 0)
}

function renderNav(gallery) {
  const link = (s) =>
    `<li><a href="#${sectionAnchor(s.id)}"><span>${inline(s.title)}</span><span class="count">${shotCount(s)}</span></a></li>`
  const body = groups(gallery.sections)
    .map((g) =>
      g.category
        ? `<li><p class="toc-cat">${inline(g.category)}</p><ul>${g.sections.map(link).join('')}</ul></li>`
        : g.sections.map(link).join(''),
    )
    .join('')
  return `<nav class="toc" aria-label="Contents"><p class="toc-title">${inline(gallery.title)}</p><ul>${body}</ul></nav>`
}

function renderMain(gallery) {
  const total = gallery.sections.reduce((n, s) => n + shotCount(s), 0)
  const meta = [
    gallery.pr ? `<a href="${escapeHtml(gallery.pr.url)}">#${gallery.pr.number}</a>` : '',
    `${total} shots`,
    gallery.capture ? inline(gallery.capture) : '',
  ].filter(Boolean)
  const intro = [
    `<header class="intro">`,
    `<h1>${inline(gallery.title)}</h1>`,
    gallery.summary ? `<p class="summary">${inline(gallery.summary)}</p>` : '',
    `<p class="meta">${meta.join(' · ')}</p>`,
    gallery.checklist
      ? `<div class="checklist"><h2>Reviewer checklist</h2><ul>${gallery.checklist.map((c) => `<li>${inline(c)}</li>`).join('')}</ul></div>`
      : '',
    `</header>`,
  ]
  const runs = groups(gallery.sections)
  const anchors = categoryAnchors(runs.flatMap((g) => (g.category ? [g.category] : [])))
  let next = 0
  const body = runs.flatMap((g) => [
    g.category ? `<h2 class="category" id="${anchors[next++]}">${inline(g.category)}</h2>` : '',
    ...g.sections.map((s) => renderSection(s, g.category ? 'h3' : 'h2')),
  ])
  return [...intro, ...body].filter(Boolean).join('\n')
}

/** The page for a valid gallery. */
export function render(gallery) {
  const values = {
    title: escapeHtml(gallery.title),
    nav: renderNav(gallery),
    main: renderMain(gallery),
  }
  const template = readFileSync(join(import.meta.dirname, '..', 'assets', 'template.html'), 'utf8')
  return template.replace(/\{\{(title|nav|main)\}\}/g, (_, key) => values[key] ?? '')
}

/** Every shot path that does not resolve to an existing file, as error lines. */
export function missingImages(gallery, dir) {
  const errors = []
  gallery.sections.forEach((s, si) =>
    s.items.forEach((item, ii) =>
      item.shots.forEach((shot, hi) => {
        const path = resolve(dir, shot.src)
        if (!existsSync(path) || !statSync(path).isFile())
          errors.push(`sections.${si}.items.${ii}.shots.${hi}.src: no file at ${shot.src}`)
      }),
    ),
  )
  return errors
}

/** Images in the gallery folder that no shot lists. */
export function unlistedImages(gallery, dir) {
  const listed = new Set(
    gallery.sections.flatMap((s) =>
      s.items.flatMap((item) => item.shots.map((shot) => resolve(dir, shot.src))),
    ),
  )
  return readdirSync(dir).filter((f) => IMAGE_EXT.test(f) && !listed.has(resolve(dir, f)))
}

// ── command line ────────────────────────────────────────────────────────────

/** Run the command. Returns `{ code, out, err }` and writes only index.html. */
export function run(argv) {
  const fail = (...err) => ({ code: 1, out: [], err })
  let args
  try {
    args = parseArgs({
      args: argv,
      allowPositionals: true,
      options: { check: { type: 'boolean' } },
    })
  } catch (e) {
    return fail(e.message)
  }
  const { values, positionals } = args
  if (positionals.length !== 1) return fail('usage: gallery.mjs <dir | gallery.json> [--check]')
  const target = resolve(positionals[0])
  const isDir = existsSync(target) && statSync(target).isDirectory()
  const jsonPath = isDir ? join(target, 'gallery.json') : target
  if (!existsSync(jsonPath)) return fail(`no gallery.json at ${jsonPath}`)
  const dir = dirname(jsonPath)
  const indexPath = join(dir, 'index.html')

  let gallery
  try {
    gallery = JSON.parse(readFileSync(jsonPath, 'utf8'))
  } catch (e) {
    return fail(`${jsonPath} is not valid JSON: ${e.message}`)
  }
  const invalid = validate(gallery)
  const errors = invalid.length > 0 ? invalid : missingImages(gallery, dir)
  if (errors.length > 0) return fail(jsonPath, ...errors.map((e) => `  ${e}`))

  const err = unlistedImages(gallery, dir).map(
    (f) => `warning: ${f} is in the folder but no shot lists it`,
  )
  const html = render(gallery)
  if (!values.check) {
    writeFileSync(indexPath, html)
    return { code: 0, out: [`wrote ${indexPath}`], err }
  }
  if (existsSync(indexPath) && readFileSync(indexPath, 'utf8') === html)
    return { code: 0, out: [`${indexPath} is current`], err }
  return { code: 1, out: [], err: [...err, `${indexPath} is stale; run again without --check`] }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { code, out, err } = run(process.argv.slice(2))
  if (out.length > 0) console.log(out.join('\n'))
  if (err.length > 0) console.error(err.join('\n'))
  process.exitCode = code
}
