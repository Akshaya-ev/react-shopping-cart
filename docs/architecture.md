Status: Approved by Akshaya-EV_epam, 2026-11-30

# Promo Codes and Pricing Breakdown — Architecture

**Phase:** 2 — Architecture  
**Requirements:** [`requirements.md`](./requirements.md), including the approved Phase 1 addendum from 2026-11-30  
**Initial Phase 2 approval:** Approved by the human reviewer on 2026-11-25, based on the original requirements with open questions deferred.  
**Phase 3 update:** All seven design-review recommendations were accepted together on 2026-11-30; see [`design-review.md`](./design-review.md).
**Architecture alignment update:** Approved by Akshaya-EV_epam on 2026-11-30; the design structure remains unchanged while approved business decisions are incorporated.
**`FLAT5` feedback clarification:** Approved by Akshaya-EV_epam on 2026-11-30; the requirements specify a dynamic minimum-spend shortfall message.

## Codebase findings

- [`CartContextProvider.tsx`](../src/contexts/cart-context/CartContextProvider.tsx) currently owns cart visibility, products, and a stored `total`; `setTotal` is typed as `any`.
- [`useCartProducts.ts`](../src/contexts/cart-context/useCartProducts.ts) adds, removes, and changes quantities. Each mutation updates both products and totals through [`useCartTotal.ts`](../src/contexts/cart-context/useCartTotal.ts).
- [`useCartTotal.ts`](../src/contexts/cart-context/useCartTotal.ts) calculates quantity, the maximum product installment count, and subtotal. It currently has no promotion or shipping calculations.
- [`useCart.ts`](../src/contexts/cart-context/useCart.ts) composes cart operations and the current total hook. Cart consumers include [`Cart.tsx`](../src/components/Cart/Cart.tsx), [`CartProduct.tsx`](../src/components/Cart/CartProducts/CartProduct/CartProduct.tsx), and [`Product.tsx`](../src/components/Products/Product/Product.tsx).
- [`Cart.tsx`](../src/components/Cart/Cart.tsx) renders a subtotal and installment hint and uses a browser alert for checkout. It currently has no promo input or itemized pricing breakdown.
- [`Cart/style.ts`](../src/components/Cart/style.ts) contains the cart footer and checkout styling; reuse its styled-components pattern for the promo and breakdown UI.
- [`models/index.ts`](../src/models/index.ts) already defines `ICartProduct.isFreeShipping`, but `ICartTotal` has no discount or shipping fields.
- The project uses React Context and hooks, TypeScript, styled-components, Jest, and React Testing Library. No new dependency is proposed.

## Proposed design

### Pricing domain

Add a small pure pricing module under `src/contexts/cart-context/` (for example `pricing.ts`) to keep cart-specific pricing behavior close to the context:

- Define typed promo definitions for the confirmed code types and values; do not introduce eligibility or expiry rules beyond the approved requirements.
- Normalize entered codes by trimming surrounding whitespace and comparing case-insensitively.
- Configure `SAVE10` with no additional eligibility restrictions, `FLAT5` with its approved $30.00 minimum, and `FREESHIP` with no additional restrictions or expiry.
- Validate the inclusive expiry dates for `SAVE10` and `FLAT5` against an injected UTC calendar date. `FREESHIP` has no expiry.
- Calculate subtotal, discount, shipping, and final total from the products and active code. Retain source precision during calculations and eligibility checks; round the `SAVE10` discount to two decimals once using half-up rounding before calculating Total. Format displayed money to two decimals.
- Return enough validation detail for callers to retain the existing active code on a rejected replacement and to show the approved feedback: “Promo code is not valid”, “Add $<remaining> more to use this code” (where `<remaining>` is $30.00 minus the pre-discount Subtotal, formatted to two decimals), “Sorry, this promo code has expired.”, and “Your promo code was removed because your cart no longer qualifies.”
- Use typed money/pricing interfaces rather than the current untyped total setter. Keep the calculation order, discount cap, and total floor in one pure, independently tested function.

Suggested calculation result:

```text
CartPricing
  subtotal
  discount
  shipping
  total
  productQuantity
  installments (highest count among cart items)
  appliedCode
```

Divide final Total by `installments` for the hint, display the amount to two decimals, and omit the hint when the count is zero.

### Cart state and derived pricing

- Keep products and cart visibility in `CartContextProvider`.
- Add typed state for the single active promo code and the current visible promo feedback.
- Prefer deriving pricing from products and the active code through the pure pricing module instead of separately storing another total snapshot. This removes the current possibility that product state and totals drift apart.
- Make the cart context's reducer or equivalent single cart-action boundary own product mutations, promo changes, and feedback together. Have `useCart` expose those actions and derived pricing as the cart-facing API. Do not split mutation ownership between `useCartProducts` and a second promo controller.
- On a valid Apply, replace the active code and immediately update the breakdown. On an invalid Apply, preserve the current active code and its pricing, and update the feedback message. On Remove, clear the code and immediately recalculate.
- On add/remove/quantity changes, one logical state transition must revalidate the active code against the updated product list and supplied current date. If invalid or no longer eligible, clear the code, expose a visible reason, and derive the no-code pricing for the same updated cart.
- Do not add a background expiry timer: the requirements specify validation at Apply and cart-change revalidation. A different expiry lifecycle would need product approval.

### Cart presentation and checkout

- Add a promo input and Apply button to the open cart only when it has at least one product.
- Extend the cart footer with the itemized Subtotal, Discount (including the active code where present), Shipping, and Total, using the existing two-decimal formatter and styled-components conventions. Update the displayed breakdown immediately after promo actions and cart changes. Replace reliance on its fixed 200px height with a responsive layout that keeps cart items scrollable and the breakdown and Checkout control visible.
- Display validation and automatic-removal feedback in the cart, associated accessibly with the promo input.
- Preserve the existing browser-alert interaction for Checkout, but show the derived final Total including discount and shipping.
- Make the installment hint use final Total divided by the maximum `installments` value among cart products; format the installment amount to two decimals and omit the hint when the count is zero.
- Keep `isFreeShipping` as the existing product-level shipping signal. An empty cart is not eligible for the “all items are free shipping” shortcut; the promo input remains hidden as AC-01 requires.

## Data flow

```mermaid
flowchart TD
  UI[Cart UI: promo input, breakdown, checkout] --> API[useCart cart facade]
  API --> VALIDATE[Pure promo validation]
  API --> TRANSITION[Single cart state transition]
  PRODUCT[Product/cart actions] --> API
  VALIDATE --> TRANSITION
  TRANSITION --> STATE[Cart context: products, active code, feedback]
  STATE --> PRICING[Pure pricing calculation]
  CLOCK[Injected current date] --> VALIDATE
  PRICING --> UI
```

1. The UI submits the entered code through `useCart`.
2. Pure validation normalizes the code and evaluates configured rules using subtotal and an injected date.
3. The context stores only cart inputs and promo interaction state; pricing is derived from the current product list and active code.
4. A single cart-state transition handles product mutation, active-code revalidation, and removal feedback before pricing is derived; consumers never observe a new product list with stale eligibility state.
5. The cart UI formats the returned breakdown and uses the same final Total for checkout and installment display.

## Technology choices and scope

- Reuse React Context, existing custom hooks, TypeScript interfaces, styled-components, `formatPrice`, Jest, and React Testing Library.
- Add no dependencies, backend services, persistence, or new application-wide state library.
- Keep eligibility, calculation, and rounding in pure functions; keep form state and presentation in the cart UI.
- Keep promo configuration client-side for this story. Server-side price validation is not part of this phase.

## Open decisions carried forward

The approved Phase 1 addendum resolves the previously deferred eligibility, expiry, date, feedback, checkout/installment, precision, and live-update decisions. No product-rule decisions remain open for the approved story scope. The design-review recommendations remain applicable; the proposed architecture structure has not changed.

The Phase 5 baseline blocker is resolved and documented in [`baseline.md`](./baseline.md): Node.js 22.23.5/npm 10.9.9, successful `npm ci`, passing tests/typecheck/coverage, and lint with zero errors and two existing declaration-file warnings. Coverage thresholds remain unchanged.

## Phase 2 validation checklist

- [x] Architecture is grounded in the inspected cart context, pricing hook, models, and cart UI.
- [x] Responsibilities, state flow, pricing boundary, current technologies, and Mermaid data flow are documented.
- [x] Deferred business decisions are explicit and remain unresolved.
- [x] Human review and approval recorded in [`approvals.md`](./approvals.md).
- [x] The Phase 3 recommendations were accepted and applied; the then-deferred product decisions are now resolved in the approved Phase 1 addendum.

## Phase 2 architecture alignment validation

- [x] The approved Phase 1 decisions are reflected without changing the existing design structure.
- [x] The baseline prerequisite and remaining implementation dependencies are identified.
- [x] Human review of this architecture alignment update; approval recorded in [`approvals.md`](./approvals.md).

## Phase 2 `FLAT5` feedback clarification validation

- [x] The dynamic minimum-spend shortfall message from the approved requirements is reflected in the pricing design.
- [x] No architecture structure or state-flow changes are introduced.
- [x] Human review of this architecture clarification; approval recorded in [`approvals.md`](./approvals.md).
