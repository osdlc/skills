---
description: "Find logic, contracts and config implemented more than once, and code in the wrong package, with adversarial agents that try to refute each finding. Use for duplication or modularization audits."
argument-hint: "[scope-path…] [--workdir .scan] [--max-rounds 5] [--min-copies 3]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - Agent
---

# /[[duplication-scan]]

Contents:

- **The rules that govern everything**: evidence, roles, naming and what may be written.
- **0 to 1**: scope, work directory and the map of the repository.
- **2 to 5**: the rounds of finding, attacking, judging and deciding whether to go on.
- **6 to 7**: the report, the pilot plan and the last checks.
- **Test environment**: a scratch repository to run it on.

Find every place the repository implements one thing more than once, or houses a module at the wrong
tier, and destroy every candidate that cannot survive a skeptical staff engineer. The output is a
decision document, not a list of grep hits.

Usage:

- /[[duplication-scan]] — scan the whole repository.
- /[[duplication-scan]] `packages apps/web` — restrict to those roots.
- `--workdir <dir>` — where all state lives (default `.scan/`).
- `--max-rounds <n>` — hard cap on adjudication rounds (default 5).
- `--min-copies <n>` — sites a finding needs before it can be accepted without a defect-echo
  (default 3).

Scope: finds, judges and reports. It never refactors; the pilot plan is for someone else to run. A
scan starts several agents per round. For one file or a diff, read the code instead.

Inputs: a git repository with its history. Outputs, in the work directory: `report.md`, a pilot plan
for the best finding, and the ledger behind them.

Reference material, loaded on demand:

- [[schema]]: the finding and objection schemas, the charter shape, the Adversary checklist, the
  Arbiter rubric, the convergence criteria.
- [[prospector]], [[adversary]] and [[arbiter]]: the protocol each role reads in full. Give a
  subagent the absolute path of its file and of `schema.md`.
- `<skill-dir>/scripts/ledger.mjs`, called `<ledger>` below: keeps the ledger, with plain `node`.
  `<skill-dir>` is the folder that holds this note. Each command ends its output with
  `DUPLICATION-SCAN-LEDGER-OK cmd=<command> findings=<n> objections=<n>` and exits non-zero on bad
  input. An `unknown ids:` line names ids a charter cited that the ledger does not hold; treat them
  as that charter's error.

## The rules that govern everything

**Evidence or silence.** Every claim — a proposal or an objection — cites `path:line-range`, a
commit, a build-graph edge, or a command with its output. An assertion without a citation is struck,
whoever made it.

**Read the code; a name is a lead, never a finding.** Two functions called `formatCurrency` may be
unrelated; two called nothing alike may be identical.

**The burden of proof is on extraction.** Duplication is not a defect by itself; decoupling is a
real benefit. Copies that differ because two products need different behaviour are variation, and
merging them creates a conditional mess.

**Separate contexts for opposing roles.** A Prospector and the Adversary that attacks its findings
never share a context window: the Adversary receives the written finding and the repository, and
re-derives the evidence itself. One agent never plays both roles.

**Name the concept.** A proposal targets a named package or module (`atomic-write`, `retry-policy`,
`job-status`), never a `shared`, `common`, `utils`, or `core` bucket.

**Consult settled ground first.** A candidate that restates a recorded decision or an open issue is
not a finding; dismiss it and cite the id.

**Read-only on the source tree.** Write only under the work directory. Take no branch, stash, build,
or test action. Three exceptions, each after asking the user: the unshallow fetch in step 0, running
a clone detector that is not installed, and moving the documents in step 6.

## Map

```mermaid
flowchart TD
  S0[0 · scope, work directory] --> S1[1 · map the repository] --> S2[2 · prospect]
  S2 --> S3[3 · attack] --> S4[4 · adjudicate] --> S5{5 · quiet rounds or cap?}
  S5 -- no --> S2
  S5 -- yes --> S6[6 · report and pilot plan] --> S7[7 · verify]
```

## 0. Resolve scope and open the work directory

1. Read the arguments; record `WORKDIR`, `MAX_ROUNDS`, `MIN_COPIES`, and the scope roots (default:
   the whole repository).
2. Initialise the ledger:

   ```text
   node <ledger> init \
     --workdir <WORKDIR> --param MAX_ROUNDS=<n> --param MIN_COPIES=<n>
   ```

   If it answers that the ledger exists, an earlier scan left it. Read its `status` and ask the user
   whether to resume it or use a fresh `--workdir`; never delete it. When the work directory is
   inside the repository, add it to `.git/info/exclude`.

3. Unshallow the history when the clone is shallow (`git rev-parse --is-shallow-repository`);
   co-change and defect-echo evidence needs it.

## 1. Cartography (round 0)

Produce `<WORKDIR>/map.md` before any candidate exists. Do this yourself with tools, or delegate one
`cartographer` charter (charter shape in `schema.md`). The map carries, with the commands that
produced each table:

1. **Topology** — products, packages, apps; which deploy independently; release cadence and any
   publish channel.
2. **Dependency graph** — package→package edges from every manifest (`package.json`, `Cargo.toml`,
   `go.mod`, `pyproject.toml`, workspace files); include semver-range edges between in-repo
   packages; flag cycles and packages with exactly one or zero consumers.
3. **Ownership** — CODEOWNERS, or `git shortlog -sn` per directory; when the repository has one
   author, say so and evaluate ownership by subtree.
4. **Volatility** — commits, authors, and lines changed per directory over the history window; note
   directory moves, because co-change counts must follow renames.
5. **Boundaries that already leak** — deep relative imports that resolve outside their own package
   root, copied configuration, duplicated CI steps.
6. **Exclusions** — generated code, vendored code, fixtures, migrations, large data sets, and any
   tree a decision already marks for deletion — with the reason.
7. **Settled ground** — the decision records, design docs and issues that already adjudicate a
   consolidation, so later rounds cite them instead of re-arguing.

Run a clone detector where one exists for the language — `jscpd --min-tokens 60`, or PMD CPD's
equivalent — and save its pairs under `<WORKDIR>/data/` as leads only.

## 2. Prospect (expand)

1. Split the scope by natural seam — language, product, package, layer — into at most six
   `prospector` charters, and dispatch them concurrently in one message. Each charter names its
   scope, its single question, the leads from the clone detector and the map, and `depth_remaining`.
2. Point every Prospector at `prospector.md` and `map.md`; it writes
   `<WORKDIR>/rounds/r<N>/<charter_id>.json` and returns a summary only.
3. Spot-check at least one cited line range per returned finding before merging; you own a child's
   error once you forward it.
4. Fold findings that two charters reached from different sides, then assign ledger ids:

   ```text
   node <ledger> merge-findings \
     --workdir <WORKDIR> --round <N> [--fold <secondary-id>=<primary-id>]... <charter.json>...
   ```

In round 1 cast wide. In later rounds work the coverage gaps each charter reported as `not_reached`,
the evidence questions the Arbiter named for contested findings, and — when the previous round's
calibration was above one third — a tightened threshold: at least `MIN_COPIES` sites or a cited
defect-echo, the target's own docs read before naming it, the seam costed rather than the call
sites.

## 3. Attack (falsify)

1. Slice the open findings (`proposed` and `contested`) by cluster into at most six `adversary`
   charters; give each only its slice of the ledger and the repository — never a Prospector's
   charter file.
2. Point every Adversary at `adversary.md`; it runs the full checklist in `schema.md`, files
   objections with evidence, and returns a `survived` entry with a `tried` list for every finding it
   failed to falsify.
3. From round 2 on, also dispatch a re-attack of every `accepted` finding in its amended form, and
   require the Adversary to file self-refutations of its own earlier objections when new evidence
   contradicts them.
4. Merge:

   ```text
   node <ledger> merge-objections \
     --workdir <WORKDIR> --round <N> <adversary.json>...
   ```

## 4. Adjudicate

1. Dispatch `arbiter` charters over the same slices; an Arbiter authored neither side and opens the
   repository only for a disputed fact.
2. Point each at `arbiter.md`; it sets a verdict per finding from the rubric, a disposition per
   objection, `rank_inputs` (benefit, confidence, cost), the round delta, gaps for the next round,
   and the Prospector calibration.
3. Apply and read the convergence checklist:

   ```text
   node <ledger> apply-verdicts \
     --workdir <WORKDIR> --round <N> <arbiter.json>...
   node <ledger> status \
     --workdir <WORKDIR> --round <N>
   ```

4. Append the round to `<WORKDIR>/round-log.md`: charters issued, delta, objections sustained and
   overruled, and the convergence decision with its reason.

## 5. Decide whether to continue

`status` reports whether one round was quiet: no new finding above confidence 0.5, no status change,
no new fatal or material objection, every finding terminal, and a failed-falsification report on
every accepted finding in its final form. Count the quiet rounds in `round-log.md`.

- **Exit** after two quiet rounds in a row.
- **Continue** while an objection is unresolved, a verdict changed, or a listed product, package or
  language has no Prospector yet.
- **Tighten** the Prospector and run again when calibration is above one third.
- **Mark `contested`** a point where two rounds in a row bring the same objections and no new
  evidence.
- **Narrow** late rounds to what is new: amended acceptances, fold-ins that no Adversary attacked, a
  single Arbiter confirmation.
- **Stop** at `MAX_ROUNDS`, and list each non-terminal finding with what would settle it. Never
  promote unfinished work to `accepted` to close the loop.

## 6. Write the deliverables

1. `<WORKDIR>/report.md`, in this order:
   - Summary: how many findings were generated and survived, and the case in total.
   - Accepted, ranked by benefit × confidence ÷ cost: each with its API surface, consumers,
     dependency edges, migration steps, owner and the objections that it survived.
   - Contested, with both cases word for word. Deferred, with the question a human must answer.
     Rejected, with a one-line reason.
   - What was scanned, excluded and not reached, and where the analysis is weakest.

   Start from:

   ```text
   node <ledger> report-tables \
     --workdir <WORKDIR>
   ```

2. `<WORKDIR>/pilot-<id>.md` — for the single highest-ranked accepted finding only: a numbered
   one-PR migration plan a developer can execute, with preconditions, exact edits by file, the
   validation commands, a byte-identity or behaviour check, risks and rollback, and a PR description
   draft. Delegate it to a `specialist` charter that reads the finding and the target's API.
3. Put `report.md`, `round-log.md`, `map.md` and `pilot-<id>.md` where the repository keeps analysis
   documents, and commit them only when the user asks. `ledger.json`, `rounds/` and `data/` are run
   state: keep them out of git.

## 7. Verify before reporting

1. `status` reports zero `proposed` findings and zero unresolved fatal or material objections. The
   exit clause is the reason in the last entry of `round-log.md`.
2. Every accepted finding in `report.md` cites at least `MIN_COPIES` sites or a defect-echo commit,
   names a concept target, and carries a countable migration cost.
3. Every deferred finding states its human question; every rejected finding states its reason.
4. `git status --porcelain` shows changes only under `<WORKDIR>` and the decision documents.

Emit exactly one terminal marker:

- `DUPLICATION-SCAN-DONE workdir=<dir> rounds=<n> accepted=<a> rejected=<r> deferred=<d> contested=<c> exit=<clause>`
- `DUPLICATION-SCAN-STOPPED workdir=<dir> rounds=<n> reason=max-rounds non_terminal=<ids>`
- `DUPLICATION-SCAN-ERROR reason="..."`

## Test environment

A scratch repository with three packages. Two hold a copy of one retry helper, and one of the copies
had a bug fixed in a later commit. The third has a function of the same name that does something
else. The scan accepts the copies, cites the fix as the defect-echo, and does not count the third.
