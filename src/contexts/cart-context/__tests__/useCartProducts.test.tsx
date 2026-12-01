import { act, renderHook } from '@testing-library/react-hooks';
import { ReactNode } from 'react';
import { CartProvider } from '..';
import useCartProducts from '../useCartProducts';
import { mockCartProducts } from 'utils/test/mocks';

const wrapper = ({ children }: { children: ReactNode }) => (
  <CartProvider>{children}</CartProvider>
);

describe('[contexts] - cart-context', () => {
  describe('useCartProducts', () => {
    test('adds a product and increases quantity for a duplicate', () => {
      const { result } = renderHook(() => useCartProducts(), { wrapper });
      const product = mockCartProducts[0];

      act(() => result.current.addProduct(product));
      expect(result.current.products).toEqual([product]);

      act(() => result.current.addProduct(product));
      expect(result.current.products).toHaveLength(1);
      expect(result.current.products[0].quantity).toBe(2);
    });

    test('increases, decreases, and removes a product', () => {
      const { result } = renderHook(() => useCartProducts(), { wrapper });
      const product = mockCartProducts[0];

      act(() => result.current.addProduct(product));
      act(() => result.current.increaseProductQuantity(product));
      expect(result.current.products[0].quantity).toBe(2);

      act(() => result.current.decreaseProductQuantity(product));
      expect(result.current.products[0].quantity).toBe(1);

      act(() => result.current.removeProduct(product));
      expect(result.current.products).toEqual([]);
    });
  });
});
