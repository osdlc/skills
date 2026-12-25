---
description: Review one skill or a whole plugin against the skill-author checks and each other, and recommend what to tighten, merge, split, rename or retire. Read-only unless --fix.
allowed-tools:
  - Read
  - Glob
  - Grep
---

# /[[skill-review]]

Usage:

- /[[skill-review]] `<plugin>` reviews every skill in a plugin.
- /[[skill-review]] `<path to a skill .md>` reviews one skill.
- /[[skill-review]] `<plugin> --fix` also runs /[[skill-author]] on each skill the report marks.

Scope: the text of skills, judged one by one and as a set. Not in scope: rewriting a skill
(/[[skill-author]] does that), harness packaging, or running the skills.

Inputs: a plugin or one skill path. Output: a report with one section per skill and one for the
set, every finding carrying a line and one recommendation.

## What it looks for

Per skill, the /[[skill-author]] grading checks, plus:

- **Drift.** The description promises something the steps do not do, or the reverse.
- **Dead references.** A file, command or skill the text names that no longer exists.

Across the set:

- **Overlap.** Two skills whose scope lines name one process. Recommend a merge.
- **Two processes.** More than about twelve steps or map nodes. Recommend a split.
- **Orphans.** A skill nothing calls and no note documents. Recommend retire or document.
- **Vocabulary.** One thing named two ways across skills. Recommend the one name.
- **Names.** A skill whose name does not say its process, or whose name another plugin in the
  same marketplace also uses. Recommend a rename.

```mermaid
flowchart TD
  S1[1 · list the skills] --> S2[2 · grade each skill]
  S2 --> S3[3 · compare the set]
  S3 --> S4[4 · write the report]
  S4 --> S5{5 · --fix?}
  S5 -- yes --> A["`skill-author` per marked skill"] --> D([done])
  S5 -- no --> D
```

## Steps

1. List the skills in scope: `<plugin>/skills/<name>/<name>.md`, or the one path given. List
   the skill names of the marketplace's other plugins too, for the names check.
2. Read each skill and grade it against the checks above. Record every failed check as a
   finding with its line.
3. Read the set: every scope line, every call and every name. Record overlap, two-process,
   orphan, vocabulary and name findings.
4. Write the report in the shape below, one recommendation per finding: tighten, map, merge,
   split, rename, retire or document. A skill with no finding is listed as clean.
5. With `--fix`, run /[[skill-author]] `<path>` for each skill marked tighten or map, then grade
   it again and update its section. Merge, split, rename, retire and document are left for a
   human.

## Report

```markdown
## <skill>
- <check> — line <n>: <recommendation>

## The set
- merge: <a> + <b> — <one process they share>
- rename: <d> → <new name> — <why the old name misleads or collides>
- retire: <c> — nothing calls it
```

## Grading

- Every finding cites a line, and has exactly one recommendation.
- Every check comes from /[[skill-author]] or from the list above.
- Every skill in scope appears in the report, clean ones included.
- `--fix` changes only the skills the report marked.

## Test environment

A scratch vault with two skills: one whose scope line matches the other's, and one carrying a
literal `/plugin:name`. Expect a merge finding for the set and a literal-call finding on the
line. With `--fix`, expect the literal fixed and the merge left for a human.
