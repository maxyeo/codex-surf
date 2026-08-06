---
name: global-surf
description: Install this checkout's Codex Surf skills and custom agents into the current user's global Codex locations. Use for direct-from-source installation when the Codex Surf plugin is not being installed through the plugin UI.
---

# Install Codex Surf globally

Explain that native plugin installation is preferred because it keeps the bundle versioned. Continue with direct installation only after the user approves writes to their home configuration.

From the Codex Surf repository root:

1. Create `~/.agents/skills` and `~/.codex/agents` if needed.
2. Copy each named directory under `skills/` to `~/.agents/skills/<name>`.
3. Copy each `.toml` file under `.codex/agents/` to `~/.codex/agents/`.
4. Do not copy `.codex/config.toml` over the user's config. Configure Linear separately with:

   ```bash
   codex mcp add linear --url https://mcp.linear.app/mcp
   codex mcp login linear
   ```

5. List the installed Surf skills and agents, then recommend a new Codex session and `$check-surf`.

Overwrite only matching Codex Surf skill directories and agent filenames. Preserve every unrelated global skill, agent, MCP server, setting, and hook. Do not offer a wildcard uninstall command.
