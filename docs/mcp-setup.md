# Local Git MCP setup

The workspace-root `.mcp.json` configures the Git MCP server for this repository. It confines the server to the enclosing Git repository and exposes only read-only status, diff, log, show, branch, and remote tools.

## Prerequisite

Install `uv` so that `uvx` is available on `PATH`. The server is launched with `uvx mcp-server-git`; no project dependency or PAT is required.

## Verify in VS Code

1. Open this repository as the VS Code workspace and reload the window after changing `.mcp.json`.
2. Confirm the `git` MCP server starts without an error.
3. Call `git_status` with this workspace's repository path and verify that the returned branch and working-tree status match the repository.
4. Call `git_diff_unstaged` and verify that it returns the current unstaged diff (or reports no unstaged changes).
5. Confirm that write tools such as `git_add`, `git_commit`, `git_checkout`, and `git_merge` are not available from this server.

A valid JSON file or a running server process alone does not confirm that an MCP tool call works. Record server startup and tool-call results separately when reporting validation.

This local Git server does not authenticate with GitHub and does not read `.env`. The local `.env` file and any PAT must never be added to source control.
