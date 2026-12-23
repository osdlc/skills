---
description: "Co-edit a markdown file the user has open: serve it as a parley page, do what its @agent markers and page comments ask, and show each change before writing. Use when asked to work on a document together."
allowed-tools:
- Read
- Edit
- Grep
- Glob
- Bash
- AskUserQuestion
---

# /[[collaborate]]

The user has the file open in an editor and is typing in it while you work.
Their draft is authoritative and in motion. Your job is to answer the markers
and comments they left you and hand back changes they approve, not to tidy the
document.

## Safety rules

These three hold in every step, with or without parley:

1. Re-read the file before acting.
2. Never overwrite the person's text.
3. Show every change before writing it.

## Commands

Parley's document mode serves the file itself as a review page. The commands are written
`parley <command>`; run each as `node <parley skill folder>/parley.mjs <command>` from the project
root, as the `parley` skill of the parley plugin says. `<id>` is the document id `serve` prints,
in its link (`/d/<id>`) and its next step; use that, do not derive it. `<folder>` is the file's
folder.

- `parley serve <file.md>` serves the page and prints its link. Comments land in
  `<folder>/<id>.answers.json`; parley never writes the file itself.
- `parley answers <id> <folder> --wait` waits for the next comment the user sends.
- `parley answers <id> <folder>` prints the comments waiting for a reply: the section each
  sits on and the words it quotes.
- `parley answers <id> <folder> --reply <thread id> --text "<reply>"` answers one on the page.
- `parley stop <file.md>` stops the server, only if this run started it.

If parley cannot run, for example when there is no node, do not stop: skip the page and work
from the markers and the chat alone.

## Steps

1. **Serve the file.** Run `parley serve <file.md>`, then `parley answers <id> <folder> --wait`
   as a background listener, and give the user the link. The page updates by itself while
   they type.

2. **Read the document fresh.** Read it immediately before acting, even if you
   read it earlier in the session. The user has been typing since.

3. **Find the work.** Two sources:

   - Markers: `@agent` at the start of a line or inline, in one of two forms:

     ```text
     @agent:<verb> <instruction>
     @agent <instruction>
     ```

     A misspelled verb is still that verb (`@agent:survye` → survey).
   - Comments: `parley answers <id> <folder>`. A comment is an instruction about the
     section it sits on, or about the words it quotes.

   If an item is ambiguous, or there are more than three, list what you found
   and your reading of each before starting the work.

4. **Do the work.** A marker's scope is its own section: the heading it sits
   under, down to the next heading of the same or higher level, unless the
   instruction says otherwise. Lines following a marker that read as
   continuations of it (`Existing X: summarize its functionality`) are part of
   that marker's instruction. A comment's scope is the words it quotes, or its
   section when it quotes none.

5. **Queue the changes. Write nothing yet.** Hold every edit as a pending change.

6. **Show the queue.** For each pending change give: the target heading, the
   disposition (marker consumed / section replaced / content appended), and the
   content. Show it verbatim if short; if long, summarize faithfully and show
   the structure (headings, table columns, item counts) so the user can judge
   shape without reading it twice. A change that answers a comment also goes on
   that comment's thread with `--reply`, so the user sees it beside the words.

7. **Ask.** Offer: write all, write a subset, revise first, or hold. Then wait
   for the answer in chat or on the page. If the user already said to write
   without asking, skip to step 8.

8. **Re-read, then write.** Read the file again right before editing. If it
   changed since step 2, re-anchor each edit against the current text; report
   any queued change that no longer applies instead of forcing it in. Write
   with Edit, one change at a time, never by rewriting the whole file.

9. **Report what landed**, by heading, and say what you left out. Reply on each
   comment you acted on. Then listen again with `--wait`, or stop the server
   when the user is done.

## Rules of engagement

| Rule | Detail |
|---|---|
| Consume the marker | Replace the `@agent…` line with the result. Leaving the marker in place means the work gets redone next pass. Keep it only if the marker says to. |
| Answer the comment | Answer a comment on its thread. The comment stays in the answers file, never in the document. |
| Stay inside the scope | Typos, half-finished sentences, stray `[]()` fragments, and placeholder text elsewhere in the document are work in progress. Leave them exactly as they are. |
| Never reformat the file | No wholesale reflow, heading renumbering, or table realignment. Match the surrounding style in what you add; change nothing you were not asked to change. |
| Questions go at the bottom | Collect open questions into one `## Questions` section at the end, each with an `**A:**` line beneath it for the user to answer inline. Do not scatter questions through the body. |
| Say it in chat, not in the doc | If an item asks for something you cannot answer or verify, raise it in the queue or on its thread. Do not write a hedge, a TODO, or an apology into the document. |
| Report conflicts, don't resolve them | When the work you produce contradicts something the user already wrote, present both and name the conflict. The document is theirs to reconcile. |

## Marker vocabulary

Verbs are a convenience, not a closed set: an unrecognized verb is read
literally.

| Verb | Means |
|---|---|
| `survey` | Research the named scope and summarize the findings in place |
| `draft` | Write the section from scratch |
| `expand` | Develop the existing bullets or notes into prose |
| `answer` | Respond to the question stated in the marker |
| `review` | Assess what is already written; report rather than rewrite |
| `fix` | Correct the specific problem named |
| *(none)* | Follow the instruction as written |
