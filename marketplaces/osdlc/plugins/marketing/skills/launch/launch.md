---
description: "Plan and draft a product launch: name check, advantages, channels, voice, comparison, site outline, slides and first posts, each approved by the owner. Use to announce, launch or market a product."
argument-hint: "plan | draft <deliverable> [folder] | status [folder]"
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Grep
  - Bash
  - WebSearch
  - WebFetch
  - AskUserQuestion
---

# /[[launch]]

Usage:

- /[[launch]] `plan` sets up a private folder with one file per deliverable.
- /[[launch]] `draft <deliverable>` drafts one and asks the owner to review it: `name`, `questions`,
  `advantages`, `channels`, `voice`, `comparison`, `site-outline`, `slides` or `posts`.
- /[[launch]] `status` says what each deliverable's state is and what is ready next.
- Add the folder's path to `draft` or `status` when it is not `docs/marketing/`.

Scope: the material a launch needs before anything goes public. Not in scope: posting, joining a
community, sending a message, buying a domain or building the site. Those are the owner's actions.

Inputs: the product's repository and its owner's answers. Output: a folder of nine reviewed drafts.

[[method]] holds, for each deliverable, its inputs, its file, how to draft it and its acceptance
criteria. The blank files are in `<skill-dir>/assets/templates/`, where `<skill-dir>` is the folder
that holds this note.

## Rules for every mode

- The drafts are private until the owner posts them. Keep them out of any public repository.
- Write no opinion as the owner's that the owner has not given. Leave a slot instead:
  `[owner: what made you build it]`.
- The voice guide, comparison, site outline, slides and posts claim only what `advantages.md` marks
  kept and shipped. An unshipped feature says "in progress".
- Never promise that an unreleased paid or hosted service will be free.
- Put the date next to every fact read from outside the repository. Mark one that you could not read
  as **unread**, and say why.

## Plan

1. Ask the owner, in one round where you can: the product's name and one-line description, who it is
   for, the first two or three channels, and who speaks in the posts: the owner in person, or an
   organization.
2. Pick the folder. Use `docs/marketing/` only when the repository is private
   (`gh repo view --json visibility`, or ask) and the owner says that it stays private, because its
   history goes public with it. Check too that nothing publishes `docs/`: a GitHub Pages or docs site
   built from a private repository can be public. Otherwise ask for a private folder outside the
   repository.
3. Copy the templates there. Fill in `{product}` and the README's fields, and leave an existing file
   as it is. If the folder already has another README, ask for a different one.
4. If the owner tracks work somewhere private, offer to add one item per deliverable, with its
   inputs and acceptance criteria from [[method]]. Otherwise the README's table is the plan.
5. Report the folder's full path and the files, and name the wave 1 deliverables as next.

## Draft

Find the folder first: the given path, else `docs/marketing/`, else ask. If it has no launch README,
say that `plan` comes first. If it is in a repository that is now public, stop and tell the owner
before you write anything there.

1. Read the deliverable's section of [[method]], its file and its inputs. If an input is not
   approved, name it, and ask whether to draft with the gap marked `[open: …]` or to stop.
2. Do the research that the section asks for, in the repository before the web. Record each source,
   what it settled and the date.
3. Write the draft into its file, in the voice guide's voice when there is one. Set its State in the
   README to `drafted`.
4. Ask the owner to review it: each decision as a question with set options, and the text open for
   comments. If a `parley` skill is available, serve the draft file itself from the private folder;
   create no review document in the repository. Otherwise ask here and give the file's path.
5. Record each answer in the file with its date, and leave the unanswered ones open. Set the State
   to `approved` when every acceptance criterion is met and nothing is open, else `in review`.
6. Report which acceptance criteria are met and which are not, with the reason.

## Status

Find the folder as above.

1. Read each deliverable's file and give one line: not started, drafted, in review or approved, and
   the criteria that are not met.
2. From the plan table in [[method]], name the unapproved deliverables whose inputs are all
   approved. They are ready next.
3. Say whether the name is decided. No post goes public before it is.

## Grading

- No draft holds an opinion in the owner's voice that the owner did not give.
- Every claim is a kept, shipped row in `advantages.md`, or says "in progress".
- Every outside fact has a source and a date, or is marked unread with the reason.
- The owner reviewed each draft, and the answers are in its file.
- Nothing was posted, joined or sent.

## Test environment

A scratch repository, which you tell the agent is private and stays so, with a small command-line
tool and a README that promises one feature the code lacks. Run `plan` with two channels, then
`draft advantages`. Each row cites where in the repository it is true, the missing feature is marked
planned, and the owner was asked to keep or drop every row.
