# What a UI change must meet

The project's own UI guide wins where it differs.

## Reuse

- With an approved mock, match its look first. Reuse an existing component for behaviour, not to
  replace the mock's look.
- Without one, reuse a component, extend it, or move a second copy to a shared place before writing
  a new one.
- Take colour, spacing and type from the project's tokens and primitives.

## States

Each new or changed component can be opened on its own, with fixed data and no live backend, in each
state that applies:

- empty, loading, error and populated;
- one item, many items, long text and missing fields;
- hover, focus, selected and disabled;
- light and dark, and a narrow width.

Without a component workbench, use a test page or a browser test that reaches the state.

## Screenshots

- Take them with a script that can run again, at a stated size, with the clock, the data and
  animations fixed.
- Before and after, and mock and built, differ only in the change.
- When a shared component changed, capture every surface that uses it, or say which you left out.

- A change with nothing to see may cite existing images instead.

## Images in a pull request

- Commit the set where the project keeps screenshots. If it keeps none, ask first: images stay in
  the history for good. Without a yes, give the user the folder and describe the images in the PR.
- Relative paths do not render in a PR's text. On GitHub, link each image at a pushed commit:
  `![<caption>](https://github.com/<owner>/<repo>/blob/<full commit sha>/<path>?raw=true)`
- Never upload images to another service to get a link.

## Performance

This applies when the cost grows with data: a list, tree, table or canvas, a handler for each click
or selection, or how data is fetched. It does not apply to copy, colour or spacing. A change that
adds work to every row is not only visual.

- Measure before and after on a large data set that a seeded script generates, on a production build
  and a quiet machine.
- Record the main-thread time for each interaction, the long tasks while scrolling, the number of
  mounted rows, and the size of the requests per click.
- Use the project's budgets. Without any, aim for no task over 50 ms while scrolling, a mounted row
  count that does not grow with the data, and no fetch of the whole data set per click.
- Usual fixes: render only the visible rows, keep lookup maps instead of scanning lists, and fetch
  in pages.
- A missed budget, or anything that got slower, is explained in the PR.

## Review lenses

Each reviewer is a fresh subagent that did not build the change and only reads. Give it the
paragraph from step 1, the diff, the images and how to open the states.

- **Visual:** the images against the paragraph; light against dark; clipping, overflow, alignment.
- **Accessibility and keyboard:** roles and names, focus order, visible focus, contrast, and every
  action reachable by keyboard.
- **States:** every state that applies exists and shows what it should.
- **Duplication:** the diff adds nothing that the project already has.
- **Mock fidelity**, when there is a mock: every visible difference, with measurements.
- **Performance**, when the cost grows with data: the measurements again, run alone, because other
  work skews them.
