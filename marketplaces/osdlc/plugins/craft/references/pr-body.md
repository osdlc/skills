# PR body

Every pull request a skill opens or edits has one title and body format. A reader should learn what
the PR does, and why it is safe, without reading the diff.

## Skeleton

Every body has these parts, in this order. Omit a section that has nothing to say, except
`## Summary`.

1. **Title.** A plain statement of the change, such as `Fix three web-access bugs and release
   0.5.0`. Follow the project's own title rule when it has one, such as a conventional-commit
   prefix.
2. **`## Summary`.** One or two lines on what the PR does as a whole. Name a breaking change here.
   Then a numbered list, one item per change, in plain words. Each item says what was wrong or
   missing before, and what happens now. Start an item with a short bold sentence that states the
   result. Use nested bullets when one change has several parts.
3. **The kind's sections**, from the kind below.
4. **Caller sections.** Sections the caller asks for, in the order given. A skill that writes its
   own sections, such as a list of fixed findings, puts them here.
5. **`## Checks`**, when anything was run. Each command and its result. Say what a new test proves.
6. **`## References`**, last before any footer. Every link the PR relates to: issues, tasks, plans,
   decisions, source PRs and docs. One bullet each: a markdown link, then a few words on what it is
   and how it relates, such as "fixes", "ports", "implements" or "follows".
7. **Footers.** Machine footers and the signature, as [Attribution](#attribution) says.

Every PR or issue mention is a markdown link: write
`[#<n>](https://github.com/<owner>/<repo>/pull/<n>)`, never a bare `#<n>`.

To paste a body into a Jira ticket, convert it to Jira wiki markup with /[[pr-write]] `--jira`,
which runs the skill's `scripts/to-jira.mjs`.

## Kinds

A kind is a preset of sections for one sort of work. The caller names it. Otherwise infer it, and
say which kind was inferred:

- a `feat` branch prefix or commit type: **feature**;
- a `fix` branch prefix or commit type: **bug**;
- a diff that touches only planning or design docs (tasks, plans, decisions, backlog): **planning**;
- anything else: **general**.

| Kind | Sections, in order | Detail and example |
| --- | --- | --- |
| feature | What it does · AC · What changes for callers* · Why it is safe* · Other changes* | [[pr-body-feature]] |
| bug | Bug · Cause · Fix · AC · Other changes* | [[pr-body-bug]] |
| planning | Goal · Scope · AC · Open questions* | [[pr-body-planning]] |
| general | What changes for callers* · Why it is safe* · Other changes* | [[pr-body-general]] |

A section marked `*` appears only when it applies. Read the kind's file before writing.

## AC

Acceptance criteria (AC) are the tests that say the work is done. They go under `## AC`, always as
a markdown checkbox list.

- For feature and bug, `- [x]` means met and verified in this PR. `- [ ]` means not met; add a
  short reason on the line.
- For planning, every item is `- [ ]`.
- When the linked task, issue or plan has AC, use them. Keep their wording, and link the source in
  `## References`. Otherwise derive the AC from the change.

## Language

- Short sentences, one idea each.
- Plain words. Write "use", not "leverage"; "stop", not "terminate".
- Effect before mechanism. Say what a user or caller sees, then how the code does it.
- No metaphors, no decorative emphasis, no effusive words. Bold only the lead sentence of a summary
  item.
- Keep every fact. Shorter wording must not drop a change, a limit or a risk.
- Do not restate the diff file by file. Name a file or symbol only when the reader needs it.
- Explain a term before you use it, or do not use it.

## Project rules

Read the project's own PR rules first, from the first source that exists:

1. a guide path the caller passes;
2. the PR guide that the project's `CLAUDE.md` or `AGENTS.md` links, directly or through the docs
   index it links;
3. `.github/pull_request_template.md`;
4. none: the defaults above alone.

Project rules add to these defaults. When a project rule conflicts with a default, the project rule
wins.

## Attribution

A PR is the person's own unless the caller says the whole PR is agent work. Only then does the body
end with the agent-work signature, as [[agent-work-signature]] says. A skill that opens PRs on its
own, such as a fix sweep, says so in its instructions. A footer that must be the last line, such as
a lease footer, stays last. This format adds no other attribution line.
