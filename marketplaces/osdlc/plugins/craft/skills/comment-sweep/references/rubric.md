# Rubric: what to delete, keep and tighten

Give this text to every sweep agent verbatim. A paraphrase is a different policy.

## Delete

- Restatement of the code beside it.
- History that is only provenance: "formerly", "moved from", bare PR numbers. Git holds it.
- Rationale for choosing one design over another, when a decision record already holds it.
- A second copy of prose that exists elsewhere. Open the surviving copy first.

## Keep: never delete, tighten at most

- A constraint, contract or invariant that the code does not state.
- A gotcha, or why the obvious alternative fails.
- A coupling between files: "this must match X or the build fails".
- A measured fact: a performance number, a limit, a pinned version and its reason.
- A statement about outside behaviour: an upstream bug, an operating system quirk.

## Tighten

Say the same fact in fewer words. If a comment is wrong, correct it, even when that makes it longer.

## When the history is the fact

Dropping history is right when it is provenance and wrong when it is the fact:

- Before, true: "Every handler moved verbatim out of `routes/backup.rs`."
- After, false: "is a verbatim copy of the one in `routes/backup.rs`."

The rewrite claims a second implementation that does not exist. Before you delete a past tense,
check what the present tense left behind says.

## Never touch

- Code, or a runtime string: an error message, a help line, a tool description.
- An example that is compiled or run as a test, such as a Rust doc test.
- Annotations on an exported symbol (`@param`, `{@link}`) when the docs are published.
- A tooling directive, or its place relative to the line below it.
- A block that a generator copies elsewhere.
