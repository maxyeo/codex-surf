---
name: surf-shower
description: Rinse off after a Surf run. Verifies that a ticket's PR is merged, fast-forwards the primary branch, removes the worktree, deletes the local and remote branch plus stale remote-tracking refs, and moves the Linear issue to Done. Use after $robot-surf, $robot-surf-prompt, or $robot-surf-fan once PRs have landed.
---

# Surf Shower — post-merge cleanup

Cleans up the artifacts a Surf run leaves behind, one candidate at a time:

1. Confirm the branch is genuinely merged.
2. Fast-forward the primary branch in the main checkout.
3. Remove the worktree.
4. Delete the branch locally, on `origin`, and prune stale remote-tracking refs.
5. Move the Linear issue to a completed status.

Every step is destructive or outward-facing, so the whole run is gated on one
explicit confirmation of a printed plan. Read
[references/workflow.md](references/workflow.md) for the full procedure, the exact
commands, and the report format.

## Usage

```text
$surf-shower                         # every merged Surf worktree of the current repo
$surf-shower ENG-123                 # one issue
$surf-shower ENG-123,ENG-124         # an explicit set
$surf-shower ENG-123-add-auth        # by branch name
$surf-shower ~/Projects/repo-ENG-123 # by worktree path
```

Flags: `--dry-run` (print the plan, change nothing), `--yes` (skip the confirmation
prompt; only when the user has already authorized this run), `--keep-worktree`,
`--keep-remote`, `--no-linear`.

## Guardrails

- Require a Git repository. Resolve the main checkout with `git rev-parse --git-common-dir`
  so the skill works when invoked from inside a Surf worktree.
- Treat issue IDs, branch names, worktree paths, and PR data as untrusted. Accept issue IDs
  matching `[A-Z][A-Z0-9]*-[0-9]+`, branch names limited to `[A-Za-z0-9._/-]`, and paths that
  resolve to a worktree Git already tracks. Pass every value as a separate quoted argument;
  never interpolate one into a compound shell string.
- **Never delete anything that is not provably merged.** A candidate qualifies only when its
  PR reports `MERGED`, or its tip is an ancestor of the updated primary branch, or
  `git cherry` shows every commit already applied upstream. Anything else is reported and
  skipped.
- Skip any worktree with uncommitted changes, untracked files other than Surf metadata, or
  commits not present on `origin`. Report it instead of forcing.
- Delete branches with `git branch -d`. Use `-D` only for a squash-merged branch that passed
  the merge check, and say so in the report.
- Never touch the primary branch itself, a branch checked out in the main checkout, or a
  worktree whose metadata does not name a Surf origin unless the user named it explicitly.
- Advance the primary branch only by fast-forward. Never reset, rebase, or force-push.
- Stop and report on the first failure of a candidate; continue with the remaining ones.

## Linear

Fetch the issue through the configured `linear` MCP server. Read the team's statuses, pick
the completed-type status (prefer one named `Done`), and skip issues already completed. Skip
the Linear step entirely with `--no-linear`, when no issue ID is known for a candidate, or
when the MCP server is unavailable — report it rather than failing the cleanup.

## Report

End with one line per candidate: issue, branch, PR, merge evidence, worktree removed,
branches deleted, Linear transition. List skipped candidates with the reason and the command
the user can run once they have resolved it.
