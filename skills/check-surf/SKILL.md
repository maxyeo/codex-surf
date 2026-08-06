---
name: check-surf
description: Check whether Codex Surf prerequisites are installed and authenticated. Use before $solo-surf, $linear-surf, $robot-surf, or $robot-surf-fan, or when a Surf workflow reports missing Git, GitHub, Codex, Linear MCP, or worktree support.
---

# Check Codex Surf prerequisites

Run read-only checks and report pass, warning, or fail for each item. Do not install or modify anything.

## Required checks

1. Run `git --version` and `git worktree list`.
2. Run `codex --version`.
3. Run `gh --version` and `gh auth status -h github.com`.
4. Run `codex mcp get linear`; if unavailable, inspect `codex mcp list`.
5. Verify `~/Projects` exists. Inspect the current Codex writable roots or permission mode before interpreting write access; do not create or probe-write files.
6. On macOS, report which of Terminal, iTerm, and Hyper are installed. On other platforms, report the detected terminal environment without failing the overall check.

Linear passes when a server named `linear` uses `https://mcp.linear.app/mcp`. If it exists but is logged out, report a warning with `codex mcp login linear`. Treat the deprecated `/sse` endpoint as a warning that needs migration.

If `~/Projects` exists but is outside the session's writable roots, report **Approval required**, not a host-permission failure. `$solo-surf` can proceed after the user approves the scoped worktree write. Report **Fail** only when the directory is missing or host filesystem evidence independently shows it is unusable.

If `gh auth status` cannot reach GitHub because the sandbox blocks network access, report **Could not verify — network approval required**. Offer a scoped read-only retry with network approval before calling the token invalid. Report **Fail** only when an authenticated network check establishes a credential problem.

## Output

Return a compact table with component, status, detected version/configuration, and remediation. Then report readiness for:

- `$solo-surf`: Git, worktrees, Codex, and a usable terminal; distinguish ready-now from ready-with-approval for `~/Projects`.
- `$robot-surf-prompt`: `$solo-surf` requirements plus authenticated `gh`.
- `$linear-surf` and `$robot-surf`: authenticated Linear MCP plus the applicable requirements above.
- `$robot-surf-fan`: all `$robot-surf` requirements and Codex multi-agent support.

If anything is missing, recommend `$prep-surf`.
