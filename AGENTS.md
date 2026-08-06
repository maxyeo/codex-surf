# Codex Surf repository guidance

## Purpose

Codex Surf is a Codex-native toolkit for autonomous software development with Git worktrees, GitHub, custom agents, reusable skills, and optional Linear MCP integration.

## Repository map

- `skills/`: distributable Codex skills. Repo discovery is provided by `.agents/skills`.
- `.codex/agents/`: project-scoped custom subagent roles.
- `.codex/config.toml`: trusted-project Codex and Linear MCP configuration.
- `.codex-plugin/plugin.json`: installable plugin manifest.
- `app/`: Electron dashboard for Codex Surf worktrees.

## Working agreements

- Preserve compatibility with legacy `.claude-surf-meta.json` and `.claude-surf-status.json` files when changing dashboard discovery.
- Write new worktree metadata as `.codex-surf-meta.json` and `.codex-surf-status.json`.
- Keep skills provider-native: invoke them with `$skill-name`, use Codex custom agents, and avoid Claude Code tool names or configuration paths.
- Keep `SKILL.md` concise. Put long procedures and examples in a directly linked `references/` file.
- Do not embed API keys or tokens. Linear authentication uses Codex MCP OAuth.

## Verification

- Validate every skill with the system `skill-creator` validator.
- Validate the plugin manifest with the system `plugin-creator` validator.
- For desktop changes, run `npm run typecheck` and `npm run build:app` from `app/`.
- Run `git diff --check` before handoff.

## Code review rules

- Flag any command that can merge, delete, force-push, or publish without an explicit user authorization or an approval gate.
- Flag shell interpolation of untrusted ticket, branch, path, or PR data.
- Flag regressions that stop legacy Claude Surf worktrees from appearing in the dashboard.
