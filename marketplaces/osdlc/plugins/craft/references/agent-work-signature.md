# Agent work signature

Everything a skill writes for other people carries one signature: a comment, a reply, a review, a
PR body, a report. One script prints it, so every skill signs the same way.

## Record the identity once per pass

The script is `bin/work-identity.mjs` at the plugin root:
`<skill-dir>/../../bin/work-identity.mjs`, where `<skill-dir>` is the folder that holds the
running skill's `SKILL.md`, not this file's. Call it `<identity>`. It needs only `node`.

At the start of the pass, record the identity to a file in a scratch directory, not the repo:

```sh
node <identity> --skill <this skill's name> --agent <Claude|Codex|...> --model <exact model id> [--effort <effort>] > <scratch>/identity.json
```

Pass only what the harness alone knows:

- `--agent`: the harness running the pass, such as `Claude` or `Codex`.
- `--model`: the exact model id from your own system prompt (such as `claude-opus-5-5`), never a
  family name such as `opus`. Pass `unknown` when it is not exposed.
- `--effort`: the reported reasoning effort. Leave it out when none is reported.
- `--require-actor`: for a skill that decides which comments are its own by the GitHub login. The
  script then exits 3, printing nothing on stdout, when the login is unknown.

The script fills in the rest: `actor` (the GitHub login from `gh`, or `unknown`), `host`,
`started` (UTC), a new `session` (`<host>:<agent>-<6 random characters>`), and `skill` as
`<name>@<plugin version>` (`@dev` in a development tree with no manifest).

Render every signature in the pass from that file, so the whole pass shares one identity:

```sh
node <identity> --from <scratch>/identity.json --format <format>
```

## Formats

| Format | Output |
| --- | --- |
| `signature` | `sub`, then `marker`, on two lines |
| `sub` | `<sub>🤖 <agent> · <model> · <skill></sub>` |
| `marker` | `<!-- agent-work: actor=<actor> agent=<agent> model=<model> effort=<effort> host=<host> session=<session> skill=<skill> at=<started> -->` |
| `table` | A two-column Markdown table headed `Agent work`, one row each for Actor, Agent, Model, Effort, Skill, Session, Host and Started |
| `json` | The identity as one JSON object; the default |

## Where it goes

- A comment, a reply, an inline finding or a PR body ends with the `signature` output.
- A review summary or a report opens with the `table` output, and ends with the `marker` output. A
  skill may add its own rows under the table.
- A skill's own markers follow the signature. A footer that must be the last line, such as a lease
  footer, stays last.

Paste the script's output as it prints it; do not retype it. If `node` cannot run, write the same
lines by hand with `unknown` for every value the script would have looked up, and say so in the
report.
