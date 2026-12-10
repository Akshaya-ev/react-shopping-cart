Status: Approved by Akshaya-EV_epam, 2026-12-01

# Phase 4 — Implementation Plan

**Requirements:** [`requirements.md`](./requirements.md), including the approved Phase 1 addendum  
**Architecture:** [`architecture.md`](./architecture.md), including the approved Phase 2 alignment  
**Design review:** [`design-review.md`](./design-review.md), including the approved Phase 3 addendum  
**Initial Phase 4 approval:** Approved by Akshaya-EV_epam on 2026-11-30.  
**Plan alignment update:** Approved by Akshaya-EV_epam on 2026-11-30; DEC-01, ENV-01, and the dynamic `FLAT5` shortfall test scope are approved.

## Plan rules

- Task IDs provide traceability; related tasks can be implemented as approved work without requesting separate permission for each small edit.
- Honor task dependencies and `Blocked by` decisions. The original plan approval left product and baseline decisions unresolved; the approved Phase 1 addendum and completed ENV-01 now resolve those prerequisites.
- Start Phase 5 only after this plan has a named human approval and matching Phase 4 entry in `approvals.md`.
- Do not begin the remaining promo source tasks until this Phase 4 plan alignment update is approved.
- At the end of Phase 5, present the consolidated implementation diff and actual verification evidence for one human phase-level decision. Do not commit or push before explicit Phase 5 approval.

## Phase 5 execution status

- **DEC-01 — Complete:** All deferred product decisions were recorded in the approved Phase 1 requirements addendum.
- **ENV-01 — Complete:** The Node/npm and clean-install baseline is established, and the latest test, coverage, typecheck, and lint results are recorded in [`baseline.md`](./baseline.md).
- **PRICE-01, CART-01, UI-01, UI-02, UI-03 — Complete:** Approved pricing rules, reducer-based cart transitions, accessible promo controls, itemized totals, and final-total checkout/installments are implemented.
- **TEST-01 — Complete:** Focused pricing, cart-state, and cart UI tests cover the approved acceptance scenarios.
- **VERIFY-01 — Complete:** Automated checks, browser smoke verification, and the user's reported human UAT are recorded in [`verification.md`](./verification.md). Human UAT approval is recorded in [`approvals.md`](./approvals.md). The next workflow gate is explicit commit approval.

## Tasks

| ID        | Priority | Task                                                                                                                                                                                                                                                                                              | Dependencies                           | Blocked by                                                                                       | Affected files                                                                                                                                                        | Tests / evidence                                                                                                                                                                 | REQ / AC coverage                                                       |
| --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| DEC-01    | P0       | Resolve the deferred product decisions and update the requirements addendum if needed: `SAVE10`/`FREESHIP` eligibility, `FREESHIP` expiry, expiry timezone/date source, expiry and automatic-removal messages, installment divisor/format, and Subtotal precision for prices beyond two decimals. | None                                   | Complete; all decisions are in the approved requirements addendum.                               | `docs/requirements.md`, `docs/approvals.md`                                                                                                                           | Requirements review; no source tests.                                                                                                                                            | REQ-02, REQ-05, REQ-08; AC-02–AC-08                                     |
| ENV-01    | P0       | Agree and establish a reproducible supported Node/npm and dependency-install baseline. Reconcile the lockfile only with explicit human approval; rerun and document baseline tests, coverage, type-check, and lint. Triage pre-existing failures without lowering thresholds or masking them.     | None                                   | Complete; Node 22.23.5/npm 10.9.9, lockfile, and baseline decisions are resolved and documented. | `.nvmrc`, `package.json`, `package-lock.json` only if approved, `docs/baseline.md`                                                                                    | `npm ci`; baseline Jest, coverage, type-check, and lint commands. Record exact outcomes.                                                                                         | Non-functional verification prerequisite for all REQ/AC                 |
| PRICE-01  | P1       | Add typed promo definitions, normalization/validation, and pure subtotal/discount/shipping/total calculation using only approved rules and injected current date.                                                                                                                                 | DEC-01, ENV-01                         | None; all pricing rules and the test environment are approved.                                   | `src/contexts/cart-context/pricing.ts`, `src/models/index.ts`, `src/contexts/cart-context/__tests__/pricing.test.ts`                                                  | Focused tests for code matching, validation, expiry boundaries, eligibility and dynamic `FLAT5` shortfall, free-shipping cases, half-up rounding, discount cap, and total floor. | REQ-02, REQ-03, REQ-05, REQ-06; AC-02–AC-06, AC-08                      |
| CART-01   | P1       | Introduce typed active-promo and feedback state, and centralize add/remove/quantity/apply/remove-code transitions so product updates, revalidation, and removal messages are atomic; derive pricing from resulting state.                                                                         | DEC-01, PRICE-01                       | None; messages and date semantics are approved.                                                  | `src/contexts/cart-context/CartContextProvider.tsx`, `src/contexts/cart-context/useCart.ts`, `src/contexts/cart-context/useCartProducts.ts`, cart-context tests       | Hook/context tests for replacement, invalid-code preservation, removal, cart mutations, and automatic revalidation.                                                              | REQ-02, REQ-04, REQ-07; AC-03–AC-05, AC-07                              |
| UI-01     | P1       | Add the conditional promo input, Apply/Remove actions, accessible feedback, and empty-cart behavior to the cart.                                                                                                                                                                                  | CART-01                                | None; requirements and feedback copy are approved.                                               | `src/components/Cart/Cart.tsx`, `src/components/Cart/CartPromoCode.tsx` (or an equivalent small cart component), `src/components/Cart/style.ts`, cart component tests | React Testing Library coverage for visible/hidden input, normalization feedback, invalid and dynamic ineligible feedback, apply, replace, remove, and auto-removal message.      | REQ-01, REQ-02, REQ-04, REQ-07, REQ-08; AC-01, AC-03–AC-05, AC-07–AC-08 |
| UI-02     | P1       | Render Subtotal, Discount with applied code, Shipping, and Total in a responsive cart layout; use the approved formatted values.                                                                                                                                                                  | PRICE-01, CART-01                      | None; subtotal precision and display rules are approved.                                         | `src/components/Cart/Cart.tsx`, `src/components/Cart/style.ts`, cart component tests                                                                                  | Component tests for breakdown values and responsive/accessibility assertions where the existing test setup permits.                                                              | REQ-05, REQ-06; AC-01, AC-02, AC-06–AC-08                               |
| UI-03     | P1       | Use final Total in Checkout confirmation and installment hint, preserving the approved interaction and installment calculation rule.                                                                                                                                                              | UI-02, DEC-01                          | None; final-total and installment behavior are approved.                                         | `src/components/Cart/Cart.tsx`, cart component tests                                                                                                                  | Component tests that checkout and installment output use final Total and expected approved installment behavior.                                                                 | REQ-08; AC-08                                                           |
| TEST-01   | P1       | Complete focused BDD-style cart integration tests and trace each acceptance scenario to an automated test.                                                                                                                                                                                        | PRICE-01, CART-01, UI-01, UI-02, UI-03 | Dependent implementation tasks and DEC-01.                                                       | Existing `src/contexts/cart-context/__tests__/` and `src/components/Cart/` test files                                                                                 | Focused Jest and React Testing Library suites; preserve unrelated snapshots unless intentional UI changes are reviewed.                                                          | REQ-01–REQ-08; AC-01–AC-08                                              |
| VERIFY-01 | P1       | Run full verification, report coverage against the configured thresholds, and prepare manual UAT for all eight acceptance criteria.                                                                                                                                                               | TEST-01, ENV-01                        | None beyond dependent implementation tasks; manual browser UAT remains required.                 | `docs/verification.md`; no source changes unless separately approved                                                                                                  | `npm test -- --watchAll=false`, `npm test -- --coverage --watchAll=false`, `npm run typecheck`, `npm run lint`, and human-run browser UAT.                                       | REQ-01–REQ-08; AC-01–AC-08                                              |

## Dependency order

```text
DEC-01 ──┬──> PRICE-01 ──> CART-01 ──┬──> UI-01 ──┐
         │                           └──> UI-02 ──┼──> UI-03 ──┐
ENV-01 ──┴───────────────────────────────────────┘            │
                         UI-01 + UI-02 + UI-03 ──> TEST-01 ──> VERIFY-01
```

`ENV-01` is also a prerequisite for relying on automated checks and commit hooks. `DEC-01` must be completed before any task that depends on a deferred product rule. A task remains blocked until its listed decisions and dependencies are resolved.

## Traceability

| Acceptance criterion | Planned tasks                                |
| -------------------- | -------------------------------------------- |
| AC-01                | UI-01, UI-02, TEST-01, VERIFY-01             |
| AC-02                | PRICE-01, UI-02, TEST-01, VERIFY-01          |
| AC-03                | PRICE-01, CART-01, UI-01, TEST-01, VERIFY-01 |
| AC-04                | DEC-01, PRICE-01, UI-01, TEST-01, VERIFY-01  |
| AC-05                | CART-01, UI-01, TEST-01, VERIFY-01           |
| AC-06                | PRICE-01, UI-02, TEST-01, VERIFY-01          |
| AC-07                | CART-01, UI-01, TEST-01, VERIFY-01           |
| AC-08                | UI-02, UI-03, TEST-01, VERIFY-01             |

| Requirement | Planned tasks                                        |
| ----------- | ---------------------------------------------------- |
| REQ-01      | UI-01, TEST-01, VERIFY-01                            |
| REQ-02      | DEC-01, PRICE-01, CART-01, UI-01, TEST-01, VERIFY-01 |
| REQ-03      | PRICE-01, TEST-01, VERIFY-01                         |
| REQ-04      | CART-01, UI-01, TEST-01, VERIFY-01                   |
| REQ-05      | PRICE-01, UI-02, TEST-01, VERIFY-01                  |
| REQ-06      | PRICE-01, UI-02, TEST-01, VERIFY-01                  |
| REQ-07      | CART-01, UI-01, TEST-01, VERIFY-01                   |
| REQ-08      | UI-01, UI-03, TEST-01, VERIFY-01                     |

## Phase 4 validation checklist

- [x] Every task has an ID, priority, dependency information, blocked-by details, affected files, tests/evidence, and REQ/AC traceability.
- [x] Every approved acceptance criterion and requirement maps to at least one task.
- [x] The original plan recorded deferred business decisions and baseline/toolchain risks as explicit blockers; the completed Phase 5 items below resolve them without changing thresholds or inventing rules.
- [x] One consolidated human review and approval is recorded in [`approvals.md`](./approvals.md).

## Phase 4 plan alignment validation

- [x] DEC-01 decisions and ENV-01 baseline completion are traceable to approved artifacts and test evidence.
- [x] Remaining task blockers reflect only approved rules and actual dependencies.
- [x] Human review of this plan alignment update; approval recorded in [`approvals.md`](./approvals.md).

## Phase 4 dynamic `FLAT5` feedback alignment validation

- [x] The approved dynamic shortfall behavior is traced to PRICE-01 and UI-01 tests.
- [x] No task dependencies or REQ/AC traceability changed.
- [x] Human review of this plan clarification; approval recorded in [`approvals.md`](./approvals.md).

## Supplemental Phase 4 plan — local Git MCP validation

**Status: Approved by Akshaya-EV_epam, 2026-12-03**

**Scope:** Prepare a small, local-Git-only change that can be reviewed in a PR and then verified in VS Code. This does not add GitHub MCP access and does not use a PAT. The existing `.env` remains ignored and is not part of this work.

| ID     | Task                                                                                                                                                                         | Affected files                  | Acceptance evidence                                                                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| MCP-01 | Make the workspace `.mcp.json` repository-scoped and portable rather than tied to one developer's absolute Windows path. Preserve the explicit read-only Git tool allowlist. | `.mcp.json`                     | Valid configuration; server starts for this workspace; only the approved read-only Git tools are available.                                                              |
| MCP-02 | Document the runtime prerequisite and a short VS Code smoke-test procedure, distinguishing config/JSON validation from a successful MCP tool call.                           | `docs/mcp-setup.md`             | Instructions identify how to verify `git_status` and a diff tool, and explain that success requires an actual call through the VS Code MCP host.                         |
| MCP-03 | Verify the configuration and run the real MCP smoke test when the required runtime is available; confirm no PAT or other secret is included in tracked changes.              | No additional files anticipated | JSON validation and a successful VS Code MCP tool call are reported separately; `git check-ignore .env` confirms the local environment file stays untracked and ignored. |

**Constraints and open validation prerequisite:** Do not expose Git write tools or add credentials. The current environment previously lacked `uvx`; if it remains unavailable, install/enable the server runtime before claiming the MCP tool call was verified. A JSON parse alone is not evidence that MCP works.

**PR contents:** `.mcp.json` and `docs/mcp-setup.md` only, unless a blocker requires the plan to be revisited. Do not include `.env`. No commit, push, or PR publication until the plan is approved and implementation/verification evidence is presented at the applicable human gates.

## Supplemental Phase 4 plan — migrate phase prompts to skills

**Status: Approved by Akshaya-EV_epam, 2026-12-09**

**Goal:** Replace the ten phase prompt files with equivalent project skills, preserving their workflow instructions and human approval gates. Keep role agents and existing general-purpose skills intact; do not change product requirements or application code.

| ID       | Priority | Task                                                                                                                                                              | Dependencies | Affected files                                                                          | Validation evidence                                                                                                      |
| -------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| SKILL-01 | P1       | Create phase-specific `SKILL.md` files for Phases 0–9 by moving the corresponding prompt's instructions into the skill body and adapting only required metadata.  | None         | `.github/skills/phase-0-setup/SKILL.md` through `.github/skills/phase-9-merge/SKILL.md` | Each skill retains the source phase's role, inputs, artifact, required validation, human gate, and stop conditions.      |
| SKILL-02 | P1       | Remove the obsolete prompt files and update repository documentation/setup instructions to describe skills instead of prompts.                                    | SKILL-01     | `.github/prompts/phase-*.prompt.md` (delete); `README.md`; Phase 0 setup skill          | No active README/workflow references to runtime prompt files; the plan retains deleted paths for migration traceability. |
| SKILL-03 | P1       | Verify the migration is documentation-only, all ten phases have valid skill metadata and source coverage, and existing approval/agent instructions remain intact. | SKILL-01,02  | No additional files anticipated                                                         | Enumerated source-to-skill coverage; front-matter/name checks; scoped diff and repository search; no app tests required. |

**Constraints:** Do not change agent responsibilities, approval policy, or product rules. Do not delete the existing `pricing-rules` or `bdd-testing` skills. Preserve Phase 8 publication and Phase 9 merge as separate human approval gates. No commit, push, or PR publication before the applicable Phase 5, Phase 6, and Phase 8 decisions.

## Supplemental Phase 4 plan — GitHub PR workflow automation

**Status: Approved by Akshaya-EV_epam, 2026-12-09**

**Amendment:** The approved OAuth authentication choice and hosted-server setup below were superseded by the human-approved PAT-backed local-server amendment in [`github-pat-auth-plan.md`](./github-pat-auth-plan.md) on 2026-12-09. That amendment is the controlling plan for current Phase 5 work; the original plan text remains for decision traceability.

**Goal:** Enable the existing Phase 8–9 workflow to create and inspect GitHub pull requests and merge only after explicit human authorization. The current authentication design is the approved local Docker-based GitHub MCP launcher that reads the PAT from ignored `.env`; the prior hosted OAuth design is superseded. Keep the existing local Git MCP read-only and never put a PAT in tracked configuration.

| ID    | Priority | Task                                                                                                                                                                                                                                                                                              | Dependencies      | Affected files                                                                                                                                                                                                                                                                 | Validation evidence                                                                                                                                                           |
| ----- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GH-01 | P1       | Add narrowly scoped local stdio GitHub MCP server entries for PR operations and read-only Actions inspection, using the approved PAT-backed launcher and tool allowlists; do not enable auto-merge.                                                                                               | PAT plan approved | `.mcp.json`, `scripts/github-mcp-launcher.cjs`                                                                                                                                                                                                                                 | Valid config; Docker starts the official server; PR and Actions tools are allowlisted separately; PAT is passed only through process environment and not in config/arguments. |
| GH-02 | P1       | Update Phase 8–9 skills, orchestration, PR-author, and merge-agent instructions so the orchestrator can create a PR only after approval of its exact details, then merge only after a separate approval for the exact PR and method. Keep the PR author and merge-readiness assessment read-only. | GH-01             | `.github/agents/orchestration.agent.md`, `.github/agents/pr-author.agent.md`, `.github/agents/merge-agent.agent.md`, `.github/skills/phase-0-setup/SKILL.md`, `.github/skills/phase-8-pr/SKILL.md`, `.github/skills/phase-9-merge/SKILL.md`, `.github/copilot-instructions.md` | Clear phase handoffs; explicit approval before PR publication and again before merge; check/review/permission evidence required; no auto-merge or branch-protection bypass.   |
| GH-03 | P1       | Document local PAT/Docker setup and the human-gated PR-to-merge procedure, including the limits of the local Git server and ignored project `.env`.                                                                                                                                               | GH-01, GH-02      | `docs/mcp-setup.md`, `README.md`                                                                                                                                                                                                                                               | Instructions explain token boundaries, minimum permissions, validation, and separate PR/merge gates without claiming untested capabilities.                                   |
| GH-04 | P1       | Validate the launcher and configuration with dummy-token tests, then verify server discovery and live read-only PR/Actions calls without creating or merging a test PR.                                                                                                                           | GH-01–03          | `docs/github-mcp-verification.md`                                                                                                                                                                                                                                              | Focused tests and JSON/tool allowlist checks pass; `.env` stays ignored; human records live read-only tool-call evidence and any limitations.                                 |

**Human-gate invariants:** Before Phase 8 publication, show the proposed title, body, head, base, draft state, and requested reviewers and wait for explicit authorization of that PR. Before Phase 9 merge, report the exact PR, live reviews, unresolved threads, checks, permissions, mergeability, and merge method; merge only after explicit authorization for that PR and method and only if repository requirements are satisfied. Do not enable auto-merge, approve reviews, dismiss requests, resolve threads, or bypass protections unless separately and explicitly authorized.

**Authentication decision:** Akshaya-EV_epam initially selected VS Code GitHub OAuth on 2026-12-09. That choice was superseded by the approved PAT-backed local-server amendment in [`github-pat-auth-plan.md`](./github-pat-auth-plan.md) on the same date.

**Approval status:** This supplemental plan was approved before implementation; the PAT-specific amendment and Phase 5 evidence are recorded in [`github-pat-auth-plan.md`](./github-pat-auth-plan.md) and [`github-mcp-verification.md`](./github-mcp-verification.md). This approval does not authorize PR publication or merging.
