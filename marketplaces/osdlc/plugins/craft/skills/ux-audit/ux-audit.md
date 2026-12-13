---
description: "Audit an app's UX as one parley review page: findings with severity, fix and real screenshots or video, carried forward by id. Use for \"audit the UX\" or before a UI release."
argument-hint: "<target: storybook dir or app URL> [scope] [earlier audit]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
---

# /[[ux-audit]]

Usage:

- /[[ux-audit]] `<target> [scope]` audits the target and serves the page.
- /[[ux-audit]] `<target> --from <earlier audit>` also re-checks that audit's findings.

Scope: one audit of one app, ending at the reviewer's rulings. Not in scope: fixing what it
finds (step 7 hands that on), and code review.

Inputs: the target (a Storybook, a running app URL, or both); the scope (areas or flows); any
earlier audit, design rules or decisions to carry forward. Output: one parley document
`docs/parley/<id>.json` with `"keep": true` and media under `docs/parley/x/<id>/`. The
document is the findings directory: a later audit reads it.

The shape follows a written audit's findings (`UX-NN`, a severity, the files, the issue and
the fix), with the evidence moved from file paths into captures on the page.

```mermaid
flowchart TD
  S1[1 · scope and prior art] --> S2[2 · capture]
  S2 --> S3[3 · evaluate]
  S3 --> S4[4 · write findings]
  S4 --> S5[5 · check, serve, wait]
  S5 --> P["the `parley` skill of the parley plugin"]
  P --> S6[6 · apply rulings]
  S6 --> S7[7 · hand fixes on]
```

## Steps

1. **Scope and prior art.** List the areas and flows, and re-check each earlier finding
   against the current code, keeping its id with status `fixed` or `open`
   ([findings](references/findings.md)). A breach of a design rule or decision you were given is
   a finding too.
2. **Capture** each screen, flow and motion issue as [capture](references/capture.md) says,
   with boxes from locators at capture time, never drawn by eye.
3. **Evaluate** each captured screen against [heuristics](references/heuristics.md), states
   included. Note each issue with its screen and element.
4. **Write findings:** one parley `finding` block per root cause, written as
   [findings](references/findings.md) says. Build the blocks in the capture script, so ids,
   sources and boxes come from what was captured.
5. **Check and serve.** Run `parley check <doc>` and fix what it reports, then
   `parley serve docs/parley` and give the reviewer the link. Act only after the reviewer
   submits, as the `parley` skill of the parley plugin describes.
6. **Apply rulings.** Reply to each comment. Commit the document and the files `parley kept
   <doc>` lists, nothing else; dropped and unset media stay uncommitted, and tell the reviewer
   about the unset ones.
7. **Hand the fixes on.** Name the findings that become tasks or pull requests and stop. Fixing
   is not part of the audit.

## Grading

- Does every finding have a `ref` that matches `UX-NN`, a severity of blocker, should or nice,
  and a status?
- Does every earlier finding appear once, with its id, as open or fixed?
- Does every finding carry evidence a reviewer can see, or say why none exists?
- Is each finding one root cause, with a concrete fix?
- Does `parley check` pass, and is `"keep": true` set?
- Were the dropped and unset media left out of the commit?
- Did the skill stop for the submit before applying any choice?

## Test environment

Make a scratch folder with a two-screen static HTML app that has a missing label, a low-contrast
button and an unreachable control, and a one-finding earlier audit JSON. Serve the app, run
/[[ux-audit]] `http://localhost:<port> --from <audit>`, and stop at step 5. Check the document
passes `parley check`, the earlier finding is carried, each seeded fault has a finding with a
boxed screenshot, and nothing under `docs/parley/x/` is staged.

Needs a the `parley` skill of the parley plugin with the `finding` block and the keep choice
([parley-cloud#68](https://github.com/sksizer/parley-cloud/pull/68),
[parley-cloud#69](https://github.com/sksizer/parley-cloud/pull/69)).
