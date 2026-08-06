---
name: solo-surf
description: Create or reopen an isolated Git worktree for a validated feature branch, copy local development configuration with consent, write Codex Surf metadata, and open a fresh Codex terminal session. Use for $solo-surf-style parallel feature work.
---

# Create a Codex Surf worktree

Accept a required branch name and an optional terminal (`Terminal`, `iTerm`, or `Hyper`; default to the current platform terminal).

## Guardrails

- Require a Git repository with a clean understanding of its primary branch.
- Reject empty branch names, values beginning with `-`, `..`, whitespace, shell metacharacters, or characters outside `[A-Za-z0-9._/-]`.
- Resolve the repository root with `git rev-parse --show-toplevel` and repository name from its basename.
- Use `~/Projects/<repo>-<branch-with-slashes-as-dashes>` as the worktree path.
- If the path already exists, verify it is a worktree for the requested branch and offer to open it. Never overwrite it.

## Create the worktree

1. Fetch `origin`.
2. Determine the base from `origin/HEAD`, then fall back to `origin/main` or `origin/master`.
3. If the branch exists locally, run `git worktree add <path> <branch>`.
4. If it exists only on `origin`, create a tracking worktree.
5. Otherwise run `git worktree add -b <branch> <path> <base>`.
6. On failure, report the command and error; do not delete or retry destructively.

## Local configuration

Before copying ignored or secret-bearing files, show the detected list and obtain consent. Eligible files are `.env*` except `.envrc`, `.envrc`, `.python-version`, `.node-version`, and `.nvmrc`. Repository-tracked `AGENTS.md`, `.agents/`, and `.codex/` arrive through Git and should not be copied separately.

Write `.codex-surf-meta.json` in the worktree with `origin: "solo-surf"`, the branch, repository root, and ISO creation timestamp. Write `.codex-surf-status.json` with `status: "active"`, an ISO timestamp, and `statusMessage: "Ready for Codex"`.

## Launch

Open a new terminal at the worktree and run `codex --cd <worktree>` when the selected terminal supports command automation. For Hyper, open the directory and tell the user the exact `codex --cd <worktree>` command if automatic execution is unavailable. Quote the resolved absolute path as data; never interpolate an unvalidated argument into AppleScript or a shell command.

Report the branch, path, whether it was created or reopened, copied local files, and launch result. The new Codex session starts without the current chat transcript but loads the repository's Codex guidance and skills.
