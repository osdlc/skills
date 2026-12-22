export const meta = {
  name: 'docs-sweep',
  description:
    'Sweep comment blocks shard by shard, then verify what was removed AND what was written',
  phases: [
    { title: 'Sweep', detail: 'one agent per shard; shards are disjoint by file' },
    {
      title: 'Removals',
      detail: 'review removals whose knowledge did not survive into the replacement',
    },
    { title: 'Claims', detail: 'verify the assertions the sweep ADDED are true' },
  ],
}

// ---------------------------------------------------------------------------
// `args` from the docs-sweep skill:
//   { shards: [{ id, band, lines, files: [{ path, blocks }] }], rubric, repoRoot, base, reportOnly }
//
// Shards arrive disjoint by file: `sweep.mjs scan` makes them so.
// This script never re-groups them; re-grouping is how two agents end up
// editing one file.
// ---------------------------------------------------------------------------

const SHARDS = (args && args.shards) || []
const RUBRIC = (args && args.rubric) || ''
const REPO_ROOT = (args && args.repoRoot) || '.'
// The commit the sweep started from, so that a review still sees an edit someone staged or committed.
const BASE = (args && args.base) || 'HEAD'
const REPORT_ONLY = !!(args && args.reportOnly)

if (SHARDS.length === 0) return { error: 'no shards supplied' }
// Without it every agent would invent its own policy.
if (!RUBRIC) return { error: 'no rubric supplied' }

const SWEEP_SCHEMA = {
  type: 'object',
  required: ['shard', 'files_read', 'files_edited', 'declined', 'removed', 'stale_found'],
  properties: {
    shard: { type: 'string' },
    files_read: { type: 'number' },
    files_edited: { type: 'number' },
    declined: { type: 'number', description: 'Files read and deliberately left alone.' },
    removed: { type: 'number' },
    stale_found: {
      type: 'array',
      items: {
        type: 'object',
        required: ['path', 'claim', 'actual'],
        properties: {
          path: { type: 'string' },
          claim: { type: 'string' },
          actual: { type: 'string' },
        },
      },
    },
    notes: { type: 'string' },
  },
}

const VERDICT_SCHEMA = {
  type: 'object',
  required: ['shard', 'checked', 'corrections'],
  properties: {
    shard: { type: 'string' },
    checked: { type: 'number' },
    corrections: {
      type: 'array',
      items: {
        type: 'object',
        required: ['file', 'what'],
        properties: {
          file: { type: 'string' },
          what: { type: 'string' },
          kind: { type: 'string' },
        },
      },
    },
    corruptions: { type: 'number' },
    notes: { type: 'string' },
  },
}

// ── the three briefs ────────────────────────────────────────────────────────

function sweepBrief(shard) {
  return [
    `You are sweep shard ${shard.id} of a documentation and comment sweep.`,
    `Paths are relative to ${REPO_ROOT}. Work there.`,
    '',
    'You own these files EXCLUSIVELY. Other agents are editing other files in the',
    'same worktree right now; editing any path not in this list destroys their work.',
    '',
    shard.files.map((f) => `  ${f.path}: lines ${f.blocks.join(', ')}`).join('\n'),
    '',
    'For each file: read the comment blocks at those lines WITH the code around them,',
    'then apply this rubric. It is the whole judgement of the sweep — follow it',
    'exactly, do not paraphrase it into your own policy.',
    '',
    RUBRIC,
    '',
    ...(REPORT_ONLY
      ? [
          'REPORT-ONLY RUN. Do NOT edit, create or delete any file. Apply the rubric to',
          'judge each block, and record what you would change in `stale_found` and',
          '`notes`. `files_edited` and `removed` must be 0.',
        ]
      : [
          'Accuracy first. If a comment is WRONG, fix it even when that makes it longer.',
          'Most comment lines carry something the code does not state, so most',
          'of what you read should survive. Reading a file and leaving it alone is a',
          'successful outcome and is what `declined` counts — do not edit to look busy.',
        ]),
    '',
    'Never delete a line of code. Never touch a runtime string (a tool',
    'description, an error message, a CLI help line); those are behaviour, not',
    'comments, whatever they look like.',
    '',
    'Record in `stale_found` every comment that claimed something the code',
    'contradicts, with what it claimed and what is actually true.',
    `Set "shard" to "${shard.id}". Return only the JSON object.`,
  ].join('\n')
}

function removalBrief(shard) {
  return [
    `You are removal-review shard ${shard.id}.`,
    `Paths are relative to ${REPO_ROOT}. Work there.`,
    '',
    'A sweep just rewrote comments in these files. Your job is to find where it',
    'destroyed knowledge, and put it back. You are not here to make things shorter',
    'and not here to agree with the sweep.',
    '',
    shard.files.map((f) => `  ${f.path}`).join('\n'),
    '',
    `For each file run \`git diff ${BASE} -- <path>\` and read every removed line against the`,
    'kept context. Ask one question per line: was a constraint, contract, gotcha,',
    'coupling, or measured fact lost here?',
    '',
    'Restore what was lost, in as few words as carry the fact — you need not restore',
    'the original wording. Leave correctly-removed lines removed: restatement of the',
    'adjacent code, provenance narrative, and prose that demonstrably survives',
    'elsewhere (grep to confirm before accepting a dedup removal).',
    '',
    'Highest priority: if a removal took out CODE rather than a comment — a',
    'signature, a brace, an import, a struct field — restore it immediately and',
    'count it in `corruptions`.',
    '',
    'Edit only files in your list. Never revert a whole file; restore the specific',
    'fact. When genuinely unsure after checking, restore.',
    `Set "shard" to "${shard.id}". Return only the JSON object.`,
  ].join('\n')
}

function claimBrief(shard) {
  return [
    `You are claim-verification shard ${shard.id}.`,
    `Paths are relative to ${REPO_ROOT}. Work there.`,
    '',
    'Every other pass asked whether something was LOST. You ask whether what the',
    'sweep WROTE is TRUE. This is the only failure mode nothing else covers, and a',
    'confidently-wrong comment is worse than the verbose one it replaced.',
    '',
    shard.files.map((f) => `  ${f.path}`).join('\n'),
    '',
    `Run \`git diff ${BASE} -- <path>\` and take the ADDED lines that assert something`,
    'checkable: a cited path, a decision id or section number, a count ("the two',
    'ports", "the one endpoint"), a must/never/only, or a claim about what a',
    'function returns. Verify each against the code, file, or record it names.',
    'Open them. Count the things. Do not accept a claim because it reads well.',
    '',
    'Watch for one specific error above all others. Dropping history narrative is',
    'right when the history is provenance and WRONG when the history is the fact:',
    '  "Every handler moved verbatim out of routes/backup.rs"  (true)',
    '  "is a verbatim copy of the one in routes/backup.rs"  (false — it moved,',
    '   and that file now holds one-line dispatches)',
    'A rewrite like that asserts a duplicate implementation that does not exist.',
    '',
    'Fix every false claim so it states the truth. Record what it claimed and what',
    'is actually the case. Change nothing you have merely verified — you are',
    'checking facts, not polishing prose.',
    `Set "shard" to "${shard.id}". Return only the JSON object.`,
  ].join('\n')
}

// ── run ─────────────────────────────────────────────────────────────────────

// Pipelined, not barriered: a shard that finishes sweeping starts its own
// removal review while other shards are still sweeping. Because shards are
// disjoint by file, later stages never contend with an earlier stage's edits
// in another shard.
// A sweep that returned nothing may have edited files before it failed, so its shard is reviewed too.
const untouched = (swept) => REPORT_ONLY || (swept && swept.files_edited === 0)
const review = (kind, brief, phase, shard) =>
  agent(brief(shard), { label: `${kind}:${shard.id}`, phase, schema: VERDICT_SCHEMA })
const results = await pipeline(
  SHARDS,
  async (shard) => ({
    swept: await agent(sweepBrief(shard), {
      label: `sweep:${shard.id}`,
      phase: 'Sweep',
      schema: SWEEP_SCHEMA,
    }),
  }),
  async (prev, shard) =>
    untouched(prev.swept)
      ? prev
      : { ...prev, removals: await review('removals', removalBrief, 'Removals', shard) },
  async (prev, shard) =>
    untouched(prev.swept)
      ? prev
      : { ...prev, claims: await review('claims', claimBrief, 'Claims', shard) },
)

const swept = results.map((r) => r && r.swept).filter(Boolean)
const removals = results.map((r) => r && r.removals).filter(Boolean)
const claims = results.map((r) => r && r.claims).filter(Boolean)

const failed = SHARDS.filter((_, i) => !results[i] || !results[i].swept).map((s) => s.id)
if (failed.length > 0) log(`no sweep result from: ${failed.join(', ')}`)
const unreviewed = SHARDS.flatMap((s, i) => {
  const r = results[i] || {}
  if (untouched(r.swept)) return []
  return ['removals', 'claims'].filter((kind) => !r[kind]).map((kind) => `${kind}:${s.id}`)
})
if (unreviewed.length > 0) log(`no review result from: ${unreviewed.join(', ')}`)

return {
  shards: { total: SHARDS.length, swept: swept.length, failed },
  // Reviews to run again before the sweep counts as verified.
  unreviewed,
  files_read: swept.reduce((n, r) => n + (r.files_read || 0), 0),
  files_edited: swept.reduce((n, r) => n + (r.files_edited || 0), 0),
  // Reported as prominently as the reductions: a file read and left alone is
  // the sweep exercising judgement, not the sweep failing to act.
  declined: swept.reduce((n, r) => n + (r.declined || 0), 0),
  removed: swept.reduce((n, r) => n + (r.removed || 0), 0),
  stale_found: swept.flatMap((r) => r.stale_found || []),
  restored: removals.flatMap((r) => r.corrections || []),
  corruptions: removals.reduce((n, r) => n + (r.corruptions || 0), 0),
  false_claims_fixed: claims.flatMap((r) => r.corrections || []),
  notes: [...swept, ...removals, ...claims]
    .map((r) => (r.notes ? `${r.shard}: ${r.notes}` : null))
    .filter(Boolean),
}
