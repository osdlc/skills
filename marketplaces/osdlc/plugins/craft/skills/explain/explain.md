---
description: Explain one thing as a parley walkthrough with numbered nodes anchored to the text and no questions. Use when the reader needs to understand, not decide.
allowed-tools:
  - Read
  - Grep
  - Glob
  - Write
  - Bash
---

# /[[explain]]

Usage:

- /[[explain]] `<domain> <subject>` explains the subject: a file, a query, a schema source.
- /[[explain]] `sql <query file>` walks a query in execution order.
- /[[explain]] `sql <ddl, migrations dir or dump>` describes the database it defines.

Scope: one subject to one document with no questions. Not in scope: proposing a change
(/[[discuss]]), running the thing explained, or serving the page
(the `parley` skill of the parley plugin).

Check, serve and answers follow [[parley-handoff]], which also says what to do if parley cannot run.

Inputs: the domain, the subject, and the domain note `references/domains/<domain>.md` beside this skill.
Output: `docs/parley/<id>.json`, checked and served, with no `questions`.

## What an explanation is

- Blocks from the domain note, in reading order; a `prose` block first when the subject needs
  framing.
- Every node anchored to the exact text it explains (a `TextQuoteSelector`) and, when the
  subject lives in the repo, carrying `source` so the page links to the lines.
- `summary` in one line and `detail` in two to four short paragraphs per node.
- A `warning` for every silent-failure case the reader could miss.
- No questions. Where the subject embeds a choice, say so in the node's detail; a decision is
  /[[discuss]].

## Steps

1. Read the domain note and the subject; name the dialect or language. If the domain has no note,
   say so, suggest one, and proceed on the block types alone
   (the `parley` skill of the parley plugin).
2. List the nodes in the order the domain note asks for and give each a stable id, a word
   never a number.
3. For each node write the anchor, title, summary, detail and warnings, and the domain's extra
   fields.
4. Write `docs/parley/<id>.json`, `id` being the kebab-case title. Check it, serve it and give
   the link as [[parley-handoff]] says.
5. Answer each comment as it arrives, without waiting to be told.

## Grading

- Every anchor resolves and the nodes read in the domain note's order.
- Every node's detail says more than its summary.
- The document has no `questions`.
- A rewrite keeps every node id.

## Test environment

`examples/sql/orders-query-explained.json` and `examples/sql/orders-schema.json` beside
the `parley` skill of the parley plugin are reference outputs. Explain their subjects from
scratch and compare.
