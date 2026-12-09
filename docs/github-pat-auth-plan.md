Status: Approved by Akshaya E V, 2026-12-09

# Phase 4 Amendment — PAT-backed GitHub MCP

**Purpose:** Replace the approved OAuth authentication choice for the GitHub PR workflow with a local GitHub MCP server that obtains its PAT from the ignored project `.env` file through a small local launcher. This Phase 4 amendment is approved; proceed to Phase 5 only within the tasks below. Do not expose the PAT in source, command-line arguments, logs, test output, or documentation.

**Current state:** The original approved plan in [`impl-plan.md`](./impl-plan.md) uses VS Code GitHub OAuth. This approved amendment replaced that authentication choice. The implementation and static configuration checks are complete: the OAuth-based working-tree changes were adapted to the PAT-backed launcher, and a token-free MCP handshake verified the configured tool lists. Phase 7 remains pending because actual PAT authentication and VS Code-host read-only GitHub calls have not been performed. Retain the existing Phase 8 and Phase 9 human approval gates.

## Proposed design

- Replace the hosted HTTP GitHub MCP entries with local stdio GitHub MCP server entries.
- Add a small Node.js launcher that reads only `GITHUB_PERSONAL_ACCESS_TOKEN` from the ignored project `.env`, validates that it is present, and starts the official local GitHub MCP server as a child process.
- Pass the token only through the child process environment. Never put it in `.mcp.json`, source code, arguments, logs, test output, or documentation. The launcher must fail explicitly if the `.env` file or required key is missing or invalid, without printing its value.
- Use the official GitHub MCP server's tool allowlist to expose only the existing planned PR tools (`create_pull_request`, `list_pull_requests`, `pull_request_read`, `update_pull_request`, `merge_pull_request`) and read-only Actions tools (`actions_get`, `actions_list`, `get_job_logs`). Keep client-side MCP tool allowlists and custom-agent permissions aligned.
- Preserve the current human gates: explicit approval of exact PR details before publication, a separate explicit authorization of the exact PR and merge method before merging, and no auto-merge or branch-protection bypass.
- Keep `.env` ignored. Do not inspect or copy the existing token during planning. The user must verify locally that the key name is `GITHUB_PERSONAL_ACCESS_TOKEN`; if a token may have been exposed, rotate it before use.

## Planned tasks

| ID     | Task                                                                                                                                                                                                                                                                                                | Affected files                                                                                            | Acceptance evidence                                                                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PAT-01 | Verify the official local server's supported stdio launch, exact tool allowlist interface, runtime prerequisites, and minimum required GitHub permissions for the selected tools. Confirm Docker availability before selecting the container launch path; stop for a human decision if unavailable. | `docs/mcp-setup.md`                                                                                       | Official documentation checked; runtime prerequisite and permissions documented without guessing.                                                       |
| PAT-02 | Implement a minimal Node.js launcher that reads the required key from the ignored `.env`, validates it, and passes it only as a child-process environment variable. Avoid shell interpolation and token-bearing command-line arguments; provide explicit safe errors and preserve MCP stdio.        | New local launcher under `scripts/`                                                                       | Focused tests with dummy values/stub child process cover missing key, valid key, argument/environment separation, and no secret in output.              |
| PAT-03 | Replace remote OAuth MCP entries with local stdio server entries and narrow server/client tool allowlists. Preserve separate logical PR and Actions tool access where supported.                                                                                                                    | `.mcp.json`                                                                                               | JSON/config validation; only approved tool names exposed; no literal credential or `.env` contents in tracked files.                                    |
| PAT-04 | Update orchestration, PR-author, merge-agent, Phase 0/8/9 skills, Copilot instructions, README, and MCP setup guidance for the local PAT-backed server while retaining read-only agent boundaries and separate PR/merge approvals.                                                                  | `.github/agents/`, `.github/skills/`, `.github/copilot-instructions.md`, `README.md`, `docs/mcp-setup.md` | Instructions consistently describe the launcher and secret boundary; PR-author and merge-agent remain read-only; only orchestration has PR write tools. |
| PAT-05 | Verify `.env` remains ignored; run focused launcher checks and repository-config checks; then have the human complete a VS Code startup and read-only PR/Actions smoke test. Do not make a test PR or merge.                                                                                        | `docs/github-mcp-verification.md`                                                                         | Exact checks/results recorded; live calls explicitly marked passed, failed, or unavailable; no secret values recorded.                                  |

## Prerequisites and open constraints

- The local GitHub MCP server requires a supported local runtime. Docker is the proposed launch path, but the daemon must be running before implementation. Do not install Docker, Go, or other tools without separate user authorization.
- Confirm the precise fine-grained token permissions needed for the selected GitHub MCP tools from current official documentation before implementation. Do not assume a token's scopes or use broader permissions than needed.
- The portable Copilot `mcpServers` configuration does not load project `.env` files directly. The launcher is required for the proposed `.env` source; do not replace it with a literal Authorization header or claim the existing file is already wired into MCP.
- The existing PAT has not been read or validated. Do not ask the user to paste it into chat or inspect it through tools.

## Phase 5 prerequisite check

- `docker --version`: Docker CLI is present (`29.6.1`).
- `docker info --format '{{.ServerVersion}}'`: now passes and reports Docker Engine `29.6.1`. The earlier failure was resolved after the user started Docker Desktop.
- `go version`: Go is not available on `PATH`.
- Node.js `v26.12.0` and npm `11.20.0` are available. No runtime was installed.
- `.env` was not read. The launcher expects the key name `GITHUB_PERSONAL_ACCESS_TOKEN`; the user must verify that name locally without sharing the value.
- The official image was pulled and reported server version `v2.3.0`. Its CLI help confirms stdio mode and `--tools`/`--read-only` flags. A token-free MCP handshake verified exact PR and Actions `tools/list` results against the two allowlists.

## Permission research

The official GitHub REST API documentation identifies `Pull requests: write` for creating and updating pull requests. Read-only PR operations use `Pull requests: read`. The selected Actions run/job and log endpoints are read-only and require repository read access; private repositories require the fine-grained `Actions: read` permission. GitHub repository access, user role, and organization policy still apply. Do not grant `Contents: write` for branch pushes as part of this MCP workflow; branches are pushed separately. Sources: [GitHub REST API endpoints for pull requests](https://docs.github.com/en/rest/pulls/pulls?apiVersion=2022-11-28), [workflow runs](https://docs.github.com/en/rest/actions/workflow-runs?apiVersion=2022-11-28), and [workflow jobs](https://docs.github.com/en/rest/actions/workflow-jobs?apiVersion=2022-11-28).

## Validation and phase gates

- No application source changes are planned.
- Use a dummy token and a stub child process for automated launcher tests; do not use the real PAT in tests or print secret values.
- After implementation, verify configuration and tool allowlists statically. The human must complete the local VS Code startup and read-only GitHub MCP calls before Phase 7 can be approved.
- This plan requires explicit Phase 4 approval recorded in [`approvals.md`](./approvals.md) before any implementation. Phase 7 remains pending until actual UAT results are reported and approved.

## References

- [GitHub MCP Server — remote and local setup](https://github.com/github/github-mcp-server/blob/main/README.md)
- [GitHub MCP Server — server configuration and tool restrictions](https://github.com/github/github-mcp-server/blob/main/docs/server-configuration.md)
- [VS Code — MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
