# Copilot instructions

## Project context

- This is a React 18 and TypeScript shopping-cart application. Follow the existing component, context, hook, Jest, React Testing Library, and styled-components patterns.
- Cart state and totals currently live under `src/contexts/cart-context`; inspect the current implementation before proposing changes.
- Keep pricing calculations in pure, testable functions where practical. The existing display formatter uses two decimal places; preserve that behavior.

## Engineering rules

- Treat the approved product story and `docs/requirements.md` as the only sources of business rules. Do not invent promotion values, eligibility, shipping fees or thresholds, expiry behavior, or rounding order. Ask the user when a decision is missing.
- Add or update focused tests for behavior changes. Preserve existing behavior unless an approved requirement explicitly changes it.
- Run `npm run typecheck`, `npm run lint`, and relevant Jest tests after implementation changes. Use `npm test -- --watchAll=false` for the full suite and `npm test -- --coverage --watchAll=false` for coverage.
- The configured coverage thresholds are 90% lines, functions, and statements, and 64% branches. Report actual results; do not lower thresholds to make a run pass.
- Do not add dependencies without a demonstrated need. Never put credentials or real customer data in source, tests, logs, or documentation.

## Human approval gates

- Work through the phases in the approved SDLC workflow. For every phase, show the proposed artifact and validation evidence, then stop for one consolidated human decision before advancing. Do not ask for separate approvals for each finding, file, or small action within a phase.
- Record each human decision in `docs/approvals.md`. Never mark a document approved or record a human approval on the user's behalf.
- Phase 5 source edits are blocked until `docs/impl-plan.md` is explicitly approved by a named human reviewer and recorded in the approval log. Once Phase 4 is approved, proceed within the approved plan without per-edit permission prompts.
- At the end of Phase 5, show the consolidated implementation diff and test results, then stop for the human's phase-level decision before Phase 6 or any commit. Never commit or push without explicit human approval.
- Treat Phase 8 PR publication and Phase 9 merge as separate gates. Phase 9 must assess live PR reviews, checks, permissions, mergeability, and unresolved blockers; missing evidence is not a pass. Never merge, bypass branch protection, or claim a merge without explicit human authorization for the exact PR and verification of the resulting merged state.
- Use the local GitHub MCP launcher and the ignored project `.env` only for the `GITHUB_PERSONAL_ACCESS_TOKEN` value. Never manually inspect or print the token, commit it, or pass it in command-line arguments. The launcher may read it from `.env` and pass it only through the Docker process environment. Show and obtain explicit human authorization for exact PR details before publication and again for the exact PR and merge method before merging. Do not enable auto-merge or treat tool consent as a substitute for workflow approval.
- Hooks and instructions are workflow safeguards, not a substitute for human review or repository permissions.

## Reporting

- Distinguish verified facts from assumptions and open questions.
- Do not claim a test, build, review, manual browser check, approval, or PR action happened unless it actually did. Report failures and checks that could not be run.
