---
description: Propose one solution as a parley page that ends in a decision, with a recommended answer for each trade-off the reviewer must ratify. Use when the reader must decide.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Write
  - Bash
---

# /[[discuss]]

Usage:

- /[[discuss]] `<domain> <one sentence: the change>` proposes it against the repo.
- /[[discuss]] `sql <sentence> --base <schema doc id>` proposes a database change
  against a schema document.

Scope: one problem to one document with questions. Not in scope: explaining what exists
(/[[explain]]), applying the solution, or serving the page
(the `parley` skill of the parley plugin).

Check, serve and answers follow [[parley-handoff]], which also says what to do if parley cannot run.

Inputs: the domain, the problem or change in a sentence, the domain note `references/domains/<domain>.md`
beside this skill, and what the repo says about the current state. Output:
`docs/parley/<id>.json`, checked and served, with at least one
question.

## What a proposal is

- A `prose` block first that names the problem and the constraint.
- The solution as the blocks the domain note asks for, each node with `summary`, `detail`,
  `risk` and a `warning` wherever a step depends on something outside the document.
- Explanation of what exists is welcome between the solution blocks; write those blocks by the
  /[[explain]] domain note.
- A question for every trade-off the solution makes, `about` the node it concerns, with
  `recommended` set. The page refuses Approved until every question is answered.

```mermaid
flowchart TD
  S1[1 · read the domain note and the current state] --> S2[2 · write the solution nodes]
  S2 --> S3{3 · any node the domain note calls unsafe?}
  S3 -- yes --> S4[4 · split it as the domain note says] --> S2
  S3 -- no --> S5[5 · group, write the questions]
  S5 --> S6[6 · check and serve]
  S6 --> S7{7 · changes requested?}
  S7 -- yes --> S2
```

## Steps

1. Read the domain note and the current state; restate the change as the problem it fixes. If
   the domain has no note, say so, suggest one, and proceed on the block types alone.
2. Write the solution nodes in the order they run, ids a word never a number, with the
   domain's fields.
3. For each node, apply the domain note's safety test.
4. If a node fails it, split it the way the domain note says and return to step 2.
5. Group the nodes as the domain note asks and write the questions, each with a
   recommendation.
6. Write `docs/parley/<id>.json`, then check, serve and give the link as
   [[parley-handoff]] says.
7. Answer each comment as it arrives, without waiting to be told. On the verdict read the
   answers as the hand-off says; on `changes-requested` return to step 2, keeping every node id;
   on `approved` stop.

## Grading

- Every trade-off has a question with a recommendation, and no question lacks an `about`.
- No node fails the domain note's safety test.
- The first block names the problem and the constraint.
- A rewrite keeps every node id.

## Test environment

`examples/sql/orders-change.json` beside the `parley` skill of the parley plugin is a reference
output. Propose "replace `orders.shipped` with a status enum" against `orders-schema` and compare.
`examples/sql/orders-design-review.json` shows explanation blocks inside a proposal.
