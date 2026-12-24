export const meta = {
  name: 'bug-finder-fix',
  description:
    "Fix each territory's confirmed bugs in its own worktree, verify the fixes with fresh agents, and land one PR per territory",
  phases: [
    {
      title: 'Fix',
      detail: "one agent per territory, working only inside that territory's worktree",
    },
    {
      title: 'Verify fix',
      detail: 'a fresh agent re-reads the diff and runs the project quality checks',
    },
    { title: 'Land', detail: 'one commit, one push, one PR per module boundary' },
  ],
}

// ---------------------------------------------------------------------------
// `args` from the bug-finder skill:
//   { territories: [{ id, name, paths, worktree, branch, findings: [...] }],
//     mode, checks, baseBranch, scratchDir }
// `paths` is the territory's scope; the land step refuses a diff outside it.
// `checks` is the project's own check command or commands, run from a worktree's root.
// ---------------------------------------------------------------------------

const TERRITORIES = (args && args.territories) || []
const BOMB = !!(args && args.mode === 'bomb')
const CHECKS = (args && args.checks) || ''
const BASE = args && args.baseBranch
const SCRATCH = (args && args.scratchDir) || '/tmp/bug-finder'
const REPAIR_ROUNDS = BOMB ? 2 : 1

const FIX_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['applied', 'changedFiles'],
  properties: {
    applied: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'file', 'status', 'note'],
        properties: {
          title: { type: 'string' },
          file: { type: 'string' },
          status: { type: 'string', enum: ['fixed', 'skipped', 'not-a-bug'] },
          note: { type: 'string', description: 'what changed, or why it was skipped' },
          test: {
            type: 'string',
            description:
              'path::name of the regression test added for this fix, or why none could be added',
          },
          testFails: {
            type: 'boolean',
            description:
              'true only if you ran the new test against the UNFIXED code and watched it fail',
          },
        },
      },
    },
    changedFiles: { type: 'array', items: { type: 'string' } },
  },
}

const VERIFY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['perFinding', 'qualityOk', 'failsOnBase', 'regressionRisk'],
  properties: {
    perFinding: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['index', 'title', 'fixed', 'reason', 'testPins', 'noFixNeeded'],
        properties: {
          index: {
            type: 'integer',
            description: 'the 1-based number of the finding in the list above',
          },
          title: { type: 'string' },
          fixed: { type: 'boolean' },
          reason: { type: 'string' },
          testPins: {
            type: 'boolean',
            description: 'you reverted the fix, ran the new test, and saw it fail',
          },
          noFixNeeded: {
            type: 'boolean',
            description:
              'true when the fixer marked this not-a-bug or skipped and you agree, so there is no fix to pin',
          },
        },
      },
    },
    qualityOk: { type: 'boolean' },
    failsOnBase: {
      type: 'boolean',
      description: 'every failing check fails the same way without these changes; false when clean',
    },
    qualityOutput: {
      type: 'string',
      description: 'the failing check names and their output, empty when clean',
    },
    regressionRisk: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['file', 'concern'],
        properties: { file: { type: 'string' }, concern: { type: 'string' } },
      },
    },
  },
}

const LAND_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['landed'],
  properties: {
    landed: { type: 'boolean' },
    prUrl: { type: 'string' },
    commit: { type: 'string' },
    reason: { type: 'string', description: 'why nothing was landed, when landed is false' },
  },
}

function renderFindings(findings) {
  return findings
    .map(
      (f, i) =>
        `${i + 1}. [${f.severity}] ${f.file}:${f.line} — ${f.title}\n` +
        `   mechanism: ${f.why}\n` +
        `   failure: ${f.failureScenario}\n` +
        (f.fixSketch ? `   sketch: ${f.fixSketch}\n` : ''),
    )
    .join('')
}

// Pairs each finding with the verifier's verdict, matched by the 1-based index
// renderFindings prints. A finding with no verdict (or an out-of-range index)
// pairs with `undefined`, which callers treat as unfixed.
function pairVerdicts(findings, verify) {
  const byIndex = new Map(((verify && verify.perFinding) || []).map((p) => [p.index, p]))
  return findings.map((f, i) => ({ finding: f, verdict: byIndex.get(i + 1) }))
}

// A verdict that leaves the finding open: no verdict at all, not fixed, or a
// fix whose test does not fail without it (an agreed not-a-bug/skipped call has
// no fix to pin).
const isUnfixed = (p) => !p || !p.fixed || (!p.testPins && !p.noFixNeeded)

// Splits the findings by the verifier's verdict. `verified` are real fixes with
// a pinning test; `accepted` are not-a-bug/skipped calls the verifier agreed
// with (no code change to land); `rejected` is everything else, including a
// finding the verifier did not report on at all.
function classify(findings, verify) {
  const verified = []
  const accepted = []
  const rejected = []
  for (const { finding: f, verdict: p } of pairVerdicts(findings, verify)) {
    if (p && p.fixed && p.noFixNeeded) accepted.push(f)
    else if (p && p.fixed && p.testPins) verified.push(f)
    else rejected.push(f)
  }
  return { verified, accepted, rejected }
}

function fixPrompt(t, findings, priorFeedback) {
  return [
    `Fix confirmed bugs inside ONE worktree. Work only under: ${t.worktree}`,
    'Use absolute paths rooted at that worktree. Never touch a file outside it, and never' +
      ' run a git command against any other checkout.',
    '',
    `Territory: ${t.name} (\`${t.id}\`). Confirmed findings:`,
    renderFindings(findings),
    priorFeedback
      ? `\nA previous attempt was verified and came back incomplete. Address this feedback:\n${priorFeedback}\n`
      : '',
    'Rules:',
    '- Smallest correct change. Fix the defect, not the design around it.',
    '- One finding at a time. Re-read the surrounding code before editing.',
    '- If a finding turns out not to be a bug once you have the file open, mark it' +
      ' `not-a-bug` and change nothing. That is a good outcome, not a failure.',
    '- If a fix would require a behaviour change a reviewer should decide, mark it' +
      ' `skipped` with the reason and leave the code alone.',
    '- Update any comment your change makes inaccurate.',
    '- EVERY fix ships a regression test. Write it FIRST, run it against the' +
      ' unfixed code, and watch it FAIL — a test that passes before your change' +
      ' does not pin anything. Then fix, and watch it pass. Report the test as' +
      ' `path::name` and set `testFails: true` only if you actually saw the' +
      ' red. Follow the conventions of the test files already in this package;' +
      ' if there are none, add the smallest suite the package can run.',
    "- USE THE PACKAGE'S OWN TEST COMMAND. Read it from the package's manifest or its CI job." +
      ' A repository can use a different runner per package, and the wrong one fails in ways' +
      ' that look exactly like a broken fix.',
    '- If a fix genuinely cannot be tested (a build-config or packaging defect,' +
      ' say), put the reason in `test` and leave `testFails` false. That is a' +
      ' real answer; a missing test with no reason is not.',
    "- RUN THE PACKAGE'S TYPECHECK TOO, when it has one. A test file that passes at runtime can" +
      ' still fail the type checker, and that is often a separate CI job.',
    '- A TEST BELONGS IN THE PACKAGE THAT OWNS THE CODE IT PINS. If the defect is in another' +
      ' package inside this territory, put its fix and test there. If it is outside the territory,' +
      ' mark the finding `skipped` and say where it belongs.',
    '- WAIT FOR THE CONDITION, NOT FOR A FIXED DELAY OR TICK COUNT. Poll until the thing you' +
      ' assert is true, with a ceiling that throws a message naming what never arrived.',
    '- Do NOT commit, stage, push, or open a PR. Leave the changes in the working tree.',
  ]
    .filter(Boolean)
    .join('\n')
}

function verifyPrompt(t, findings, fixResult) {
  return [
    `Verify a set of bug fixes. Worktree: ${t.worktree}. Read the diff first:`,
    `  git -C ${t.worktree} diff`,
    '',
    'You did not write these changes. Judge them adversarially.',
    '',
    'Findings the changes were supposed to fix:',
    renderFindings(findings),
    'What the fixing agent reported:',
    JSON.stringify(fixResult.applied, null, 2),
    '',
    'Report one `perFinding` entry per finding. Set `index` to its number in the list above and copy its `title`.',
    '',
    'For each finding, decide whether the defect is ACTUALLY gone in the current source —' +
      ' read the code, do not trust the report. A finding the fixer marked `not-a-bug` or' +
      ' `skipped` counts as `fixed: true` only if you independently agree with that call;' +
      ' otherwise `fixed: false` with the reason. When you agree with such a call, also set' +
      ' `noFixNeeded: true` (there is no fix to pin); set it `false` for every other finding.',
    '',
    'For each finding, VERIFY THE REGRESSION TEST rather than trusting the report:' +
      ' revert the fix in your working copy (keep the test), run the test, and' +
      ' confirm it FAILS; then restore the fix and confirm it passes. Set' +
      ' `testPins` from what you observed. A test that passes with the fix' +
      ' reverted pins nothing and the finding is not fixed.',
    '',
    "Run it with the package's own test command. Before recording a failure, confirm that it names" +
      ' the assertion the test makes: a suite red from the wrong runner is evidence of nothing.',
    '',
    'Then look at the whole diff for regressions it introduces: a changed contract a caller' +
      ' still assumes, a narrowed condition that now drops a valid case, a swallowed error,' +
      ' a comment left inaccurate. Report each as a `regressionRisk` entry.',
    '',
    CHECKS
      ? `Finally run the project's checks from the worktree root and report the result:\n  ${CHECKS}`
      : "Finally find the project's own checks (its CI jobs, manifest scripts or contributor" +
        ' guide), run them from the worktree root and report the result.',
    'Set `qualityOk` from the exit code, and put the failing check names and their output in' +
      ' `qualityOutput`. If the checks cannot run at all, set `qualityOk: false` and say so.' +
      ` When a check fails, run it on the unchanged base too:` +
      ` \`git -C ${t.worktree} worktree add --detach ${SCRATCH}/base-${t.id} origin/${BASE}\`,` +
      ' set up like this one. Set `failsOnBase: true` only if every failure is also there. Remove that' +
      ' worktree afterwards.',
    'Leave the worktree as you found it, with every fix in place.',
  ].join('\n')
}

function landPrompt(t, groups, verify) {
  const { verified, accepted, rejected } = groups
  return [
    `Land one module-boundary PR. Worktree: ${t.worktree}. Branch: ${t.branch}. Base: ${BASE}.`,
    '',
    `1. Confirm the diff is confined to this territory: \`git -C ${t.worktree} status --porcelain\`.`,
    '   Every changed path must sit inside the territory:',
    t.paths.map((p) => `     - ${p}`).join('\n'),
    '   If anything else changed, stop and return `landed: false` with the reason.',
    rejected.length > 0
      ? [
          '   REVERT, before staging, every change (code and test) that belongs to a finding the' +
            ' verifier did not confirm:',
          rejected.map((f) => `     - ${f.file}:${f.line} — ${f.title}`).join('\n'),
          `   Restore a whole file with \`git -C ${t.worktree} checkout -- <file>\` only when every` +
            ' change in it belongs to those findings; otherwise remove just their hunks. If they' +
            ' cannot be separated from a verified fix, stop and return `landed: false` with the reason.',
        ].join('\n')
      : '',
    `2. Stage those paths explicitly — never \`git add -A\`, never \`git add .\`.`,
    '3. Commit once. Write the message to a file, then' +
      ` \`git -C ${t.worktree} commit -F <file>\`. Follow the repository's own rules for the author,` +
      ' the message and attribution. Unless they say otherwise, the message is:',
    `     fix(${t.id}): <one line naming the class of defect fixed>`,
    '',
    '     <one bullet per fixed finding: file:line, what was wrong, what changed>',
    `4. Push once: \`git -C ${t.worktree} push -u origin ${t.branch}\`. Every extra push is another` +
      ' full CI run. Never force-push.',
    `5. Open the PR from ${t.worktree}:` +
      ` \`gh pr create --base ${BASE} --head ${t.branch} --title <title> --body-file <file>\`.`,
    '   Without `gh`, use the pull request tool you have.',
    '',
    "PR title and body: follow the repository's PR template and rules when it has them. Otherwise" +
      ' the title is a plain statement of the change, and the body opens with ## Summary: one or' +
      ' two lines, then one numbered item per fix saying what was wrong and what happens now.' +
      ' Use short plain sentences, the effect before the mechanism.',
    `Write the commit message and PR body files under ${SCRATCH}, never in the worktree.`,
    'The summary opens with the territory and the class of bugs fixed.',
    'After the summary, these sections, in order:',
    '  ## Bug — one numbered item per verified finding: `file:line` and the failure scenario.',
    '  ## Cause — the same numbering: the mechanism.',
    '  ## Fix — the same numbering: what the code does now.',
    '  ## Tests — checkboxes. Per fix, `- [x]` a regression test `path::name` reproduces the bug' +
      ' and was seen to fail with the fix reverted; `- [ ]` with the reason when not.',
    '  ## Not fixed — findings marked skipped or not-a-bug, with the reason.',
    '  ## Checks — the check result, any failure that also happens without this change, and the' +
      ' regression risks the verifier raised.',
    '',
    'Facts to use, verbatim:',
    'Verified fixes — the ## Bug, ## Cause and ## Fix items, and the only changes this PR may carry:',
    renderFindings(verified),
    accepted.length + rejected.length > 0
      ? 'Did NOT verify, or needed no fix — the ## Not fixed section, with the verifier reason:\n' +
        renderFindings([...accepted, ...rejected])
      : '',
    `Verifier result: ${JSON.stringify(verify)}`,
    '',
    'Return the PR URL. If there is no diff to land, return `landed: false` and open nothing.',
  ]
    .filter(Boolean)
    .join('\n')
}

async function fixTerritory(t) {
  const findings = t.findings || []
  if (findings.length === 0) return { territory: t, skip: 'no findings' }
  // Checked before any agent runs: the land step confines the diff to `paths`.
  if (!Array.isArray(t.paths) || t.paths.length === 0)
    return { territory: t, skip: 'territory has no paths' }
  if (!t.worktree || !t.branch) return { territory: t, skip: 'territory has no worktree or branch' }
  const result = await agent(fixPrompt(t, findings, null), {
    label: `fix:${t.id}`,
    phase: 'Fix',
    schema: FIX_SCHEMA,
    effort: 'high',
  })
  if (!result) return { territory: t, skip: 'fix agent returned nothing' }
  return { territory: t, findings, fixResult: result }
}

async function verifyTerritory(prev) {
  if (!prev || prev.skip) return prev
  const t = prev.territory
  let fixResult = prev.fixResult
  let verify = null
  // Set when a repair agent returned nothing. It may have edited the tree
  // before failing, so the next round re-verifies that tree and then stops.
  let repairFailed = false
  for (let round = 0; round <= REPAIR_ROUNDS; round += 1) {
    verify = await agent(verifyPrompt(t, prev.findings, fixResult), {
      label: `verify:${t.id}:r${round + 1}`,
      phase: 'Verify fix',
      schema: VERIFY_SCHEMA,
      effort: 'high',
    })
    if (!verify) return { territory: t, skip: 'verify agent returned nothing' }
    // A fix whose test does not fail without it is unpinned — treat it like an
    // unfixed finding so the repair round adds a test that actually bites. An
    // agreed not-a-bug/skipped finding has no fix to pin.
    const unfixed = pairVerdicts(prev.findings, verify).filter(({ verdict }) => isUnfixed(verdict))
    // Red that is already on the base branch is reported, not repaired.
    const checksOk = verify.qualityOk || verify.failsOnBase
    if (unfixed.length === 0 && checksOk) break
    if (round === REPAIR_ROUNDS || repairFailed) {
      log(
        `${t.id}: still ${unfixed.length} unfixed and qualityOk=${verify.qualityOk} after ${round} repair round(s) — landing only what verified`,
      )
      break
    }
    const feedback = [
      unfixed
        .map(({ finding: f, verdict: p }) =>
          !p
            ? `- NOT FIXED: ${f.title} — the verifier reported no verdict for it.`
            : p.fixed
              ? `- TEST DOES NOT PIN: ${f.title} — the test still passes with the fix reverted. Write one that fails without it.`
              : `- NOT FIXED: ${f.title} — ${p.reason}`,
        )
        .join('\n'),
      checksOk
        ? ''
        : `- QUALITY CHECKS FAILING:\n${verify.qualityOutput || '(no output captured)'}`,
      (verify.regressionRisk || [])
        .map((r) => `- REGRESSION RISK: ${r.file} — ${r.concern}`)
        .join('\n'),
    ]
      .filter(Boolean)
      .join('\n')
    const repaired = await agent(fixPrompt(t, prev.findings, feedback), {
      label: `fix:${t.id}:repair${round + 1}`,
      phase: 'Fix',
      schema: FIX_SCHEMA,
      effort: 'high',
    })
    if (!repaired) {
      log(`${t.id}: repair agent returned nothing — re-verifying the current tree`)
      repairFailed = true
      continue
    }
    fixResult = repaired
  }
  return { territory: t, findings: prev.findings, fixResult, verify }
}

async function landTerritory(prev) {
  if (!prev || prev.skip)
    return {
      id: prev && prev.territory ? prev.territory.id : 'unknown',
      landed: false,
      reason: prev ? prev.skip : 'no result',
    }
  const t = prev.territory
  const groups = classify(prev.findings, prev.verify)
  if (groups.verified.length === 0) {
    log(`${t.id}: nothing verified — no PR opened`)
    return { id: t.id, landed: false, reason: 'no finding verified as fixed' }
  }
  if (!prev.verify.qualityOk && !prev.verify.failsOnBase) {
    log(`${t.id}: checks fail because of these changes — no PR opened`)
    return { id: t.id, landed: false, reason: `checks fail: ${prev.verify.qualityOutput || ''}` }
  }
  const result = await agent(landPrompt(t, groups, prev.verify), {
    label: `land:${t.id}`,
    phase: 'Land',
    schema: LAND_SCHEMA,
    effort: 'medium',
  })
  if (!result) return { id: t.id, landed: false, reason: 'land agent returned nothing' }
  return { id: t.id, name: t.name, branch: t.branch, paths: t.paths, ...result }
}

if (!BASE) return { error: 'no baseBranch supplied' }
if (TERRITORIES.length === 0) {
  log('no territories with confirmed findings — nothing to fix')
  return { landed: [] }
}

log(
  `fixing ${TERRITORIES.length} territories, mode=${BOMB ? 'bomb' : 'normal'}, ${REPAIR_ROUNDS} repair round(s)`,
)

const landed = await pipeline(TERRITORIES, fixTerritory, verifyTerritory, landTerritory)

return { landed: landed.filter(Boolean) }
