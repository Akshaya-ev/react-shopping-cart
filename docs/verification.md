Status: Approved by Akshaya-EV_epam, 2026-12-01

# Phase 5 Verification — Promo Codes and Pricing Breakdown

**Date:** 2026-12-01  
**Requirements:** [`requirements.md`](./requirements.md)  
**Implementation plan:** [`impl-plan.md`](./impl-plan.md)

## Automated checks

| Check           | Command                                   | Result                                                                                                                              |
| --------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Full Jest suite | `npm test -- --watchAll=false`            | Passed: 20/20 suites, 55/55 tests, and 12/12 snapshots.                                                                             |
| Coverage        | `npm test -- --coverage --watchAll=false` | Passed: 98.17% statements, 94.39% branches, 99.08% functions, and 98.13% lines. All configured thresholds were met without changes. |
| Type-check      | `npm run typecheck`                       | Passed.                                                                                                                             |
| Lint            | `npm run lint`                            | Passed with 0 errors and 2 pre-existing warnings in `src/commons/style/index.d.ts`.                                                 |

The focused pricing, cart-state, cart UI, and price-formatting tests also passed: 4/4 suites, 31/31 tests, and 1/1 snapshot. The cart-products snapshot was updated only after confirming the generated class change came from the intentional scrollable cart layout.

## Acceptance-criteria traceability

| Criterion | Automated evidence                                                                                                                                | Result  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| AC-01     | `Cart.test.tsx`: promo field is available with products and hidden for an empty cart.                                                             | Covered |
| AC-02     | `Cart.test.tsx`: $50 cart with `SAVE10`, discount, shipping, total, installment hint, and checkout; `pricing.test.ts`: half-up discount rounding. | Covered |
| AC-03     | `Cart.test.tsx`: unknown code leaves active code and total unchanged; `cart-state.test.ts`: invalid replacement preserves the active code.        | Covered |
| AC-04     | `Cart.test.tsx` and `pricing.test.ts`: dynamic shortfalls at $20, $25, and $29.99, plus the $30 eligibility boundary.                             | Covered |
| AC-05     | `Cart.test.tsx`: applying `FREESHIP` replaces `SAVE10` without stacking.                                                                          | Covered |
| AC-06     | `pricing.test.ts`: all-free-shipping cart, mixed cart fee, `FREESHIP`, and the $100 threshold.                                                    | Covered |
| AC-07     | `Cart.test.tsx` and `cart-state.test.ts`: cart removal invalidates `FLAT5`, removes the discount, and shows the approved message.                 | Covered |
| AC-08     | `Cart.test.tsx`: removing the code restores the undiscounted total; checkout uses the final total.                                                | Covered |

## Browser smoke check

The development server compiled successfully. In the local browser, adding a product and opening the cart showed the promo input, Apply control, itemized pricing breakdown, checkout, and installment hint. Applying `FREESHIP` displayed the accessible success message `Promo code FREESHIP applied`.

## Human UAT

**Result:** Passed. Akshaya-EV_epam manually tested `SAVE10`, `FREESHIP`, `FLAT5` including the shortfall message and automatic removal when Subtotal falls below $30.00, an invalid code, Remove promo code, and quantity and item changes. All tested behaviors passed.

This records the user's reported manual UAT; it does not claim independent observation or extend testing to scenarios the user did not report. Phase 5 implementation, verification, code review, and UAT approvals are recorded in [`approvals.md`](./approvals.md). No commit, push, or pull request has been made.
