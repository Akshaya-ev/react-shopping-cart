Status: Pending human review (Phase 5 baseline remediation update)

Phase 0 approval: Approved by Akshaya-EV_epam, 2026-11-25

# Phase 0 baseline

Record the baseline before implementing product changes. Do not modify configured coverage thresholds to make the baseline pass.

| Check      | Command                                   | Result                                                                                                                                                  |
| ---------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Test suite | `npm test -- --watchAll=false`            | Failed: 9 suites failed and 9 passed; 9 tests and 9 snapshots failed, 19 tests passed. Snapshot diffs include generated styled-components class names.  |
| Coverage   | `npm test -- --coverage --watchAll=false` | Failed configured thresholds: 90.68% statements, 51.72% branches, 88.65% functions, 91.51% lines. Branch and function thresholds were not met.          |
| Type-check | `npm run typecheck`                       | Failed with 10 existing errors in `src/contexts/cart-context/__tests__/useCartProducts.test.tsx`, `src/index.tsx`, and `src/utils/test/test-utils.tsx`. |
| Lint       | `npm run lint`                            | Failed with 7 existing errors and 2 warnings across tests and styled-components declarations.                                                           |

Configured Jest thresholds are 90% lines, functions, and statements, and 64% branches. Record the actual coverage percentages and any baseline failures after running the checks.

## Phase 5 baseline remediation update

The original Phase 0 results above are retained as historical evidence. Baseline remediation used the supported Node.js 22.23.5 and npm 10.9.9 runtime; `npm ci` completed successfully with the reconciled lockfile.

| Check      | Command                                   | Result                                                                                                                                  |
| ---------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Test suite | `npm test -- --watchAll=false`            | Passed: 18/18 suites, 34/34 tests, and 12/12 snapshots.                                                                                 |
| Coverage   | `npm test -- --coverage --watchAll=false` | Passed: 98.20% statements, 91.37% branches, 100% functions, and 98.15% lines. All configured thresholds were met without changing them. |
| Type-check | `npm run typecheck`                       | Passed.                                                                                                                                 |
| Lint       | `npm run lint`                            | Passed with 0 errors and 2 pre-existing warnings in `src/commons/style/index.d.ts`.                                                     |

Baseline fixes were limited to explicit React 18 provider child typings, correcting the readonly hook mock and outdated Testing Library queries, and adding behavior tests for existing cart, product, and filter paths. No promo-code behavior was implemented.

## Initial Phase 0 environment notes

- The repository declares Node.js `14.17.3` in `package.json` and `.nvmrc`.
- The available runtime was Node.js `26.12.0` with npm `11.20.0`, not the repository's declared Node version.
- `npm ci` failed because the existing lockfile's `ajv` and `json-schema-traverse` entries do not satisfy the dependency tree npm resolved. Dependencies were installed with `npm install --package-lock=false --ignore-scripts --no-audit --no-fund`; the lockfile was not changed. The resolved `styled-components` version was `5.3.11`.
- The baseline is not green. Phase 0 was approved with these failures documented as known risks; do not alter source, snapshots, thresholds, or the lockfile to mask them. Resolve the environment/dependency setup and explicitly scope existing failures before relying on the checks for Phase 5.

## Human review

The human approved Phase 0 and proceeded to Phase 1 with the failures above documented as known baseline risks. This approval does not mean the baseline checks passed or authorize changing thresholds, snapshots, source, or the lockfile.
