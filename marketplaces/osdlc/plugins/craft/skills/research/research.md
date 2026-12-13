---
description: Answer one question with sourced findings in a time box, searching the repo before the web, and end with findings, open points and a recommendation. Use when a decision or capability needs facts first.
allowed-tools:
  - Read
  - Glob
  - Grep
  - WebSearch
  - WebFetch
  - Write
---

# /[[research]]

Usage:

- /[[research]] `<question>` researches one question with a default time box of one session.
- /[[research]] `<question> --sources repo` stays inside the repo.

Scope: one question, answered with cited findings. Not in scope: deciding (that is the
`decision-make` skill), or building anything.

Inputs: the question in one sentence, the time box, and the output format. Output: a research
note with the question, the sources, the findings, the open points, and one recommendation.

## Output formats

- **Note:** one Markdown note. The default.
- **Claims corpus:** records in a [corpus-schema](https://github.com/osdlc/osdlc/blob/main/packages/conformance/corpus-schema/SPEC.md)
  corpus that uses the claims profile,
  [`@osdlc/corpus-profile-claims`](https://github.com/osdlc/osdlc/tree/main/packages/profiles/claims#readme).
  Write each source as a `documents` record, the way you searched as a `methods` record, what
  each source said or each run found as a `study-results` record, and each finding as a
  `statements` record whose evidence lines link its study results. A verified finding cites a
  result you read or ran. Give an inferred finding `strength: weak`. Put the question, the open
  points and the recommendation in a note beside the records. Use the corpus the repo already
  has, or make one as the profile's README describes.

## Steps

1. Ask the user which output format to use, unless the request names one. Ask once.
2. Rewrite the question until it has one answerable subject. Write down what would count as
   answered.
3. Search the repo first: decisions, standards, references, notes, and code. Record each hit as
   a source with one line on what it settles or rules out.
4. Search outside only for what the repo could not answer. Prefer primary sources: specs,
   source code, official docs. Record the URL and the date read.
5. Write the findings as short statements, each pointing at its source. Mark a finding
   verified when you read or ran it, inferred when you did not.
6. List what stays open and what it would take to close it.
7. Give one recommendation in two sentences, and stop when the time box ends even if points
   stay open.
8. For a claims corpus, validate it: `npx --yes @osdlc/corpus-schema@^0.9.0 validate <corpus>`. Fix
   each error.

## Grading

- The question is one sentence and says what counts as answered.
- Every finding points at a source, and every source says what it settled.
- Verified and inferred findings are marked apart.
- The note ends with open points and exactly one recommendation.
- The time box was kept.
- A claims corpus validates, and each statement links the study results it rests on.

## Test environment

A scratch repo with two decisions that disagree on a point. Ask the question that exposes the
disagreement, with a short time box, and check that both decisions appear as sources and the
open point names the disagreement.
