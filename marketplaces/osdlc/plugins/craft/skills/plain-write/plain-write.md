---
description: |
  Rewrite prose in simplified technical language: the ASD-STE100 (Simplified Technical English)
  writing rules, with the terms defined by the project and its dependencies allowed as technical
  names, then an accuracy review against the original. Use on all narrative prose, such as task
  documents, PR summaries, plans and docs, or when asked to "simplify", "make plain" or "STE" a
  text.
argument-hint: "<path|pr>..."
allowed-tools:
  - Read
  - Grep
  - Edit
  - Bash
---

# /[[plain-write]]

Scope: wording only. Keep every fact, link, ID, code span, number, frontmatter field and checkbox
state. Do not change what the text decides or requires.

## Rules

From ASD-STE100, in short:

1. Write one topic in each paragraph, with not more than six sentences.
2. Write an instruction as a command, one instruction in each sentence, not more than 20 words.
3. Write a description in not more than 25 words for each sentence.
4. Use the active voice and simple tenses: present, past, future.
5. Use one word for one meaning, and the common meaning of that word: "use", not "leverage".
6. Do not put more than three nouns in a row. Keep the articles "the" and "a".
7. Put a condition before its instruction: "If the check fails, run the fix."
8. Use a numbered list for steps.

## Markdown for readability

Use Markdown structure where it makes the text easier to scan:

- Put a long series in a list, not in a sentence: four or more items, or three items that are
  each more than a few words. Do not join items with semicolons. A short series of single words
  can stay in the sentence.
- Use a bulleted list for items in no order.
- Use a numbered list for steps or ranked items.
- Use a checkbox list (`- [ ]`) for things to do or to verify, such as acceptance criteria.
- Use a table when each item has the same set of fields.
- Start a list item that has a label with the label in bold, such as `- **Scope:** …`.

## Allowed terms

STE allows project technical names. Use these without a definition:

- Terms the project defines in its own terms section: a glossary, a terms folder, or a Terms
  heading in its docs. In an sdlc project, `docs/glossary.md` and `docs/planning/terms/`.
- Terms defined by the packages the project depends on, in each package's own terms section.
- Names of the project's entity types, states and IDs, such as task, `open/ready`, `T-ABCD`.
- Names from code, in backticks: commands, paths, identifiers.

Look the terms up before you write. Use each term only in its defined meaning. Replace any other
specialist word with a common word, or define it once where it first occurs.

## Steps

1. Read the source. List its facts: each claim, number, name, link and condition.
2. Rewrite the prose to the rules. Do not change headings that other files link to.
3. Review for accuracy. Compare the rewrite with the fact list. Make sure that each fact is
   present and unchanged, that no new claim is added, and that each allowed term has its defined
   meaning. Fix each difference, then review again.
4. Write the result in place. In a PR body, keep attribution lines and generated blocks
   (`<!-- … -->`) as they are.
