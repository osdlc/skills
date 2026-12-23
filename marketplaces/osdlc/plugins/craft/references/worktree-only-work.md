# Work that exists only in a worktree

Each check guards something that the removal would lose. `<main>` is the main checkout, `<branch>`
is the branch being judged, `<worktree>` is the worktree that holds it, and `<tip>` is the branch's
commit. Any hit means that the worktree and its branch stay, for the reason shown. The checks that
run in `<worktree>` are skipped when there is no separate worktree, or when its folder is gone
(`git worktree list --porcelain` shows it as `prunable`).

- **`uncommitted`:** `git -C <worktree> status --porcelain --untracked-files=all` prints anything.
- **`hidden-edits`:** `git -C <worktree> ls-files -v | grep '^[a-zS]'` prints anything. These files
  are marked `skip-worktree` or `assume-unchanged`, so `status` does not show edits to them. A
  sparse checkout marks files this way too: when the file is not on disk, it holds nothing to lose.
- **`local-files`:** `git -C <worktree> status --porcelain --ignored --untracked-files=all` lists
  the ignored files as `!!`. Output that a build or install makes again is fine. Anything else, such
  as an `.env` file or a local database, blocks until the user says that it can go.
- **`in-use`:** any of these.
  - `git worktree list --porcelain` shows the worktree as `locked`.
  - A rebase, merge, cherry-pick or bisect is in progress: `git -C <worktree> status` says so.
  - A rebase of this branch is in progress in any worktree. During one, the worktree list shows
    `detached` and not the branch. Look for `refs/heads/<branch>` in the output of this, and block
    when it is there:

    ```sh
    git_dir=$(git -C <main> rev-parse --path-format=absolute --git-common-dir)
    find "$git_dir" -name head-name -path '*rebase-*' -exec cat {} +
    ```

- **`submodules`:** `git -C <worktree> submodule status` prints anything. Git refuses to remove such
  a worktree without `--force`. Tell the user, who can remove it by hand once its submodules are
  pushed.
- **`detached-commits`:** a commit was made in the worktree while no branch was checked out. For
  each commit in `git -C <worktree> reflog show --format=%H HEAD`,
  `git branch --all --contains <commit>` prints a branch. One that prints nothing is lost with the
  worktree. Commits that an amend or a rebase replaced show up here too: compare them with `<tip>`
  before you call them lost, and ask when unsure.

`git stash list` may name this branch. A stash survives cleanup, so report it and go on.
