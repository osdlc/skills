---
description: "Make one decision in the open: question and drivers, research, options with consequences, criteria first, a parley page the reviewer answers, and the recorded choice. Use when a choice constrains later work."
allowed-tools:
  - Read
  - Glob
  - Grep
  - Write
  - Edit
  - Bash
  - WebSearch
  - WebFetch
---

# /[[decision-make]]

Usage:

- /[[decision-make]] `<question>` makes one decision.
- /[[decision-make]] `<decision id> --revisit` reopens a recorded decision against new facts.

Scope: one decision, from question to recorded choice, including the research it rests on,
done through /[[research]]. Not in scope: implementing the choice.

Inputs: the question in one sentence, the drivers forcing it, and any research already done. Output:
a parley document `docs/parley/<id>.json` that holds the decision as typed blocks and one question
with a recommendation, then the reviewer's answer read back and written as a decision with context,
prior art, options, criteria, choice, consequences, and reopen conditions, ready to record.
the `parley` skill of the parley plugin owns the page, the server and the answers file; this
skill writes no page of its own.

## Steps

The parley commands are written `parley <command>`; run each as
`node <parley skill folder>/parley.mjs <command>` from the project root, as
the `parley` skill of the parley plugin says.

1. Write the question as a choice between concrete alternatives. Name the drivers that force
   it now and the standards or principles that bound it.
2. Check the recorded decisions for one that already answers it. If one does, stop and point
   at it, or switch to `--revisit`.
3. Research with /[[research]], reusing research already done when it still holds. Cover
   two things:
   - **Facts the choice rests on:** current behaviour, constraints and limits, each verified
     against code, docs or a run, or marked inferred.
   - **Prior art:** how existing tools, libraries, standards and this repo's own past decisions
     solve the same problem, and which distinct patterns they use. Prefer primary sources;
     record each with its URL or path and the date read.

   Write a Prior art section: one row per system or pattern, what it does, and whether you
   adopt it, borrow from it or reject it, with the reason. When nothing applies, keep the section
   and write `None found:` with why.
4. Write the criteria before the options, each one measurable or at least checkable.
5. Write two to four options. Include at least one pattern found in step 3 that differs from
   your first idea, or say that none was found. For each option: what it is in one paragraph,
   what it costs, what it forecloses, and how it scores against each criterion.
6. Put the decision on a parley page. Find block fields with `parley block <type>`, never from
   memory.
   - `parley new <id>` writes the document. Its `prose` block states the question, the drivers
     and the facts, each marked verified or inferred.
   - Add a `prose` block for Prior art with `parley add <id> --in <id> --from -` (the block as JSON
     on stdin): one paragraph per system or pattern, with its source, date read and verdict (adopt,
     borrow or reject).
   - Add one `question` block with a `single` question whose options are the options from
     step 5. Put each option's cost and foreclosure in its `detail`. Set `recommended` to your
     choice and give the reason in that option's `detail`. `parley add` fails when `recommended`
     names no option.
   - Add a `tradeoffs` block with the criteria from step 4 and a score per option and criterion.
     Its `question` field names that question. Place it before the question block, with
     `parley add <id> --in <id> --before <question block id> --from -`, so the criteria come
     first.
   - Add a second, `text` question for what would reopen the choice, with your proposal in its
     `prompt`.
7. Run the parley loop from the `parley` skill of the parley plugin:
   `parley check docs/parley/<id>.json` until it is clean, `parley serve`,
   `parley answers <id> --wait` as a background listener, then `parley open <id>` and give the link.
   Reply to each comment with `parley answers <id> --reply <thread id> --text "<reply>"`. On a
   revision keep every id.
8. On the verdict, run `parley answers <id> --mark-read`. Choose the option the reviewer picked,
   even when it differs from your recommendation, and say why the others lost in one line each.
   If the verdict is `changes-requested`, revise the document and return to step 7.
9. Write the decision record from the digest: the question, drivers, facts, Prior art, criteria,
   options, choice, the reopen conditions the reviewer settled, and the consequences. The
   consequences name what changes now, what work it creates, and which entities it supersedes or
   amends. Stop the server with `parley stop` only if this run started it; leave it running when
   `parley status` shows it serving other documents.

## Grading

- The question names concrete alternatives, and the drivers are entities or named pressures.
- Facts the choice rests on are marked verified or inferred.
- A Prior art section names the systems or patterns surveyed, each with a source and a
  verdict: adopt, borrow or reject.
- At least one option comes from prior art, or the decision says none was found.
- Every option has a cost, a foreclosure, and a score per criterion.
- The page passes `parley check`, and the options are the options of one `single` question with
  `recommended` set.
- The criteria appear in a `tradeoffs` block, before the options in the document.
- The record uses the reviewer's answer, and names what would reopen the choice.
- The consequences name the entities they touch.

## Test environment

A scratch corpus with one driver and one standard. Make a decision the standard constrains,
and confirm the standard appears in step 1 and rules out at least one option. Add one recorded
decision that solved a similar problem another way, and confirm it appears in Prior art.
`tests/decision-page.test.mjs` beside this note builds a sample page with the `parley` commands
and asserts it passes `parley check`.
