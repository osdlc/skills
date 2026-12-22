# Verdicts for an issue

| Verdict     | When                                             | Evidence it needs                                 | What to do                                                         |
| ----------- | ------------------------------------------------ | ------------------------------------------------- | ------------------------------------------------------------------ |
| done        | The default branch already does what it asks     | The pull request or commit, and the current lines | Close as completed                                                 |
| moot        | What it names is gone, or a decision settled it  | The removal or the decision                       | Close as not planned                                               |
| duplicate   | Another open issue covers it                     | That issue, and why it is the same problem        | Close the one with less detail, linked to the other                |
| in progress | An open pull request addresses it                | The pull request                                  | Leave it alone                                                     |
| keep        | The problem is still there and nothing covers it | The current lines that show it                    | Add moved paths and parts already shipped, if any                  |
| split       | It holds several separate asks                   | The parts, and the state of each                  | File the open parts as the user approves, link them, then close it |
| unsure      | The evidence does not settle it                  | What is missing, and who could answer             | Offer to ask in a comment                                          |

A verdict without evidence from the current code, a pull request or another issue is **unsure**. Age
alone is never a reason to close.

A problem that is back after its issue was closed is **keep**, with a link to the closed one, not a
duplicate.
