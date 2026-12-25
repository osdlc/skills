# Open a PR with the proposed text edits

A proposal changes text and never behaviour: a rule document, or docs, agent guides and comments
that contradict it. A fix that changes code, a check or a configuration stays a finding.

1. When two rules conflict, ask the user which one holds before you edit either.
2. Fetch, then run
   `git worktree add <scratch>/standards-review -b standards-review/<date> origin/<default branch>`,
   with `<scratch>` outside the repository. Use absolute paths in that worktree for every step
   below, so that the user's checkout stays untouched. If the branch exists, an earlier proposal may
   be unfinished: ask.
3. Make each edit where its finding is, and touch nothing else. Follow the project's process for
   changing rules. If accepted records may not be edited, propose a new one or leave a finding.
4. Run the project's own checks for those documents. When an edit touches an agent guide such as
   `AGENTS.md`, show the user the diff before you push, because it changes how agents behave.
5. Commit once per rule document, so that a reviewer can drop one without the rest.
6. Push once and open one PR, following the repository's PR template and rules. The body lists:
   - **Proposed:** one line per commit, with the finding that it settles.
   - **Not proposed:** each finding that needs a code change or a decision, with its tracking issue.
   - The main findings of the report, because the report itself is not committed.
7. Add the PR link to the report, and remove the worktree.
