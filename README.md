<p align="center">
  <img width="160" height="160" alt="Codex Surf" src="app/assets/codex_surf.png" />
</p>

# Codex Surf

Codex-native agents and skills for autonomous software development with Linear, GitHub, and isolated Git worktrees. The repository also includes an Electron dashboard for watching Surf-created worktrees and pull requests.

This project is a Codex port of [justinhe16/claude-surf](https://github.com/justinhe16/claude-surf).

## Quick start

```bash
git clone git@github.com:maxyeo/codex-surf.git
cd codex-surf
codex
```

From the Codex session:

```text
$check-surf
$prep-surf
$global-surf
```

Codex discovers this checkout's skills through `.agents/skills`. `$global-surf` is only needed when you want the skills and custom agents available in every repository. Restart Codex after a global install.

## Workflows

| Skill | Purpose |
|---|---|
| `$check-surf` | Check Git, Codex, GitHub authentication, Linear MCP, worktrees, and terminal support. |
| `$prep-surf` | Install missing prerequisites and configure Linear through OAuth. |
| `$global-surf` | Install this source checkout's skills and custom agents for the current user. |
| `$solo-surf <branch> [terminal]` | Create or reopen a feature worktree and launch a fresh Codex session. |
| `$linear-surf "feature idea"` | Explore requirements and create implementation-ready Linear issues. |
| `$robot-surf <issue-id>` | Implement one Linear issue and deliver a verified, reviewed PR. |
| `$robot-surf-prompt "task"` | Deliver a verified, reviewed PR from a freeform task. |
| `$robot-surf-fan <epic-or-ids>` | Run dependency-aware issue waves with bounded parallelism. |
| `$surf-shower [issue-or-branch]` | Clean up after merged PRs: fast-forward the primary branch, remove worktrees, delete branches, move issues to Done. |

`$robot-surf-fan` creates review-ready PRs by default. Merging requires the explicit `--auto-merge` flag and a final confirmation of the resolved PR set.

## Codex architecture

```text
codex-surf/
├── AGENTS.md                    # Durable repository guidance
├── .agents/skills -> ../skills # Repo skill discovery
├── .codex/
│   ├── config.toml              # Project agents + Linear MCP
│   └── agents/                  # Custom planner/engineer/reviewer roles
├── .codex-plugin/plugin.json    # Native plugin package manifest
├── .mcp.json                    # Plugin-bundled Linear connection
├── skills/                      # Reusable Codex Surf workflows
└── app/                         # Electron worktree dashboard
```

The workflow roles are:

- `orchestrator`: coordinates implementation and independent review loops.
- `staff-engineer-planner`: explores the codebase, assesses risk, and plans complex work.
- `software-engineer`: implements and verifies changes in the assigned worktree.
- `code-reviewer`: performs a read-only correctness and security review.

## Linear MCP

Codex Surf uses Linear's OAuth-backed Streamable HTTP MCP endpoint. No API key belongs in this repository.

```bash
codex mcp add linear --url https://mcp.linear.app/mcp
codex mcp login linear
```

The checked-in `.codex/config.toml` also declares the server for trusted-project use. Run `codex mcp list` or use `/mcp` in the Codex TUI to verify it.

## Desktop dashboard

The dashboard scans `~/Projects` by default and shows Git state, open or merged PRs, and recent Codex Surf status.

```bash
cd app
npm install
npm run dev
```

Verification without packaging:

```bash
npm run typecheck
npm run build:app
```

Production packages:

```bash
npm run build:mac
npm run build:win
npm run build:linux
```

New workflows write `.codex-surf-meta.json` and `.codex-surf-status.json`. The dashboard also reads the legacy `.claude-surf-*.json` filenames so existing worktrees continue to appear after migration.

## Install as a plugin

This checkout is packaged with a native `.codex-plugin/plugin.json`. For local source use, launch Codex in the repository and run `$global-surf`. For marketplace distribution, place this plugin folder in a Codex marketplace and install `codex-surf` from the Plugins Directory.

## Releases

Pushing a `v*` tag runs the GitHub Actions release workflow for macOS, Windows, and Linux and uploads the generated installers to the repository release.

## License and credit

MIT. Original Claude Surf design and implementation by [Justin He](https://github.com/justinhe16); Codex port maintained by [Max Yeo](https://github.com/maxyeo).
