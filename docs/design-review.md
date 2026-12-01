Status: Approved by Akshaya-EV_epam, 2026-11-30

# Phase 3 — Architecture Design Review

**Artifact reviewed:** [`architecture.md`](./architecture.md)  
**Requirements:** [`requirements.md`](./requirements.md)  
**Review mode:** Read-only  
**Initial Phase 3 review:** Approved by Akshaya-EV_epam on 2026-11-30; all seven recommendations were accepted together.
**Design-review addendum:** Approved by Akshaya-EV_epam on 2026-11-30; the updated architecture introduced no new design findings.
**Dynamic `FLAT5` feedback review:** Approved by Akshaya-EV_epam on 2026-11-30.
**Human triage:** All seven recommendations accepted together as the Phase 3 decision. The human requested one consolidated approval checkpoint per phase, not separate prompts for individual findings or small actions.

## Summary

The proposed direction is appropriately small for this client-side application: reuse the existing React Context/hooks and styled-components, keep pricing logic pure, and avoid new dependencies or backend scope. The requirements and architecture make the major business-rule unknowns visible.

All seven recommendations were accepted together at the Phase 3 human checkpoint and applied to [`architecture.md`](./architecture.md). The remaining product and baseline decisions are explicitly carried forward as blockers in the Phase 4 plan rather than assumed.

## Findings

### DR-01 — Cart mutation and promo revalidation need one atomic owner

- **Severity:** High
- **Evidence:** [`useCartProducts.ts`](../src/contexts/cart-context/useCartProducts.ts) currently changes product state and recalculates totals in separate calls. The architecture proposes that `useCartProducts` owns cart mutations, `useCart` exposes promo actions, and the context owns active-code and feedback state, but it does not define the single transition that coordinates these responsibilities.
- **Risk:** A cart update can temporarily or persistently leave an ineligible code active, show stale feedback, or calculate the breakdown from products and promo state that were not updated together. Derived pricing alone cannot clear an invalid active code or create the required removal message.
- **Recommendation:** Define one cart-facing action/reducer boundary for add, remove, quantity change, apply, and remove-code transitions. Each cart mutation should update products, revalidate/clear the active code, and set feedback as one logical state transition; derive pricing only from the resulting state.
- **Human decision:** Accepted in the Phase 3 group decision; centralize cart/promo transitions to avoid stale state.

### DR-02 — Promo configuration is not complete enough to define every validation outcome

- **Severity:** High
- **Evidence:** [`requirements.md`](./requirements.md) records unresolved `SAVE10`/`FREESHIP` eligibility and `FREESHIP` expiry. The architecture correctly says not to invent these values.
- **Risk:** REQ-02 requires validation against configured rules, but implementation and acceptance tests cannot conclusively determine validity for those codes until the remaining rules are decided.
- **Recommendation:** Resolve these decisions before planning the affected promo tasks, or explicitly mark those tasks blocked and restrict implementation to confirmed behavior. Do not silently interpret “not specified” as “no restriction.”
- **Human decision:** Accepted in the Phase 3 group decision; leave unresolved rules as explicit blockers rather than inventing eligibility.

### DR-03 — Expiry boundary and user feedback need defined behavior

- **Severity:** High
- **Evidence:** The approved requirements specify inclusive dates and injectable time but leave the production timezone/date source and expired-code/automatic-removal message copy open.
- **Risk:** The same instant could produce different validity outcomes in different local timezones. The UI also cannot satisfy visible expiry/removal feedback consistently without approved message behavior.
- **Recommendation:** Select a production timezone/date source and approve the messages before implementing expiry validation and its UI. Keep the clock injectable for deterministic tests.
- **Human decision:** Accepted in the Phase 3 group decision; keep production date semantics and message copy as blockers.

### DR-04 — Money precision for source prices with more than two decimals is unresolved

- **Severity:** Medium
- **Evidence:** [`requirements.md`](./requirements.md) requires half-up rounding and one rounding of percentage discount but leaves the precision of Subtotal before discount calculation open. The existing formatter in [`formatPrice.ts`](../src/utils/formatPrice.ts) formats values to two decimals; it does not define calculation precision.
- **Risk:** Different intermediate rounding choices can produce different discount and final-total values for prices with fractions of a cent.
- **Recommendation:** Decide whether product prices are guaranteed to be cent-precision or define the subtotal calculation/rounding point before choosing the internal money representation. Add boundary tests for the selected rule.
- **Human decision:** Accepted in the Phase 3 group decision; do not select a precision strategy until requirements are clarified.

### DR-05 — Fixed-height cart footer may not fit the added controls and breakdown

- **Severity:** Medium
- **Evidence:** [`Cart/style.ts`](../src/components/Cart/style.ts) positions `CartFooter` at the bottom with a fixed `height: 200px`; [`Cart.tsx`](../src/components/Cart/Cart.tsx) currently renders only the subtotal, installment hint, and Checkout button there.
- **Risk:** Adding a promo form, feedback, and four pricing rows can exceed the current footer height, overlap cart products, or hide controls on smaller viewports.
- **Recommendation:** Include responsive layout behavior in the design: avoid relying on the current fixed footer height, and ensure the cart content remains scrollable with the complete breakdown and Checkout control visible. Validate at narrow and short viewport sizes during UAT.
- **Human decision:** Accepted in the Phase 3 group decision; make the expanded cart layout responsive and avoid relying on a fixed footer height.

### DR-06 — Installment count/format is not determined by “use the final Total”

- **Severity:** Medium
- **Evidence:** [`useCartTotal.ts`](../src/contexts/cart-context/useCartTotal.ts) selects the maximum `installments` value across products; [`Cart.tsx`](../src/components/Cart/Cart.tsx) divides the current subtotal by that count. REQ-08 says the installment hint shall use final Total but does not state whether to preserve the divisor or how to round the displayed installment amount.
- **Risk:** Replacing only the numerator could preserve current behavior, but the divisor/rounding may not represent the intended checkout terms.
- **Recommendation:** Confirm whether the maximum existing product installment count remains the divisor, and specify how the per-installment amount is rounded. Until then, keep the implementation task blocked or carry the exact assumption for human approval.
- **Human decision:** Accepted in the Phase 3 group decision; keep installment divisor and rounding unresolved until specified.

### DR-07 — Current baseline checks make the proposed commit gate fail

- **Severity:** High
- **Evidence:** [`baseline.md`](./baseline.md) records failing Jest snapshots/tests, type-check, lint, and coverage thresholds. [`package.json`](../package.json) configures the pre-commit hook to run type-check, lint, and the full test suite.
- **Risk:** With the recorded baseline, a Phase 5 task commit will fail the configured pre-commit checks even when the new task is correct. The Phase 5 post-edit hook will also report the existing lint/type-check failures.
- **Recommendation:** Before implementation, agree how to handle baseline failures: use the repository-supported Node version and resolve environment/lockfile issues, identify and approve in-scope baseline fixes, or explicitly approve a temporary verification strategy that does not conceal failures. Do not weaken coverage thresholds or suppress failures without human approval.
- **Human decision:** Accepted in the Phase 3 group decision; resolve the baseline/toolchain strategy before implementation validation depends on it.

## Design review checklist

- [x] Reviewed the proposal against the approved story, requirements, and inspected cart implementation.
- [x] Considered pricing boundaries, expiry/revalidation, state synchronization, and snapshot/test readiness.
- [x] Did not edit the architecture or source code.
- [x] Human reviewed and accepted all recommendations together at the phase-level gate.
- [x] Accepted recommendations are reflected in [`architecture.md`](./architecture.md); the addendum below records which earlier blockers have since been resolved.
- [x] Human approved the completed design-review artifact and the decision is recorded in [`approvals.md`](./approvals.md).

## Phase 3 design-review addendum

**Review date:** 2026-11-30  
**Artifacts reviewed:** Updated [`architecture.md`](./architecture.md) against the approved [`requirements.md`](./requirements.md) addendum.  
**Review mode:** Read-only; no source changes or new dependencies.

The approved requirements resolve the business-rule uncertainties from the initial design review. The architecture's design structure remains unchanged, and the previously accepted recommendations continue to apply. No new architecture-level finding was identified.

| Finding                                             | Current disposition                                                                                                                                                               |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DR-01 — Atomic cart mutation and promo revalidation | Remains an implementation constraint: one cart transition boundary must coordinate product updates, active-code revalidation, and feedback.                                       |
| DR-02 — Promo configuration                         | Resolved: `SAVE10` and `FREESHIP` have no additional restrictions; `FREESHIP` does not expire. The `FLAT5` minimum-spend feedback reports the dynamic amount remaining to $30.00. |
| DR-03 — Expiry and feedback                         | Resolved: inclusive expiry uses an injected UTC calendar date; expired and automatic-removal messages are approved.                                                               |
| DR-04 — Money precision                             | Resolved: calculations retain source precision, with the approved `SAVE10` discount rounding and two-decimal display rules.                                                       |
| DR-05 — Cart footer layout                          | Remains an implementation and UAT constraint: the expanded breakdown must fit responsively without relying on the fixed footer height.                                            |
| DR-06 — Installment behavior                        | Resolved: use the maximum item installment count, divide final Total by it, display to two decimals, and omit the hint when there are no installments.                            |
| DR-07 — Baseline checks                             | Resolved: supported Node/npm and clean install are established; test, coverage, and typecheck pass; lint exits successfully with two existing warnings.                           |

### Addendum validation

- [x] Confirmed each previously deferred business decision against the approved requirements addendum.
- [x] Confirmed DR-01 and DR-05 remain explicit implementation/UAT constraints.
- [x] Confirmed no new architecture-level finding or source change is required.
- [x] Human review of this design-review addendum; approval recorded in [`approvals.md`](./approvals.md).

## Phase 3 dynamic `FLAT5` feedback review

**Review date:** 2026-11-30  
**Artifacts reviewed:** Updated [`architecture.md`](./architecture.md) against the approved `FLAT5` feedback clarification in [`requirements.md`](./requirements.md).  
**Review mode:** Read-only; no source changes or new dependencies.

The architecture uses the pre-discount Subtotal to calculate the remaining amount to the `$30.00` eligibility threshold and formats that amount under the approved two-decimal display rule. This is consistent with the requirements and existing pure-pricing design. No new architecture-level finding was identified.

### Clarification review validation

- [x] Confirmed the message calculation uses the approved threshold and pre-discount Subtotal.
- [x] Confirmed displayed shortfall follows the approved two-decimal formatting rule.
- [x] No changes to the previously reviewed state flow or responsive cart design are required.
- [x] Human review of this design-review clarification; approval recorded in [`approvals.md`](./approvals.md).
