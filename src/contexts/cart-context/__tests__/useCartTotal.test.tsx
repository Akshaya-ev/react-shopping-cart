import { act, renderHook } from '@testing-library/react-hooks';
import { ReactNode } from 'react';
import { CartProvider } from '..';
import useCart from '../useCart';
import useCartTotal from '../useCartTotal';
import { mockCartProducts } from 'utils/test/mocks';

const wrapper = ({ children }: { children: ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

describe('[contexts] - cart-context', () => {
  test('derives pricing from products and the active promo code', () => {
    const { result } = renderHook(
      () => ({ cart: useCart(), pricing: useCartTotal() }),
      { wrapper }
    );
    const product = { ...mockCartProducts[0], isFreeShipping: false };

    act(() => result.current.cart.addProduct(product));

    expect(result.current.pricing.subtotal).toBe(10.9);
    expect(result.current.pricing.shipping).toBe(5);

    act(() => result.current.cart.applyPromoCode('FREESHIP'));

    expect(result.current.pricing.shipping).toBe(0);
    expect(result.current.pricing.total).toBe(10.9);
  });
});
