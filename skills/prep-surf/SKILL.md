---
name: prep-surf
description: Install and configure missing Codex Surf prerequisites, including Codex CLI, GitHub CLI authentication, Linear MCP OAuth, and the worktree directory. Use after $check-surf finds missing setup or when preparing a machine for Surf workflows.
---

# Prepare Codex Surf

Start by following `$check-surf`. Show the missing items and ask for approval before each installation, authentication flow, or write outside the current workspace.

## Setup sequence

1. Git
   - If absent, use the platform package manager or direct the user to https://git-scm.com/downloads.
   - Do not alter an existing Git installation.
2. Codex CLI
   - If absent and Node/npm are available, offer `npm install --global @openai/codex`.
   - Otherwise direct the user to the current Codex installation docs.
   - Run `codex login` only with the user's approval when authentication is needed.
3. GitHub CLI
   - On macOS with Homebrew, offer `brew install gh`; otherwise use the platform's official package route.
   - If unauthenticated, run `gh auth login -h github.com` interactively.
4. Linear MCP
   - Configure the OAuth-backed Streamable HTTP endpoint:

     ```bash
     codex mcp add linear --url https://mcp.linear.app/mcp
     codex mcp login linear
     ```

   - If `linear` already points at deprecated `https://mcp.linear.app/sse`, ask before replacing it.
   - Never ask the user to paste a Linear API key into chat and never write tokens into repository files.
5. Worktree directory
   - Offer to create `~/Projects` with `mkdir -p "$HOME/Projects"`.
6. Verification
   - Re-run `$check-surf` and report the exact remaining blocker, if any.

Do not overwrite unrelated MCP servers, Codex configuration, skills, custom agents, or shell profiles.
