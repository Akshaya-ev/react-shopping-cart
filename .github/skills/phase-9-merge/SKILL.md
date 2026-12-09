---
name: phase-9-merge
description: Assess pull-request readiness and coordinate the final human-gated merge phase.
---

# Phase 9 — Merge Readiness and Merge

Run Phase 9 only for an identified pull request after Phase 8 has published it. Read the current approved artifacts and approval log, then delegate a bounded, read-only merge-readiness assessment to `merge-agent`. The merge agent must use GitHub MCP read tools for live PR, review, thread, and check evidence, and return the report for the orchestrator to write. The Actions MCP instance is configured in read-only mode.

Present the exact PR identity/state, current head SHA, proposed merge method, required reviews and checks, permissions, mergeability, verification/security evidence, unresolved comments, risks, unknowns, and the proposed `docs/merge-readiness.md`. Stop for one consolidated human Phase 9 decision. Do not mark the artifact approved or record a human decision.

If the human explicitly authorizes merging that exact PR and merge method, use `github-pr/merge_pull_request` for that PR only. If checks, approvals, permissions, or the capability are missing, stop and report the blocker; never enable auto-merge, bypass branch protections, or substitute a local merge/push. After a successful action, verify the PR's merged state and merge commit from GitHub. Do not claim a merge that cannot be verified.
