import { mockCartProducts } from 'utils/test/mocks';

import { cartReducer, initialCartState } from '../cart-state';

describe('[contexts] - cart state transitions', () => {
  test('Given an active code, When an invalid replacement is applied, Then the active code and pricing state are preserved', () => {
    let state = cartReducer(initialCartState, {
      type: 'addProduct',
      product: { ...mockCartProducts[0], price: 35 },
      currentUtcDate: '2026-12-30',
    });
    state = cartReducer(state, {
      type: 'applyPromoCode',
      input: 'FLAT5',
      currentUtcDate: '2026-12-30',
    });

    state = cartReducer(state, {
      type: 'applyPromoCode',
      input: 'ABC123',
      currentUtcDate: '2026-12-30',
    });

    expect(state.activePromoCode).toBe('FLAT5');
    expect(state.promoFeedback).toEqual({
      type: 'error',
      message: 'Promo code is not valid',
    });
  });

  test('Given an active FLAT5 code, When cart removal makes it ineligible, Then it is removed with the approved message', () => {
    let state = cartReducer(initialCartState, {
      type: 'addProduct',
      product: { ...mockCartProducts[0], price: 35 },
      currentUtcDate: '2026-12-30',
    });
    state = cartReducer(state, {
      type: 'applyPromoCode',
      input: 'FLAT5',
      currentUtcDate: '2026-12-30',
    });

    state = cartReducer(state, {
      type: 'removeProduct',
      productId: mockCartProducts[0].id,
      currentUtcDate: '2026-12-30',
    });

    expect(state.activePromoCode).toBeNull();
    expect(state.products).toHaveLength(0);
    expect(state.promoFeedback).toEqual({
      type: 'error',
      message: 'Your promo code was removed because your cart no longer qualifies.',
    });
  });

  test('Given an active code, When it expires before a cart change, Then revalidation removes it with the expiry message', () => {
    let state = cartReducer(initialCartState, {
      type: 'addProduct',
      product: mockCartProducts[0],
      currentUtcDate: '2026-12-31',
    });
    state = cartReducer(state, {
      type: 'applyPromoCode',
      input: 'SAVE10',
      currentUtcDate: '2026-12-31',
    });

    state = cartReducer(state, {
      type: 'increaseProductQuantity',
      productId: mockCartProducts[0].id,
      currentUtcDate: '2027-01-01',
    });

    expect(state.activePromoCode).toBeNull();
    expect(state.promoFeedback).toEqual({
      type: 'error',
      message: 'Sorry, this promo code has expired.',
    });
  });
});
