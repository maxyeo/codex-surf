---
name: linear-surf
description: Plan a feature deeply, examine the current codebase for real patterns, and create one or more implementation-ready Linear issues through MCP. Use for turning a product idea into scoped Web, Backend, iOS, Admin, Infrastructure, or cross-area tickets with acceptance criteria, edge cases, dependencies, and explicit exclusions.
---

# Plan implementation-ready Linear work

Read [references/workflow.md](references/workflow.md) completely before running this workflow. It contains the question routing, scope-specific prompts, issue template, and Linear creation sequence.

Apply these Codex-specific rules while following it:

- Invoke related workflows as `$linear-surf`, `$robot-surf`, and `$prep-surf`.
- Use the configured `linear` MCP server at `https://mcp.linear.app/mcp`; do not use a raw API key or deprecated SSE configuration.
- Use available Linear MCP tool names as exposed in the current session. Do not assume Claude-style tool identifiers.
- Inspect `AGENTS.md` plus relevant code and tests before citing repository patterns.
- Ask no more than three short, decision-relevant questions at once. Reuse answers and avoid asking what the repository can establish.
- Show the final ticket set and obtain approval before creating or updating anything in Linear.
- Preserve explicit scope boundaries and surface uncertainty rather than inventing product decisions.

Return created issue identifiers, titles, URLs, relationships, and suggested `$robot-surf <issue-id>` commands.
