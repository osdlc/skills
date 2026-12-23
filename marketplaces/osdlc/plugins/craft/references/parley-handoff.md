# Hand a document to parley

/[[discuss]], /[[explain]], /[[decision-make]] and /[[pr-review]] `--page` follow these steps. The
skill works without parley.

## When parley cannot run

Parley is a plugin of its own. If it is not installed or cannot run, for example when there is no
node, do not write the parley JSON. Give the same content as plain text or a markdown page in the
chat, and continue; do not stop.

## Commands

The commands are written `parley <command>`; run each as
`node <parley skill folder>/parley.mjs <command>` from the project root, as
the `parley` skill of the parley plugin says. Find block fields with `parley block <type>`, never
from memory.

## Steps

1. Write the document with `parley new <id>`, then add each block with
   `parley add <id> --in <id> --from -` (the block as JSON on stdin). `parley add` checks every
   edit. Use `parley set` and `parley remove` on a revision, so every node id stays.
2. Run `parley check docs/parley/<id>.json` until it is clean, warnings too.
3. Run `parley serve`, then `parley answers <id> --wait` as a background listener, then
   `parley open <id>` and give the link. Answer each comment with
   `parley answers <id> --reply <thread id> --text "<reply>"`, without waiting to be told.
4. On the verdict, run `parley answers <id> --mark-read`. Read the answers and act on them as the
   calling skill says.
5. When the review is over, stop the server with `parley stop` only if this run started it. Leave
   it running when `parley status` shows it serving other documents.
