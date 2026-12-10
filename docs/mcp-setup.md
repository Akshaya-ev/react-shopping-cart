# Git and GitHub MCP setup

The workspace-root `.mcp.json` configures three MCP servers:

- `git` is the local Git MCP server, confined to this repository and limited to read-only status, diff, log, show, branch, and remote tools.
- `github-pr` launches the official local GitHub MCP container with only the planned PR read/create/update/merge tools.
- `github-actions` launches a separate instance with only the planned Actions inspection tools and strict server-side read-only mode.

## Local Git prerequisite

Install `uv` so that `uvx` is available on `PATH`. The server is launched with `uvx mcp-server-git`; no project dependency or PAT is required.

## GitHub PAT and Docker

Install and start Docker Desktop. VS Code starts `scripts\github-mcp-launcher.cjs` for each GitHub MCP server. The launcher reads only `GITHUB_PERSONAL_ACCESS_TOKEN` from the ignored project `.env` file and passes the value to Docker through the child process environment. It does not place the token in `.mcp.json`, Docker arguments, or launcher output. Docker downloads the official `ghcr.io/github/github-mcp-server` image when needed.

Set the project `.env` key name to `GITHUB_PERSONAL_ACCESS_TOKEN`. Do not paste the token into chat, read it through an assistant/tool, or commit `.env`. The token has not been inspected or validated by this setup. If you think it was exposed, revoke it and create a replacement.

Use a fine-grained PAT restricted to the repository or repositories that need this workflow. The official GitHub REST API documentation identifies `Pull requests: read` for PR reads, `Pull requests: write` for PR creation/update/merge, and `Actions: read` for private-repository workflow-run and job-log reads. Repository access, the user's repository role, and organization policy must also permit the requested operation. The token must not receive contents-write permission for branch pushes in this workflow; branches are pushed separately through normal reviewed Git operations.

The PAT is present in the environment of the local Docker client and the running container. Anyone with access to the Docker daemon may be able to inspect a running container's environment; treat Docker access as access to this credential. Containers are started with `--rm` and are removed after the MCP server exits.

## Verify in VS Code

1. Open this repository as a workspace and reload VS Code after changing `.mcp.json`.
2. Confirm `git`, `github-pr`, and `github-actions` start without errors. A missing `.env` file/key or stopped Docker daemon should produce a safe explicit startup error.
3. Use a read-only PR call (`list_pull_requests` or `pull_request_read`) and a read-only Actions/check call. Do not test `create_pull_request`, `update_pull_request`, or `merge_pull_request` with a real write call without the corresponding Phase 8 or Phase 9 approval.
4. Confirm the PR server exposes only its configured PR tools, the Actions server exposes only its configured tools and rejects write operations, and the local Git server has no write tools.

The tool allowlists constrain available MCP tools but do not reduce the GitHub permissions granted by the PAT itself. Keep both controls least-privilege.

A valid JSON file or a running server process alone does not confirm that an MCP tool call works. Record server startup and live read-only tool-call results separately. Never test a real write operation without its phase-specific approval. The local Git server does not push branches; a branch must already be pushed before opening its PR.
