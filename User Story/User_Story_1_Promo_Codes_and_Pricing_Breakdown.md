# Promo Codes and Discounts with Pricing Breakdown

## User story

As a shopper browsing the store, I want to apply a promo code in my cart and see an itemized breakdown of subtotal, discount, shipping and total, so that I know exactly what I will pay and can take advantage of available offers before checking out.

## Requirements

### REQ-01: Promo Code Input

The cart shall provide a promo code input field and an Apply button whenever the cart contains at least one item.

### REQ-02: Promo Code Validation

The system shall validate an entered code against the configured promo rules. Validation covers existence, expiry (if defined) and minimum-spend eligibility. Matching shall be case-insensitive and ignore leading and trailing spaces.

### REQ-03: Supported Promo Types

The system shall support at least three promo types: percentage discount, fixed-amount discount and free shipping.

### REQ-04: Single Active Code

The system shall allow only one active promo code at a time. Applying a new valid code replaces the current one.

### REQ-05: Itemized Pricing Breakdown

The cart shall display an itemized breakdown: Subtotal, Discount (with the applied code), Shipping and Total. The Total is calculated as Subtotal − Discount + Shipping.

### REQ-06: Shipping Rule

The system shall apply the shipping rule. Shipping is free when all cart items are flagged isFreeShipping, when a free-shipping code is active, or when the free-shipping threshold is met. Otherwise a flat fee applies.

### REQ-07: Automatic Recalculation and Re-validation

The system shall recalculate the breakdown automatically whenever items are added, removed or have their quantity changed. It shall re-validate the active code and remove it, with a visible message, if it is no longer eligible.

### REQ-08: Remove Code and Final Total Usage

The shopper shall be able to remove an applied code. The Checkout confirmation and the installment hint shall use the final Total.
