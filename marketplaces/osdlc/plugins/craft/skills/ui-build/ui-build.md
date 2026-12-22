---
description: "Build or change UI from request to PR: reuse check, screenshots before and after, a story or test for every state, and fresh subagents that review it. Use for a new or changed web component or screen."
argument-hint: "<what to build or change>"
allowed-tools:
  - Agent
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - AskUserQuestion
---

# /[[ui-build]]

Usage:

- /[[ui-build]] `add a filter bar to the orders list`
- /[[ui-build]] `<issue link or path to an approved mock>`

Scope: one UI change, from the request to a PR with evidence. Not in scope: auditing a UI that you
are not changing, which is /[[ux-audit]], or backend work. For a native or terminal UI, use the
platform's own previews and snapshots, and drop the states and measures that it lacks.

Inputs: the request, and an approved mock when there is one. Outputs: the change with its stories or
tests, a set of screenshots, and a PR that shows them. [[rules]] holds what the result must meet;
read it before step 2.

You frame the change, dispatch, check and write the PR. Subagents survey, build, capture and review.
For a change to one small component, do steps 2 to 5 yourself. When it changes only copy, colour or
spacing, capture only the states it touches and send one fresh reviewer with all the lenses.

## Map

```mermaid
flowchart TD
  S1[1 · frame] --> S2[2 · capture before] --> S3[3 · search for reuse]
  S3 --> S4[4 · build with states] --> S5[5 · capture after, compare]
  S5 -- unexpected difference --> S4
  S5 --> S6{6 · reviewers clean?}
  S6 -- finding --> S4
  S6 -- yes --> G["/[[screenshot-gallery]]"] --> S7[7 · PR]
```

## Steps

1. Frame the change, on a new branch in a new worktree from the up-to-date default branch. Install
   the project's dependencies there.
   - Read the code it touches, the project's UI guide, and how the project shows and captures
     components: Storybook or similar, browser tests, or the running app.
   - Write one paragraph: what is true when this is done, and what stays out. Every later step
     checks against it.
   - List the parts that can be built on their own, and say whether the change's cost grows with
     data ([[rules#Performance]]).
2. Before any edit to UI code, write the capture script if the project has none, and capture every
   affected state on the unchanged code: light and dark when the UI has both, narrow when the layout
   responds. Measure it too when the cost grows with data. Skip what does not exist yet. Ask before
   you add a browser tool or a component workbench to the project.
3. Search for what exists before building: shared components, the design system, sibling features,
   and the mock's own component when the mock is code. For each part decide: reuse, extend, move to
   a shared place, or new. Keep the list of what you searched and decided for the PR.
4. Build each part with its states, as [[rules#States]] lists them.
   - For a new surface with an open design question, have two or three subagents each sketch a
     different direction. Show them with /[[screenshot-gallery]], and let the user pick.
   - Give each builder the paragraph from step 1 and the decision from step 3. Builders that run in
     parallel get separate worktrees.
   - Read each diff against the request. A report that says "done" is a claim.
5. Capture the same views again, the same way, and compare each with its "before" or with the mock.
   An unexpected difference goes back to step 4. When the project keeps visual baselines, update
   only the ones the change was meant to move.
6. When no builder is running, dispatch fresh read-only reviewers in parallel, one per lens in
   [[rules#Review lenses]], and Performance alone after them. Send each finding back to step 4 and
   run that lens again. A finding that you do not fix goes in the PR as a known limit. Then run the
   project's own checks yourself.
7. Build the set's page with /[[screenshot-gallery]], then open the PR by the project's own rules.
   It says: what changed; what was searched and reused; the before and after images, and mock and
   built when there is a mock; the measurements or why none were needed; the checks that ran; and
   the known limits. [[rules#Images in a pull request]] says where the images go and how to link
   them. Open the PR and confirm that they load.

For more than about six independent parts, run steps 3 to 6 per part, each in its own worktree and
with no more parts at once than the session allows, but without Performance. Merge them into the
change's branch, review and measure the whole once more, and remove the worktrees.

## Grading

- The PR names what was searched and why each new component is new.
- Every state in [[rules#States]] that applies can be opened on its own and has an image.
- Before and after images show the same data, size and theme.
- Every reviewer finding is fixed or listed as a known limit, and no reviewer built what it
  reviewed.
- When there is a mock, every remaining difference is intended and says why.

## Test environment

A scratch web app with one list component and a shared button. Ask for a delete action on each row.
The result reuses the shared button, covers the empty, error and long-text states, and has matching
before and after images. Without a remote, stop before the push and write the PR's text to a file.
