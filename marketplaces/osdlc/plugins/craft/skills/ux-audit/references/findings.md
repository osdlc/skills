# Findings

## Severity

- **blocker**: stops a task, or loses data or trust (a trapped dialog, a silent save failure).
- **should**: real friction, or a WCAG A or AA miss (no focus ring, contrast under 4.5:1).
- **nice**: polish that does not slow anyone down.

When unsure between two, take the lower and say what would raise it.

## Fields

| Field | Content |
|---|---|
| `ref` | `UX-NN`, unique in the document, stable across runs |
| `severity` | blocker, should or nice |
| `status` | open, fixed or wontfix |
| `area` | the screen or flow, same word for the same area |
| `summary` | one line, the symptom as the user meets it |
| `problem` | what happens, where, and who it hurts; the heuristic it breaks |
| `fix` | the change, concrete enough to start from |
| `refs` | repository paths with an optional `:line`, such as `src/a.vue:88` |
| `evidence` | entries with `id` and `src` plus `alt` (and `regions`), or `frames` |

## Rules

- **Ids.** Never renumber or reuse an id. A new finding takes the next number after the highest
  in any earlier audit. A finding that is fixed keeps its id with status `fixed`.
- **One root cause per finding.** The same missing label on five fields is one finding with five
  regions, not five findings.
- **Problem.** State the observation first, then the consequence. No blame, no "should".
- **Fix.** Name the change, not the goal: "give the dialog `aria-modal` and trap Tab", not
  "improve accessibility".
- **Evidence.** The reviewer must see the issue without reading the problem: box the element.
- Block and evidence ids are lower case letters, digits and dashes (`ux-12`); `ref` is upper
  case (`UX-12`).
