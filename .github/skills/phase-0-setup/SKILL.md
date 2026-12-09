---
name: phase-0-setup
description: Set up and validate the repository's AI SDLC customizations.
---

# Phase 0 — Setup

Set up Phase 0 of the repository's AI SDLC using the existing project and approved workflow instructions. Inspect current Copilot/VS Code documentation before choosing formats. Create the project instructions, scoped instructions, phase-specific skills through Phase 9, role agents including the merge-readiness agent, pricing-rules and bdd-testing skills, local Git and GitHub PR MCP servers with least-privilege tools, human approval log, and hooks. The GitHub MCP launcher reads only `GITHUB_PERSONAL_ACCESS_TOKEN` from the ignored project `.env`; never inspect or print its value.

Use the existing project scripts and test conventions. Do not invent product pricing rules or report baseline checks that were not run. Record baseline test and coverage results. Present the complete customization inventory and validation evidence, then stop for a human to read and approve every file before Phase 1.
