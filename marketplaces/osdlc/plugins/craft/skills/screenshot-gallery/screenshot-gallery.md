---
description: "Turn a folder of screenshots into one static page with contents, captions and a lightbox, for before/after shots, mock/built pairs, themes or design options. Use when a person must review images."
argument-hint: "<folder of screenshots>"
allowed-tools:
  - Bash
  - Read
  - Edit
  - Write
---

# /[[screenshot-gallery]]

Usage:

- /[[screenshot-gallery]] `docs/screenshots/new-sidebar` builds or updates the page for that folder.

Scope: the page for a set of images that exist. Not in scope: taking the screenshots, or judging the
UI in them, which is /[[ux-audit]].

Inputs: a folder of images, and what each one shows. Outputs: `gallery.json` and a generated
`index.html` in that folder. The page opens from disk and needs no server.

Run the script with `node <skill-dir>/scripts/gallery.mjs`, called `<gallery>` below. `<skill-dir>`
is the folder that holds this note. It needs Node 22 or later, and exits 1 on an invalid file or a
missing image.

## Steps

1. Put every image in one folder. When the project commits screenshots, use its own place for them,
   else `docs/screenshots/<set>/` beside the code that the change is about. Copy in an image that
   lives elsewhere.
2. Name the files `<surface>--<variant>.png`, with `--light`/`--dark`, `--before`/`--after` or
   `--mock`/`--built` at the end.
3. Look at the images, then write `gallery.json`. [[gallery-json]] lists every field.
   - One section per surface, layout or option. Give related sections the same `category`.
   - One item per captioned view, with the `kind` that says how its shots relate: `themes`,
     `before-after`, `mock-built`, `variants` or `single`.
   - Caption the state shown, not the file name. Put a question for the reviewer in a `decision`
     note.
   - For a large grid, generate the JSON with a throwaway script.
4. Run `<gallery> <folder>`. For each warning about an image that no shot lists, list the image or
   ask before you delete it.
5. Check the page in a browser: click `button.shot`, see that `dialog.lightbox` opens with every
   shot of that item, and that Escape closes it. A headless browser such as Playwright's can do this
   from the file's path. Without a browser, say so and ask the person to look.
6. Give the person the path of `index.html`. When the set is committed, commit the images,
   `gallery.json` and `index.html` together, and run `<gallery> <folder> --check` first. Keep code
   formatters off the generated `index.html`, or that check reports it stale.

Never edit `index.html`: change `gallery.json` and run step 4 again.

## Example

<example>

```json
{
  "title": "File view",
  "summary": "Two layouts for the pane shown when one file is selected.",
  "capture": "Playwright, 1440x900 at 2x",
  "sections": [
    {
      "id": "card",
      "title": "A · Summary card",
      "category": "Layouts",
      "notes": [{ "kind": "decision", "text": "Is the card worth its height?" }],
      "items": [
        {
          "kind": "themes",
          "caption": "A file with no changes",
          "shots": [
            { "src": "card--light.png", "theme": "light" },
            { "src": "card--dark.png", "theme": "dark" }
          ]
        }
      ]
    },
    {
      "id": "tree",
      "title": "Sidebar tree",
      "items": [
        {
          "kind": "before-after",
          "caption": "Folders show how many files they hold",
          "shots": [
            { "src": "tree--before.png", "role": "before" },
            { "src": "tree--after.png", "role": "after" }
          ]
        }
      ]
    }
  ]
}
```

</example>

## Grading

- `<gallery> <folder> --check` exits 0 with no warnings.
- Every caption says what state the image shows, and matches the image.
- Shots that must be compared are in one item, so that the lightbox shows them side by side.
- A choice the reviewer must make is a `decision` note.

## Test environment

A scratch folder with two or more PNG files. Build the page, then rename one image: the next run
must exit 1 and name it.
