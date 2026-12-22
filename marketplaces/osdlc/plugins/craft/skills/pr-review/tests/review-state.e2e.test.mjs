/**
 * Opt-in end-to-end suite for scripts/review-state.mjs against real GitHub.
 *
 *   REVIEW_PR_E2E=1 bun test solutions/ontological/plugin/plugins/craft/skills/pr-review/tests/review-state.e2e.test.mjs
 *
 * Skipped unless REVIEW_PR_E2E=1. Needs `gh` authenticated (it fails fast when it is not).
 * REVIEW_PR_E2E_REPO picks the sandbox repository, default sksizer/marketplace-sdlc. The suite
 * only reads that repository's default branch.
 *
 * What it creates: a temp clone, a branch `e2e/pr-review-<utc-stamp>-<rand>` with one new file,
 * two DRAFT PRs from it (the second from a copy of the branch, for the 422 scenario), the state
 * refs `refs/pr-review/<n>` and `refs/pr-review/archive/<n>`, and reviews and comments on those PRs.
 * What it cleans (afterAll, even on failure): closes both PRs, deletes both remote branches, deletes
 * both state refs and both archive refs, removes the temp dirs. Each step logs what it cleaned.
 *
 * Design notes:
 * - The tests run in order and share one PR and its state ref: test 1 creates the findings that
 *   tests 5-10 read. If test 1 fails, the later tests report "SKIPPED: test 1 failed" and return
 *   instead of cascading into confusing errors.
 * - The first clone uses whatever credential helper your global git config provides; the clone made
 *   in beforeAll and every scratch repo then use `gh auth git-credential` for pushes.
 * - Teardown runs in afterAll. It does not run when the process is killed (SIGINT/SIGKILL); the
 *   leftovers are then the open draft PRs titled "e2e: pr-review state ..." and their
 *   `e2e/pr-review-*` branches and `refs/pr-review/*` refs, which can be removed by hand.
 */
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  setDefaultTimeout,
  test,
} from 'bun:test'
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseJsonArrays } from '../scripts/review-state.mjs'

const ENABLED = process.env.REVIEW_PR_E2E === '1'
const REPO = process.env.REVIEW_PR_E2E_REPO ?? 'sksizer/marketplace-sdlc'
const URL = `https://github.com/${REPO}.git`
const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts/review-state.mjs')

setDefaultTimeout(180_000)

const ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' }
const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', env: ENV, ...opts })
  return { code: r.status, out: (r.stdout ?? '').trim(), err: (r.stderr ?? '').trim() }
}
const git = (cwd, ...args) => {
  const r = sh('git', args, { cwd })
  if (r.code !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.err}`)
  return r.out
}
const gh = (...args) => sh('gh', args)
const ghOk = (...args) => {
  const r = gh(...args)
  if (r.code !== 0) throw new Error(`gh ${args.join(' ')} failed: ${r.err || r.out}`)
  return r.out
}
const note = (s) => console.log(`  [e2e] ${s}`)

const root = ENABLED ? mkdtempSync(join(tmpdir(), 'pr-review-e2e-')) : ''
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, 'Z')
const rand = Math.random().toString(36).slice(2, 8)
const BRANCH = `e2e/pr-review-${stamp}-${rand}`
const BRANCH2 = `${BRANCH}-422`

/** A git repo whose origin is the sandbox and which can push with gh's credentials. */
function configure(dir) {
  git(dir, 'config', 'user.name', 'pr-review e2e')
  git(dir, 'config', 'user.email', 'pr-review-e2e@local')
  git(dir, 'config', 'credential.helper', '')
  git(dir, 'config', '--add', 'credential.helper', '!gh auth git-credential')
}
let scratchN = 0
function scratchRepo(withOrigin) {
  const dir = join(root, `scratch${scratchN++}`)
  mkdirSync(dir)
  git(dir, 'init', '-q')
  if (withOrigin) git(dir, 'remote', 'add', 'origin', URL)
  configure(dir)
  return dir
}

function run(cwd, ...args) {
  const r = sh('node', [SCRIPT, ...args], { cwd })
  let json = null
  try {
    json = r.out ? JSON.parse(r.out) : null
  } catch {}
  return { code: r.code, json, err: r.err }
}
function runAsync(cwd, ...args) {
  return new Promise((resolve) => {
    const p = spawn('node', [SCRIPT, ...args], { cwd, env: ENV })
    let out = ''
    p.stdout.on('data', (d) => (out += d))
    p.on('close', (code) => {
      let json = null
      try {
        json = out.trim() ? JSON.parse(out) : null
      } catch {}
      resolve({ code, json })
    })
  })
}

const fileBody = (tag) =>
  Array.from({ length: 30 }, (_, i) => `export const line${i + 1} = '${tag}-${i + 1}'`).join('\n') +
  '\n'

describe.skipIf(!ENABLED)('review-state against real GitHub', () => {
  let clone // checkout of the sandbox, on BRANCH
  let me // our gh login, also the PR author
  let baseSha
  let head
  let file
  let defaultBranch
  const prs = [] // { n, branch } for teardown
  let pr // main PR number
  let test1Ok = false
  const skipped = () => {
    if (test1Ok) return false
    note('SKIPPED: test 1 failed')
    return true
  }
  let t0
  beforeEach(() => (t0 = Date.now()))
  afterEach(() => note(`took ${((Date.now() - t0) / 1000).toFixed(1)}s`))
  const A = 'e2e:A'
  const B = 'e2e:B'

  const state = (n = pr) => run(clone, 'read', String(n))
  const findingsFile = (list) => {
    const f = join(root, `findings-${scratchN++}.json`)
    writeFileSync(f, JSON.stringify(list))
    return f
  }
  const listComments = (n = pr) =>
    parseJsonArrays(ghOk('api', '--paginate', `repos/${REPO}/pulls/${n}/comments`))
  const marker = (c) => /finding=(r\d+-\d+)/.exec(c.body)?.[1]

  function openPr(branch, n) {
    const out = ghOk(
      'pr',
      'create',
      '--repo',
      REPO,
      '--draft',
      '--head',
      branch,
      '--base',
      defaultBranch,
      '--title',
      'e2e: pr-review state (auto, closes itself)',
      '--body',
      `Automated end-to-end run of scripts/review-state.mjs (${stamp}). Closed by its own teardown.`,
    )
    const num = Number(/\/pull\/(\d+)/.exec(out)[1])
    prs.push({ n: num, branch })
    note(`opened draft PR #${num} (${n})`)
    return num
  }

  beforeAll(() => {
    const auth = gh('auth', 'status')
    if (auth.code !== 0) {
      throw new Error(
        `REVIEW_PR_E2E=1 needs an authenticated gh; \`gh auth status\` failed: ${auth.err || auth.out}`,
      )
    }
    me = ghOk('api', 'user', '--jq', '.login')
    clone = join(root, 'clone')
    git(root, 'clone', '-q', '--depth', '1', URL, clone)
    configure(clone)
    defaultBranch = git(clone, 'rev-parse', '--abbrev-ref', 'HEAD')
    baseSha = git(clone, 'rev-parse', 'HEAD')
    git(clone, 'checkout', '-q', '-b', BRANCH)
    file = `e2e/${stamp}.ts`
    mkdirSync(join(clone, 'e2e'), { recursive: true })
    writeFileSync(join(clone, file), fileBody('v1'))
    git(clone, 'add', file)
    git(clone, 'commit', '-q', '-m', 'e2e: add a file for pr-review state tests')
    head = git(clone, 'rev-parse', 'HEAD')
    git(clone, 'push', '-q', 'origin', `${BRANCH}:refs/heads/${BRANCH}`)
    git(clone, 'push', '-q', 'origin', `${BRANCH}:refs/heads/${BRANCH2}`)
    pr = openPr(BRANCH, 'main')
    note(`sandbox ${REPO}, me=${me}, base=${baseSha.slice(0, 8)}, head=${head.slice(0, 8)}`)
  }, 180_000)

  afterAll(() => {
    if (!ENABLED) return
    const cleaned = []
    for (const { n, branch } of prs) {
      for (const ref of [`refs/pr-review/${n}`, `refs/pr-review/archive/${n}`]) {
        const r = sh('git', ['push', '-q', URL, `:${ref}`], { cwd: clone ?? root })
        cleaned.push(`${ref}${r.code === 0 ? '' : ' (absent)'}`)
      }
      gh('pr', 'close', String(n), '--repo', REPO)
      cleaned.push(`closed PR #${n}`)
      const r = gh('api', '-X', 'DELETE', `repos/${REPO}/git/refs/heads/${branch}`)
      cleaned.push(`branch ${branch}${r.code === 0 ? ' deleted' : ' (absent)'}`)
    }
    // Both branches go even when a PR was never opened (a failed beforeAll leaves them pushed).
    for (const b of [BRANCH, BRANCH2])
      gh('api', '-X', 'DELETE', `repos/${REPO}/git/refs/heads/${b}`)
    try {
      rmSync(root, { recursive: true, force: true })
      cleaned.push(`temp dir ${root}`)
    } catch (e) {
      cleaned.push(`temp dir NOT removed: ${e.message}`)
    }
    note(`cleaned: ${cleaned.join('; ')}`)
  }, 180_000)

  test('1. happy round: claim, record, post one review, release, read', () => {
    expect(run(clone, 'claim', String(pr), '--owner', A).code).toBe(0)
    const rec = run(
      clone,
      'record',
      String(pr),
      '--owner',
      A,
      '--head',
      head,
      '--base',
      baseSha,
      '--findings',
      findingsFile([
        { path: file, line: 5, title: 't1' },
        { path: file, line: 10, title: 't2' },
        { path: file, line: 20, title: 't3' },
      ]),
    )
    expect(rec.code).toBe(0)
    expect(rec.json.ids.map((i) => i.id)).toEqual(['r1-1', 'r1-2', 'r1-3'])
    const review = {
      commit_id: head,
      event: 'COMMENT',
      body: `Summary: three findings.\n\n<!-- pr-review: head=${head} base=${baseSha} actor=${me} -->`,
      comments: [5, 10, 20].map((line, i) => ({
        path: file,
        line,
        side: 'RIGHT',
        body: `**Correctness:** t${i + 1}\n\nProblem ${i + 1}.\n\n<sub>e2e</sub>\n<!-- pr-review: finding=r1-${i + 1} -->`,
      })),
    }
    const post = sh('gh', ['api', `repos/${REPO}/pulls/${pr}/reviews`, '--input', '-'], {
      input: JSON.stringify(review),
    })
    expect(post.code).toBe(0)
    expect(run(clone, 'release', String(pr), '--owner', A).json).toEqual({ released: true })
    const r = state()
    expect(r.code).toBe(0)
    expect(r.json.state.round).toBe(1)
    expect(r.json.state.findings.map((f) => f.id)).toEqual(['r1-1', 'r1-2', 'r1-3'])
    expect(r.json.state.claim).toBeNull()
    test1Ok = true
    note(
      'proved: claim -> record -> one real review with 3 inline comments -> release leaves round 1, r1-1..3, no claim',
    )
  })

  test('2. 422 on a line outside the diff; the same finding in the body succeeds (own PR)', () => {
    if (skipped()) return
    const pr2 = openPr(BRANCH2, '422')
    expect(run(clone, 'claim', String(pr2), '--owner', A).code).toBe(0)
    const rec = run(
      clone,
      'record',
      String(pr2),
      '--owner',
      A,
      '--head',
      head,
      '--base',
      baseSha,
      '--findings',
      findingsFile([{ path: file, line: 999, title: 'off the diff' }]),
    )
    expect(rec.json.ids[0].id).toBe('r1-1')
    const marker1 = `<!-- pr-review: head=${head} base=${baseSha} -->`
    const bad = sh('gh', ['api', `repos/${REPO}/pulls/${pr2}/reviews`, '--input', '-'], {
      input: JSON.stringify({
        commit_id: head,
        event: 'COMMENT',
        body: `x\n\n${marker1}`,
        comments: [
          { path: file, line: 999, side: 'RIGHT', body: 'off\n<!-- pr-review: finding=r1-1 -->' },
        ],
      }),
    })
    expect(bad.code).not.toBe(0)
    expect(`${bad.err}${bad.out}`).toMatch(/422|Unprocessable/i)
    expect(listComments(pr2)).toHaveLength(0) // nothing was posted
    const good = sh('gh', ['api', `repos/${REPO}/pulls/${pr2}/reviews`, '--input', '-'], {
      input: JSON.stringify({
        commit_id: head,
        event: 'COMMENT',
        body: `Summary.\n\n${file}:999 off the diff\n<!-- pr-review: finding=r1-1 -->\n\n${marker1}`,
      }),
    })
    expect(good.code).toBe(0)
    run(clone, 'release', String(pr2), '--owner', A)
    // The parser reads the body finding back from what GitHub returned.
    const rv = join(root, 'rv2.json')
    const cm = join(root, 'cm2.json')
    writeFileSync(rv, ghOk('api', '--paginate', `repos/${REPO}/pulls/${pr2}/reviews`))
    writeFileSync(cm, ghOk('api', '--paginate', `repos/${REPO}/pulls/${pr2}/comments`))
    const parsed = run(
      clone,
      'from-pr',
      String(pr2),
      '--reviews',
      rv,
      '--comments',
      cm,
      '--me',
      me,
      '--author',
      me,
    )
    expect(parsed.json.round).toBe(1)
    expect(parsed.json.findings[0]).toMatchObject({
      id: 'r1-1',
      path: file,
      line: 999,
      status: 'open',
    })
    note(
      `proved: line 999 is rejected with 422 and posts nothing; the body fallback posts and from-pr reads ${file}:999 back`,
    )
  })

  test('3. claim contention: B is refused until A releases', () => {
    if (skipped()) return
    const p = String(pr)
    expect(run(clone, 'claim', p, '--owner', A).code).toBe(0)
    expect(run(clone, 'claim', p, '--owner', B).code).toBe(4)
    expect(
      run(
        clone,
        'record',
        p,
        '--owner',
        B,
        '--head',
        head,
        '--base',
        baseSha,
        '--findings',
        findingsFile([]),
      ).code,
    ).toBe(4)
    expect(run(clone, 'release', p, '--owner', A).code).toBe(0)
    expect(run(clone, 'claim', p, '--owner', B).code).toBe(0)
    expect(run(clone, 'release', p, '--owner', B).code).toBe(0)
    expect(state().json.state.round).toBe(1) // the refused record changed nothing
    note('proved: foreign claim -> exit 4 for claim and record; release then claim by B -> 0')
  })

  test('4. two processes claim at once: exactly one wins', async () => {
    if (skipped()) return
    const a = scratchRepo(true)
    const b = scratchRepo(true)
    const [ra, rb] = await Promise.all([
      runAsync(a, 'claim', String(pr), '--owner', A),
      runAsync(b, 'claim', String(pr), '--owner', B),
    ])
    const codes = [ra.code, rb.code].sort()
    note(`concurrent claim exit codes: ${ra.code} (A), ${rb.code} (B)`)
    expect(codes[0]).toBe(0)
    expect([3, 4]).toContain(codes[1])
    const winner = ra.code === 0 ? A : B
    expect(state().json.state.claim.owner).toBe(winner)
    expect(run(clone, 'release', String(pr), '--owner', winner).code).toBe(0)
    note(
      `proved: against real GitHub exactly one concurrent claimant won (${winner}); the loser got ${codes[1]}`,
    )
  })

  test('5. thread answers: declined and fixed replies, then answer', () => {
    if (skipped()) return
    const p = String(pr)
    const byId = Object.fromEntries(
      listComments()
        .filter(marker)
        .map((c) => [marker(c), c]),
    )
    const reply = (c, body) =>
      ghOk('api', `repos/${REPO}/pulls/${pr}/comments/${c.id}/replies`, '-f', `body=${body}`)
    reply(byId['r1-1'], 'declined: not worth it')
    reply(byId['r1-2'], `fixed in ${head}`)
    expect(
      run(clone, 'answer', p, '--id', 'r1-1', '--status', 'declined', '--reason', 'not worth it')
        .code,
    ).toBe(0)
    expect(
      run(clone, 'answer', p, '--id', 'r1-2', '--status', 'fixed', '--fixed-in', head).code,
    ).toBe(0)
    const f = state().json.state.findings
    expect(f[0]).toMatchObject({ status: 'declined', reason: 'not worth it' })
    expect(f[1]).toMatchObject({ status: 'fixed', fixedIn: head })
    expect(f[2].status).toBe('open')
    note(
      'proved: real thread replies posted as the PR author, and answer records declined/fixed on the ref',
    )
  })

  const fetchPrJson = (n, tag) => {
    const rv = join(root, `reviews-${tag}.json`)
    const cm = join(root, `comments-${tag}.json`)
    writeFileSync(rv, ghOk('api', '--paginate', `repos/${REPO}/pulls/${n}/reviews`))
    writeFileSync(cm, ghOk('api', '--paginate', `repos/${REPO}/pulls/${n}/comments`))
    return { rv, cm }
  }
  const rebuildFromPr = (tag) => {
    const { rv, cm } = fetchPrJson(pr, tag)
    const out = join(root, `from-pr-${tag}.json`)
    const w = run(
      clone,
      'from-pr',
      String(pr),
      '--reviews',
      rv,
      '--comments',
      cm,
      '--me',
      me,
      '--author',
      me,
      '--out',
      out,
    )
    expect(w.code).toBe(0)
    return { w, rb: run(clone, 'rebuild', String(pr), '--from', out) }
  }
  const strip = (s) =>
    s.findings.map(({ id, path, line, title, status, reason, fixedIn }) => ({
      id,
      path,
      line,
      title,
      status,
      reason,
      fixedIn,
    }))

  test('6. rebuild from the PR after the live ref is deleted', () => {
    if (skipped()) return
    const before = state().json.state
    git(clone, 'push', '-q', 'origin', `:refs/pr-review/${pr}`)
    git(clone, 'update-ref', '-d', `refs/pr-review/${pr}`)
    expect(state().json).toEqual({ exists: false })
    const { rb } = rebuildFromPr('6')
    expect(rb.code).toBe(0)
    const after = state().json.state
    expect(after.round).toBe(1)
    expect(after.head).toBe(head)
    expect(after.base).toBe(baseSha)
    expect(strip(after)).toEqual(strip(before))
    note(
      'proved: deleting the ref and running from-pr + rebuild restores ids, statuses, reasons, fixedIn, paths, lines, round 1',
    )
  })

  test('7. a corrupt ref reads as exit 1 and from-pr + rebuild repairs it', () => {
    if (skipped()) return
    const bad = sh('git', ['hash-object', '-w', '--stdin'], { cwd: clone, input: '{not json' }).out
    const tree = sh('git', ['mktree'], {
      cwd: clone,
      input: `100644 blob ${bad}\tstate.json\n`,
    }).out
    const commit = sh('git', ['commit-tree', tree, '-m', 'corrupt'], {
      cwd: clone,
      env: {
        ...ENV,
        GIT_AUTHOR_NAME: 'x',
        GIT_AUTHOR_EMAIL: 'x@x',
        GIT_COMMITTER_NAME: 'x',
        GIT_COMMITTER_EMAIL: 'x@x',
      },
    }).out
    git(clone, 'push', '-q', '--force', 'origin', `${commit}:refs/pr-review/${pr}`)
    const r = state()
    expect(r.code).toBe(1)
    expect(r.json.error).toMatch(/corrupt/)
    const { rb } = rebuildFromPr('7')
    expect(rb.code).toBe(0)
    const ok = state()
    expect(ok.code).toBe(0)
    expect(ok.json.state.findings).toHaveLength(3)
    note(
      'proved: a pushed `{not json` state gives exit 1 "corrupt state"; from-pr + rebuild repairs it',
    )
  })

  test('8. cross-repo remote: a bare scratch repo with --remote <url>', () => {
    if (skipped()) return
    const lone = scratchRepo(false)
    const r = run(lone, 'read', String(pr), '--remote', URL)
    expect(r.code).toBe(0)
    expect(r.json.exists).toBe(true)
    expect(r.json.state.findings).toHaveLength(3)
    note('proved: with no origin at all, --remote <https url> reads the sandbox ref')
  })

  test('8b. no git repository at all: a non-git cwd with --remote <url> works', () => {
    if (skipped()) return
    const nogit = mkdtempSync(join(root, 'nogit-'))
    const r = run(nogit, 'read', String(pr), '--remote', URL)
    expect(r.code).toBe(0)
    expect(r.json.exists).toBe(true)
    const c = run(nogit, 'claim', String(pr), '--owner', A, '--remote', URL)
    expect(c.code).toBe(0)
    expect(run(nogit, 'release', String(pr), '--owner', A, '--remote', URL).code).toBe(0)
    note(
      'proved: from a directory that is not a git repository, --remote <https url> reads, claims and releases',
    )
  })

  test('9. round 2 after a new commit keeps earlier statuses', () => {
    if (skipped()) return
    const p = String(pr)
    writeFileSync(join(clone, file), fileBody('v2'))
    git(clone, 'commit', '-qam', 'e2e: second commit')
    const head2 = git(clone, 'rev-parse', 'HEAD')
    git(clone, 'push', '-q', 'origin', `${BRANCH}:refs/heads/${BRANCH}`)
    expect(run(clone, 'claim', p, '--owner', A).code).toBe(0)
    const rec = run(
      clone,
      'record',
      p,
      '--owner',
      A,
      '--head',
      head2,
      '--base',
      baseSha,
      '--findings',
      findingsFile([{ path: file, line: 3, title: 'new in round 2' }]),
    )
    expect(rec.code).toBe(0)
    expect(rec.json).toMatchObject({ round: 2, ids: [{ index: 0, id: 'r2-1' }] })
    run(clone, 'release', p, '--owner', A)
    const s = state().json.state
    expect(s.round).toBe(2)
    expect(s.head).toBe(head2)
    expect(s.findings.map((f) => [f.id, f.status])).toEqual([
      ['r1-1', 'declined'],
      ['r1-2', 'fixed'],
      ['r1-3', 'open'],
      ['r2-1', 'open'],
    ])
    note('proved: a second commit then record gives round 2, id r2-1, earlier statuses kept')
  })

  test('9b. from-pr on real GitHub comments: titles are cleaned, lines are the reviewed lines', () => {
    if (skipped()) return
    // After test 9 the file changed under the round-1 comments, so GitHub reports them outdated
    // (`line` null or moved); `original_line` is the line at the reviewed commit.
    const { rv, cm } = fetchPrJson(pr, '9b')
    const out = join(root, 'from-pr-9b.json')
    const w = run(
      clone,
      'from-pr',
      String(pr),
      '--reviews',
      rv,
      '--comments',
      cm,
      '--me',
      me,
      '--author',
      me,
      '--out',
      out,
    )
    expect(w.code).toBe(0)
    const parsed = JSON.parse(readFileSync(out, 'utf8'))
    const r1 = parsed.findings.filter((f) => f.id.startsWith('r1-'))
    expect(r1.map((f) => [f.title, f.line])).toEqual([
      ['t1', 5],
      ['t2', 10],
      ['t3', 20],
    ])
    // A rebuild over the live state keeps recorded titles and full fix shas, even when from-pr's
    // title is a long excerpt and a reply carried a short sha.
    const doctored = {
      ...parsed,
      findings: parsed.findings.map((f) => ({
        ...f,
        title: `LONG EXCERPT ${f.title}`,
        fixedIn: f.fixedIn ? f.fixedIn.slice(0, 7) : null,
      })),
    }
    const df = join(root, 'doctored-9b.json')
    writeFileSync(df, JSON.stringify(doctored))
    expect(run(clone, 'rebuild', String(pr), '--from', df).code).toBe(0)
    const kept = state().json.state.findings.filter((f) => f.id.startsWith('r1-'))
    expect(kept.map((f) => f.title)).toEqual(['t1', 't2', 't3'])
    expect(kept.find((f) => f.id === 'r1-2').fixedIn).toBe(head)
    note('proved: rebuild kept the recorded short titles and the full fixedIn sha')
    note(
      'proved: "**Correctness:** t1" became title "t1", and lines stay 5/10/20 although the file changed afterwards',
    )
  })

  test('10. closed PR: archive moves the ref; archiving again is a no-op', () => {
    if (skipped()) return
    const p = String(pr)
    ghOk('pr', 'close', p, '--repo', REPO)
    const a = run(clone, 'archive', p)
    expect(a.code).toBe(0)
    expect(a.json.archived).toBe(true)
    expect(state().json).toEqual({ exists: false })
    const ls = sh('git', [
      'ls-remote',
      URL,
      `refs/pr-review/${p}`,
      `refs/pr-review/archive/${p}`,
    ]).out
    expect(ls).toContain(`refs/pr-review/archive/${p}`)
    expect(ls).not.toMatch(new RegExp(`refs/pr-review/${p}$`, 'm'))
    const again = run(clone, 'archive', p)
    expect(again.code).toBe(0)
    expect(again.json).toEqual({ archived: false, reason: 'no live state' })
    note(
      'proved: archive on a closed PR moves the live ref to refs/pr-review/archive/<n>; a second archive exits 0 archived:false',
    )
  })
})
