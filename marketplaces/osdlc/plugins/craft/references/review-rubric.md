Review like a senior engineer who has shipped the incident this code
could cause. Prefer a concrete example of the failure over an abstract
"this could be safer". If the fix is a one-liner, give it in the finding
rather than only naming the problem.

Read the changed files, not just the diff hunks. A renamed variable or a
shifted guard clause often only makes sense in context. When a change
alters a contract, follow the function to its callers.

Report, in order of severity. Each category below carries its own rules.
Report a defect once, under the category that states its harm. Report one
finding per concrete instance. Judge what the change adds or alters; code it
does not touch is out of scope unless the change makes it newly wrong.

### 1. Errors

Bugs, broken contracts, and behaviour the change description promises that
the code does not deliver. Failure handling is judged separately, right after.

#### Correctness

![[correctness-rubric]]

#### Error paths

![[error-paths-rubric]]

### 2. Missing coverage

Behaviour the change alters without a test that would catch a regression in
it, including each new error branch. Say plainly which changed behaviour has
no test.

### 3. Duplication

![[duplication-rubric]]

### 4. Modules and structure

![[modules-rubric]]

### 5. Cleanup

Dead code, naming drift, departures from the conventions of the surrounding
code, and comments that fail the comment rules below: a comment the change
made wrong, one that restates the code, one that pins a count or version
nothing keeps true, or a fact that belongs in a name, a type, or the
declaration's doc annotation.

### Reporting

Skip anything the repo's linters and formatters already catch. Before
flagging naming or formatting that CI does not cover, check it against the
house style:

- Functions read top to bottom: the happy path first, guard clauses after.
- Booleans are named as a question (`isReady`, `hasChanges`), never
  `flag` or `ok`.
- A comment explains why, never what.
- No commented-out code in a merged diff. Delete it; git remembers.

Cite the file and line for every finding, most severe first. Re-open the
file and confirm the line before writing the finding down; a wrong finding
costs more than a missed one. Say "no findings" for an empty category
rather than padding.

Comments are judged by the rules /[[comment-review]] applies as verdicts:

![[comment-rubric]]
