# The fields of `gallery.json`

Unknown fields are errors. Text is plain, with two inline marks: `code` in backticks, and
`[label](url)` links to http(s) URLs, `#` anchors or relative paths.

## Gallery

| Field       | Required | Meaning                                                        |
| ----------- | -------- | -------------------------------------------------------------- |
| `title`     | yes      | Page title                                                     |
| `sections`  | yes      | At least one section                                           |
| `summary`   | no       | One line under the title                                       |
| `pr`        | no       | `{ "number": 12, "url": "https://…" }`, linked under the title |
| `capture`   | no       | How the shots were taken: driver, viewport, source             |
| `checklist` | no       | A list of what the reviewer should check, shown at the top     |

## Section

| Field      | Required | Meaning                                                                                                                    |
| ---------- | -------- | -------------------------------------------------------------------------------------------------------------------------- |
| `id`       | yes      | Unique anchor: lowercase letters, digits and hyphens                                                                       |
| `title`    | yes      | Heading                                                                                                                    |
| `items`    | yes      | At least one item                                                                                                          |
| `category` | no       | Groups consecutive sections under one heading                                                                              |
| `summary`  | no       | One line under the heading                                                                                                 |
| `notes`    | no       | A list of `{ "kind", "text" }`. `decision` shows as "Asked:", `outcome` as "Outcome:", and `note`, the default, as "Note:" |

## Item

An item has a `kind`, a `caption`, its `shots`, and an optional `note` (a string). The shots of one
item sit side by side and open together.

| `kind`         | Shots                                                     |
| -------------- | --------------------------------------------------------- |
| `single`       | Exactly one                                               |
| `themes`       | One view in several themes; each has a different `theme`  |
| `before-after` | Each has `role` `before` or `after`, at least one of each |
| `mock-built`   | Each has `role` `mock` or `built`, at least one of each   |
| `variants`     | Options side by side; each has a `label`                  |

## Shot

| Field   | Required | Meaning                                            |
| ------- | -------- | -------------------------------------------------- |
| `src`   | yes      | Image path inside the folder                       |
| `label` | no       | Text on the shot. Defaults from `role` and `theme` |
| `alt`   | no       | Alt text. Defaults to the caption and label        |
| `role`  | no       | `before`, `after`, `mock` or `built`               |
| `theme` | no       | `light` or `dark`                                  |
