# Surf Shower — post-merge cleanup workflow

Runs in the current session. No new terminal, no subagents.

## Step 0: Parse arguments

Targets may be issue IDs (`ENG-123`), comma- or space-separated lists, branch names, or
worktree paths. No target means "every merged Surf worktree of the current repository".

Flags:

| Flag | Effect |
|---|---|
| `--dry-run` | Print the plan and stop. Changes nothing, locally or remotely. |
| `--yes` | Skip the confirmation prompt. Only when the user authorized this run. |
| `--keep-worktree` | Leave the worktree in place; still updates branches and Linear. |
| `--keep-remote` | Do not delete the `origin` branch; still prunes stale local refs. |
| `--no-linear` | Do not touch Linear. |

Reject an issue ID that does not match `[A-Z][A-Z0-9]*-[0-9]+`, a branch name with
characters outside `[A-Za-z0-9._/-]` or leading `-`, and a path that `git worktree list`
does not report. Report the rejected value and stop rather than guessing.

## Step 1: Locate the main checkout

```bash
git rev-parse --show-toplevel
git rev-parse --git-common-dir       # ends in /.git of the main checkout when in a worktree
```

Derive `MAIN_REPO_DIR` from the common dir so the skill behaves the same whether it is
invoked from the main checkout or from a Surf worktree. Resolve the primary branch:

```bash
git -C "$MAIN_REPO_DIR" symbolic-ref --quiet --short refs/remotes/origin/HEAD | sed 's#^origin/##'
```

Fall back to `main`, then `master`, verifying the ref exists. Refuse to run if the resolved
primary branch is missing on `origin`.

## Step 2: Refresh remote state

```bash
git -C "$MAIN_REPO_DIR" fetch --prune origin
```

This is the only step that runs before confirmation, because it is read-only apart from
pruning remote-tracking refs for branches `origin` no longer has.

## Step 3: Build the candidate list

```bash
git -C "$MAIN_REPO_DIR" worktree list --porcelain
```

For each worktree other than the main checkout, read `.codex-surf-meta.json`, falling back
to the legacy `.claude-surf-meta.json`, for `origin`, `ticketId`, `branchName`. A worktree
with no metadata is a candidate only when the user named it explicitly.

Match targets in this order: metadata `ticketId`; branch name; branch prefixed with the
issue ID; worktree path. A target that matches nothing is reported as unmatched — do not
fall back to a fuzzy match.

A target may also name an issue whose worktree is already gone. Keep it as a
branch-and-Linear-only candidate when the local or remote branch still exists.

## Step 4: Verify each candidate is merged

Primary evidence is the PR:

```bash
gh pr list --head "$BRANCH" --state all --json number,state,url,mergedAt,mergeCommit --limit 5
```

Accept `state == "MERGED"`. Record the PR number, URL, and merge commit.

Without `gh`, or with no PR found, fall back to Git:

```bash
git -C "$MAIN_REPO_DIR" merge-base --is-ancestor "$BRANCH" "origin/$PRIMARY"   # merge commit
git -C "$MAIN_REPO_DIR" cherry "origin/$PRIMARY" "$BRANCH"                     # squash/rebase
```

`git cherry` output with no `+` lines means every commit is already upstream. Anything else
is unmerged: report the candidate as skipped with its state (`OPEN` PR, `CLOSED` unmerged,
no PR, commits not upstream) and move on. Never delete on an unverified candidate.

## Step 5: Verify each worktree is safe to remove

```bash
git -C "$WORKTREE" status --porcelain
git -C "$WORKTREE" log --oneline "origin/$BRANCH..$BRANCH"   # when the remote branch exists
```

Skip and report when there are uncommitted or untracked files, other than
`.codex-surf-meta.json`, `.codex-surf-status.json`, and their legacy `.claude-surf-*`
equivalents, or when local commits are missing from `origin`. Offer the path so the user can
inspect it; do not offer a `--force` shortcut.

## Step 6: Confirm the plan

Print one block per candidate and ask once for confirmation. Under `--dry-run`, print it and
stop. Under `--yes`, print it and proceed.

```text
Surf shower plan — 2 candidates, 1 skipped

ENG-123  ENG-123-add-user-auth
  PR #42 MERGED (squash)                    https://github.com/org/repo/pull/42
  fast-forward main                          3 commits behind origin/main
  remove worktree                            ~/Projects/repo-ENG-123-add-user-auth
  delete branch                              local (-D, squash-merged), origin (still present)
  Linear                                     In Review → Done

ENG-124  ENG-124-token-refresh
  PR #43 MERGED (merge commit)              https://github.com/org/repo/pull/43
  remove worktree                            ~/Projects/repo-ENG-124-token-refresh
  delete branch                              local (-d), origin already deleted
  Linear                                     already Done — no change

Skipped
  ENG-125  PR #44 is OPEN — nothing deleted

Proceed? This deletes branches on origin and updates Linear.
```

## Step 7: Fast-forward the primary branch

Once, before per-candidate work, in the main checkout:

```bash
git -C "$MAIN_REPO_DIR" rev-parse --abbrev-ref HEAD
```

- On the primary branch with a clean tree: `git -C "$MAIN_REPO_DIR" pull --ff-only origin "$PRIMARY"`.
- On the primary branch with a dirty tree: skip and report. Do not stash.
- On another branch: update the ref without touching the working tree with
  `git -C "$MAIN_REPO_DIR" fetch origin "$PRIMARY:$PRIMARY"`. Report that the checkout still
  has the other branch out.

A non-fast-forward failure means the local primary branch has diverged. Report it and
continue with the rest of the cleanup; branch deletion still relies on `origin/$PRIMARY`,
which Step 2 refreshed.

## Step 8: Per candidate — worktree, branches, refs

Order matters: Git refuses to delete a branch that is checked out in a worktree.

```bash
git -C "$MAIN_REPO_DIR" worktree remove "$WORKTREE"      # no --force
git -C "$MAIN_REPO_DIR" worktree prune
git -C "$MAIN_REPO_DIR" branch -d "$BRANCH"              # -D only for a verified squash-merge
git ls-remote --exit-code --heads origin "$BRANCH"       # skip the delete when absent
git -C "$MAIN_REPO_DIR" push origin --delete "$BRANCH"
git -C "$MAIN_REPO_DIR" fetch --prune origin
```

With `--keep-worktree`, skip the removal and the local branch delete — the branch is still
checked out. With `--keep-remote`, skip the `push --delete`.

Report, do not retry, on failure: a worktree removal that fails leaves the branch alone, and
a failed remote delete usually means the PR merge already removed it, which Step 8's
`ls-remote` check should have caught.

## Step 9: Move the Linear issue to Done

Skip with `--no-linear`, when the candidate has no issue ID, or when the `linear` MCP server
is unavailable — report it as a manual follow-up instead of failing the cleanup.

Otherwise, through the configured `linear` MCP server:

1. Fetch the issue and read its current status and team.
2. List the team's statuses. Choose the status whose type is `completed`, preferring one
   named `Done` when the team has several.
3. Skip issues already in a completed status.
4. Update the issue's state, then record the transition for the report.

Report a permission or transition failure per issue and continue with the others.

## Step 10: Report

```text
Surf shower complete — 2 cleaned, 1 skipped

ENG-123  main fast-forwarded (3 commits) · worktree removed · branch deleted (local + origin)
         · Linear In Review → Done · PR #42
ENG-124  worktree removed · branch deleted (local; origin already gone)
         · Linear already Done · PR #43

Skipped
  ENG-125  PR #44 is OPEN — worktree and branches untouched
           Re-run once merged: $surf-shower ENG-125

Main checkout: ~/dev/repo on main, up to date with origin/main
```

Mention anything left for the user: a diverged primary branch, a dirty worktree, a Linear
issue that needs a manual move.

## Notes

- Idempotent: re-running on an already-cleaned issue reports "nothing to do" rather than
  failing.
- Pairs with `$robot-surf-fan`, which deliberately leaves worktrees in place. After a fan
  run lands its PRs, `$surf-shower` with no arguments cleans up the whole wave.
- The desktop dashboard stops listing an issue once its worktree is gone, which is the
  intended end state.
