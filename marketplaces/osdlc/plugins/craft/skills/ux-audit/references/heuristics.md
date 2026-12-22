# Heuristics

Evaluate each screen against every row. The right column is the evidence to capture.

| Heuristic | Look for | Capture |
|---|---|---|
| 1 Visibility of status | no feedback after an action; long work with no progress | steps: before, during, after; video if it is timing |
| 2 Match to the real world | jargon, internal names, ids shown to users | figure with a region on the term |
| 3 User control and freedom | no undo, cancel or back; dialogs without a way out | steps through the flow to the dead end |
| 4 Consistency and standards | the same thing named or styled two ways; broken platform conventions | two figures, one region each |
| 5 Error prevention | destructive action with no confirm; free text where a choice fits | figure of the control |
| 6 Recognition over recall | hidden commands, unlabeled icons | figure with a region on the icon |
| 7 Flexibility and efficiency | no shortcut, no bulk action, no default | steps of the repeated task |
| 8 Aesthetic and minimal design | crowding, competing emphasis, low contrast | figure of the whole screen |
| 9 Error recovery | vague error text, no way to fix it | figure of the error with a region on the message |
| 10 Help and documentation | no help where the task is hard | figure of the screen |
| Keyboard | unreachable control, no focus ring, focus trap, wrong order | `--walk` record, steps with the focused element boxed |
| Accessibility | axe A and AA violations: contrast, names, roles, target size | `--a11y` report, figure with a region per element |
| Empty state | blank pane with no next step | figure |
| Loading state | no indicator, layout jump | video |
| Error state | raw error, lost input | figure |
| Long content | overflow, wrapped overlap, cut-off tooltip | figure with a long name or list |
| Narrow width | horizontal scroll, overlap, hidden controls | figure at the narrow viewport |
| Copy | typos, tone, vague labels, inconsistent terms | figure with a region on the text |
| Consistency | spacing, icons, casing that differ between screens | two figures |
