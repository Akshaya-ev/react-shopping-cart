Status: Approved by Akshaya-EV_epam, 2026-11-30

# Promo Codes and Discounts with Pricing Breakdown

**Priority:** High  
**Phase:** 1 — Requirements  
**Initial Phase 1 approval:** Approved by Akshaya-EV_epam on 2026-11-25 with the open questions below explicitly deferred.  
**Requirements addendum:** The initial decision set and the dynamic `FLAT5` feedback clarification were approved by Akshaya-EV_epam on 2026-11-30.

## Product story

As a shopper browsing the store, I want to apply a promo code in my cart and see an itemized breakdown of subtotal, discount, shipping and total, so that I know exactly what I will pay and can take advantage of available offers before checking out.

## Acceptance criteria

- **AC-01:** Given the cart has at least one item, when the shopper opens the cart, then a promo code input, an Apply button and a pricing breakdown are visible. Given the cart is empty, then the promo input is not available.
- **AC-02:** Given the cart Subtotal is $50.00, when the shopper applies SAVE10, then the Discount shows −$5.00, the Total is reduced by $5.00 plus any shipping, and a success message with the code name is shown.
- **AC-03:** Given the shopper enters an unknown code (for example ABC123), when they click Apply, then the message "Promo code is not valid" is shown and the Subtotal, Discount and Total are unchanged.
- **AC-04:** Given FLAT5 requires a $30.00 minimum and the Subtotal is $20.00, when the shopper applies it, then the code is rejected with "Add $10.00 more to use this code" and no discount is applied.
- **AC-05:** Given SAVE10 is applied, when the shopper enters a different valid code, then only the new code is active and the previous discount is not combined with it.
- **AC-06:** Given all items in the cart have isFreeShipping = true, then Shipping shows $0.00. Given a mixed cart, then the flat shipping fee is shown. Given FREESHIP is applied, then Shipping shows $0.00 regardless of the items.
- **AC-07:** Given FLAT5 is applied on a $35.00 cart, when the shopper removes items so the Subtotal falls below $30.00, then the code is removed automatically, the Discount returns to $0.00 and the shopper is told why.
- **AC-08:** Given a code is applied, when the shopper clicks Remove on the code, then the breakdown reverts to the undiscounted values. When they click Checkout, then the confirmation shows the final Total including the discount and shipping. Totals are rounded to 2 decimals, never negative, and a 100% or oversized discount cannot push the Total below the shipping amount (or $0.00).

## Requirements

- **REQ-01 — Promo Code Input:** The cart shall provide a promo code input field and an Apply button whenever the cart contains at least one item.
- **REQ-02 — Promo Code Validation:** The system shall validate an entered code against the configured promo rules. Validation covers existence, expiry (if defined) and minimum-spend eligibility. Matching shall be case-insensitive and ignore leading and trailing spaces.
- **REQ-03 — Supported Promo Types:** The system shall support at least three promo types: percentage discount, fixed-amount discount and free shipping.
- **REQ-04 — Single Active Code:** The system shall allow only one active promo code at a time. Applying a new valid code replaces the current one.
- **REQ-05 — Itemized Pricing Breakdown:** The cart shall display an itemized breakdown: Subtotal, Discount (with the applied code), Shipping and Total. Total = Subtotal − Discount + Shipping.
- **REQ-06 — Shipping Rule:** Shipping is free when all cart items are flagged isFreeShipping, when a free-shipping code is active, or when the free-shipping threshold is met. Otherwise a flat fee applies.
- **REQ-07 — Automatic Recalculation and Re-validation:** The system shall recalculate the breakdown automatically whenever items are added, removed or have their quantity changed. It shall re-validate the active code and remove it, with a visible message, if it is no longer eligible.
- **REQ-08 — Remove Code and Final Total Usage:** The shopper shall be able to remove an applied code. The Checkout confirmation and the installment hint shall use the final Total.

## Confirmed business rules

### Configured codes

| Code       | Type and value                       | Eligibility                      | Expiry                             |
| ---------- | ------------------------------------ | -------------------------------- | ---------------------------------- |
| `SAVE10`   | Percentage discount: 10% of Subtotal | No additional restrictions       | Valid through 2026-12-31 inclusive |
| `FLAT5`    | Fixed discount: $5.00                | Subtotal must be at least $30.00 | Valid through 2026-12-30 inclusive |
| `FREESHIP` | Free shipping                        | No additional restrictions       | Does not expire                    |

- Only one code can be active. A newly applied valid code replaces the previous code; discounts do not stack.
- Code matching is case-insensitive and ignores leading and trailing whitespace.
- The expiry date is checked when Apply is clicked and again whenever an active code is revalidated after cart changes. Production expiry checks use the current UTC calendar date; the date must be injectable so tests do not depend on the real date.
- The specified expiry dates are inclusive.
- Expired-code feedback is exactly: “Sorry, this promo code has expired.”
- Automatic-removal feedback is exactly: “Your promo code was removed because your cart no longer qualifies.”
- `FLAT5` ineligibility feedback uses the dynamic amount remaining to the $30.00 minimum, formatted to two decimals using half-up rounding.

### Pricing and shipping

1. Subtotal is the sum of item price multiplied by quantity. Retain source precision during calculations; do not round Subtotal before discounts or eligibility-threshold comparisons.
2. `SAVE10` discounts 10% of Subtotal. Round this percentage discount to two decimal places once, using half-up rounding, before calculating Total.
3. `FLAT5` discounts $5.00 when Subtotal is at least $30.00. When it is rejected below the minimum, show the remaining amount needed to reach $30.00 in the message “Add $<amount> more to use this code”, formatted to two decimals using half-up rounding. For example, a $20.00 Subtotal shows “Add $10.00 more to use this code”; a $25.00 Subtotal shows “Add $5.00 more to use this code”. If an active `FLAT5` becomes ineligible after a cart change, remove it and show the approved automatic-removal message.
4. Discount must not exceed Subtotal. Total must not be negative or fall below Shipping; when Shipping is zero, the minimum Total is zero.
5. Shipping is $0.00 if all items in the non-empty cart have `isFreeShipping = true`, `FREESHIP` is active, or pre-discount Subtotal is at least $100.00. Otherwise Shipping is the flat $5.00 fee.
6. Total is Subtotal minus Discount plus Shipping. The free-shipping threshold and `FLAT5` minimum are both measured against pre-discount Subtotal.
7. Displayed money values use two decimal places with half-up rounding. Keep full precision in calculations except for the `SAVE10` discount, which is rounded once as specified above; use that rounded discount when calculating Total.
8. Removing the active code restores the undiscounted calculation. Preserve the existing Checkout alert interaction, but show the final Total including discount and shipping; the installment hint also uses the final Total.
9. The installment hint uses the highest installment count among cart items to divide the final Total, and displays the resulting installment amount to two decimal places. Preserve the existing behavior of omitting the hint when there are no installments.
10. The pricing breakdown updates immediately after applying or removing a code and after any cart item or quantity change.

## Assumptions

- The currency is USD, as shown by the supplied examples and dollar-denominated rules.
- The three named codes are the configured codes in scope for this story. No other code values or eligibility rules have been supplied.
- `SAVE10` and `FREESHIP` have no additional eligibility restrictions; `FLAT5` retains its stated $30.00 minimum.
- The flat shipping fee applies to any non-empty cart that does not meet one of the specified free-shipping conditions.
- Empty-cart promo input visibility is specified; whether the rest of the pricing breakdown is shown for an empty cart is not specified.

## Non-functional requirements

- Monetary calculations must follow the confirmed order and rounding rules, and must not produce a negative Total.
- Production expiry checks use the UTC calendar date, and the date used for expiry validation must be injectable for deterministic tests.
- Promo validation and pricing must recalculate when cart contents or quantities change, as specified by REQ-07.
- The visible pricing breakdown must update immediately after promo-code actions and cart changes.
- The implementation must preserve the existing application behavior except where approved requirements explicitly change it.

## Out of scope

- Server-side validation or persistence of promotions and totals is not defined by this client-side story.
- Additional promo codes, promo stacking, and eligibility rules beyond those listed above are not specified.
- Checkout payment processing and additional checkout behavior are not specified.

## Traceability

| Acceptance criterion | Requirement(s)         |
| -------------------- | ---------------------- |
| AC-01                | REQ-01, REQ-05         |
| AC-02                | REQ-02, REQ-03, REQ-05 |
| AC-03                | REQ-02                 |
| AC-04                | REQ-02, REQ-03         |
| AC-05                | REQ-04                 |
| AC-06                | REQ-03, REQ-05, REQ-06 |
| AC-07                | REQ-02, REQ-05, REQ-07 |
| AC-08                | REQ-04, REQ-05, REQ-08 |

| Requirement | Acceptance criterion(s)                  |
| ----------- | ---------------------------------------- |
| REQ-01      | AC-01                                    |
| REQ-02      | AC-02, AC-03, AC-04, AC-07               |
| REQ-03      | AC-02, AC-04, AC-06                      |
| REQ-04      | AC-05, AC-08                             |
| REQ-05      | AC-01, AC-02, AC-03, AC-06, AC-07, AC-08 |
| REQ-06      | AC-02, AC-06, AC-08                      |
| REQ-07      | AC-07                                    |
| REQ-08      | AC-08                                    |

## Phase 1 requirements addendum decisions

The human supplied these decisions after the initial Phase 1 approval:

- `SAVE10` and `FREESHIP` have no additional eligibility restrictions; `FREESHIP` does not expire.
- Production expiry checks use the UTC calendar date.
- Expired-code feedback: “Sorry, this promo code has expired.”
- Automatic-removal feedback: “Your promo code was removed because your cart no longer qualifies.”
- `FLAT5` ineligibility feedback uses the dynamic remaining amount; the amount and message format use the approved two-decimal display rule.
- Preserve the existing installment rule: divide the final Total by the highest item installment count and display the installment amount to two decimals.
- Retain full source precision for calculations and round displayed values to two decimals.
- Update the pricing breakdown immediately after promo actions and cart changes.
- Preserve the existing Checkout alert interaction while displaying the final Total, including discount and shipping.

No product-rule questions remain open for the approved story scope. The requirements addendum remains pending human review; the Phase 1 approval log must not be updated until that review is explicitly accepted.

## Phase 1 validation checklist

- [x] Captured the supplied story, AC-01 through AC-08, and REQ-01 through REQ-08.
- [x] Recorded supplied promotion values, eligibility, expiry dates, shipping amount and threshold, calculation order, rounding, and normalization.
- [x] Mapped each AC to requirements and each requirement to at least one AC.
- [x] Human review approved the draft with the listed open questions explicitly deferred.
- [x] Approval recorded in [`approvals.md`](./approvals.md).

## Phase 1 addendum validation checklist

- [x] Recorded the user's decisions for eligibility, expiry, UTC expiry checks, messages, precision, installments, immediate recalculation, and dynamic `FLAT5` feedback.
- [x] Preserved the original Phase 1 approval as historical evidence without treating it as approval of this addendum.
- [x] The initial requirements decision set was human-approved on 2026-11-30.
- [x] Human review of the revised `FLAT5` feedback clarification and its validation evidence; approval recorded in [`approvals.md`](./approvals.md).
