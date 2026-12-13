# Capture

Every capture lands in `docs/parley/x/<doc id>/` and is not committed until the reviewer keeps
it. Keep run output (`test-results/`, traces, raw videos) out of git: write it elsewhere or
confirm it is ignored.

## Story runners

When the project has runners that screenshot each story, run an accessibility check, or walk
the keyboard, use them and copy what you cite into `docs/parley/x/<doc id>/`. A keyboard walk
that already writes a parley page: merge its findings into the audit document rather than
serving a second page.

## Anything else (Playwright)

Write a short script beside the scratch files, not in the repo. For each screen, `page.screenshot`
to `x/<doc id>/<name>.png`, then box the elements. A region is the element's box as fractions
of the image (`x`, `y`, `w`, `h` from 0 to 1) with an `id` and a `title`. With
`@osdlc/story-harness/parley-capture` installed, which is optional:

```ts
import { regionFromBox } from '@osdlc/story-harness/parley-capture'

const viewport = page.viewportSize()!
const b = await page.getByRole('button', { name: 'Pay' }).boundingBox()
const region = b && regionFromBox({ x: b.x, y: b.y, w: b.width, h: b.height }, viewport,
  { id: 'pay', title: 'Pay button' })
```

`regionFromBox` clips to the image and returns fractions, or `null` for a box outside the image; the
builders drop the nulls. Without it, divide the box by the viewport and clamp to 0..1. Screenshot
the viewport, not `fullPage`, or the fractions are wrong.

## Flows

Screenshot after each step and build a `steps` slide show: each frame has `id`, `src`, `alt`
and its own regions, and the show needs at least two frames. Inside a finding, give the evidence
entry `frames` instead of `src`.

## Motion and timing

Create the context with `recordVideo: { dir, size }`, call `context.close()` to finish the file, and
move the `.webm` into `x/<doc id>/`. Use it as a finding's evidence `src`; a video takes no regions.

## Files

- `src` is `x/<file>` beside the document, and every image has `alt`.
