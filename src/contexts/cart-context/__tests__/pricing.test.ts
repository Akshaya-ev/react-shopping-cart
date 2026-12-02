import { ICartProduct } from 'models';
import { mockCartProducts } from 'utils/test/mocks';

import { calculateCartPricing, validatePromoCode } from '../pricing';

const product = (overrides: Partial<ICartProduct> = {}): ICartProduct => ({
  ...mockCartProducts[0],
  ...overrides,
});

describe('[contexts] - cart pricing', () => {
  describe('calculateCartPricing', () => {
    test('Given an empty cart, When pricing is calculated, Then all amounts are zero', () => {
      expect(calculateCartPricing([], null)).toEqual({
        subtotal: 0,
        discount: 0,
        shipping: 0,
        total: 0,
        productQuantity: 0,
        installments: 0,
        currencyId: 'USD',
        currencyFormat: '$',
      });
    });

    test('Given a SAVE10 cart, When the discount is a half-cent, Then it rounds half-up once', () => {
      const pricing = calculateCartPricing(
        [product({ price: 10.05, isFreeShipping: true })],
        'SAVE10'
      );

      expect(pricing.subtotal).toBe(10.05);
      expect(pricing.discount).toBe(1.01);
      expect(pricing.shipping).toBe(0);
      expect(pricing.total).toBeCloseTo(9.04);
    });

    test('Given a cart below the shipping threshold, When some items do not qualify for free shipping, Then the flat fee applies', () => {
      const pricing = calculateCartPricing(
        [
          product({ id: 1, price: 10, isFreeShipping: true }),
          product({ id: 2, price: 10, isFreeShipping: false }),
        ],
        null
      );

      expect(pricing.shipping).toBe(5);
      expect(pricing.total).toBe(25);
    });

    test('Given a cart meeting the shipping threshold, When pricing is calculated, Then shipping is free', () => {
      const pricing = calculateCartPricing(
        [product({ price: 100, isFreeShipping: false })],
        null
      );

      expect(pricing.shipping).toBe(0);
    });

    test('Given a cart below the shipping threshold, When it is not otherwise eligible for free shipping, Then the flat fee applies', () => {
      const pricing = calculateCartPricing(
        [product({ price: 99.99, isFreeShipping: false })],
        null
      );

      expect(pricing.shipping).toBe(5);
    });

    test('Given a non-empty cart whose items all qualify, When pricing is calculated, Then shipping is free', () => {
      const pricing = calculateCartPricing(
        [product({ price: 10, isFreeShipping: true })],
        null
      );

      expect(pricing.shipping).toBe(0);
    });

    test('Given a cart with FREESHIP, When pricing is calculated, Then shipping is free', () => {
      const pricing = calculateCartPricing(
        [product({ price: 10, isFreeShipping: false })],
        'FREESHIP'
      );

      expect(pricing.discount).toBe(0);
      expect(pricing.shipping).toBe(0);
      expect(pricing.total).toBe(10);
    });

    test('Given products with different quantities and installment counts, When pricing is calculated, Then it reports totals and the highest installment count', () => {
      const pricing = calculateCartPricing(
        [
          product({ id: 1, price: 10, quantity: 2, installments: 3 }),
          product({ id: 2, price: 5, quantity: 1, installments: 9 }),
        ],
        null
      );

      expect(pricing.subtotal).toBe(25);
      expect(pricing.productQuantity).toBe(3);
      expect(pricing.installments).toBe(9);
    });
  });

  describe('validatePromoCode', () => {
    test('Given a code with surrounding whitespace and mixed case, When it is valid, Then it is normalized', () => {
      expect(
        validatePromoCode(' save10 ', [product({ price: 50 })], '2026-12-31')
      ).toEqual({
        valid: true,
        code: 'SAVE10',
        message: 'Promo code SAVE10 applied',
      });
    });

    test('Given an unknown code, When it is validated, Then it returns the approved invalid-code message', () => {
      expect(validatePromoCode('ABC123', [product()], '2026-11-30')).toEqual({
        valid: false,
        reason: 'invalid',
        message: 'Promo code is not valid',
      });
    });

    test('Given FLAT5 below its minimum, When it is validated, Then the message reports the remaining amount', () => {
      expect(
        validatePromoCode('FLAT5', [product({ price: 25 })], '2026-11-30')
      ).toEqual({
        valid: false,
        reason: 'ineligible',
        message: 'Add $5.00 more to use this code',
      });
    });

    test('Given a $20 subtotal, When FLAT5 is validated, Then it shows the AC-04 shortfall', () => {
      expect(
        validatePromoCode('FLAT5', [product({ price: 20 })], '2026-11-30')
      ).toMatchObject({
        valid: false,
        message: 'Add $10.00 more to use this code',
      });
    });

    test('Given a subtotal one cent below the FLAT5 minimum, When it is validated, Then it reports one cent remaining', () => {
      expect(
        validatePromoCode('FLAT5', [product({ price: 29.99 })], '2026-11-30')
      ).toMatchObject({
        valid: false,
        message: 'Add $0.01 more to use this code',
      });
    });

    test('Given FLAT5 at its minimum, When it is validated, Then it is eligible', () => {
      expect(
        validatePromoCode('FLAT5', [product({ price: 30 })], '2026-11-30')
      ).toEqual({
        valid: true,
        code: 'FLAT5',
        message: 'Promo code FLAT5 applied',
      });
    });

    test('Given an expired code, When it is validated after its inclusive end date, Then it returns the approved expiry message', () => {
      expect(
        validatePromoCode('SAVE10', [product({ price: 50 })], '2027-01-01')
      ).toEqual({
        valid: false,
        reason: 'expired',
        message: 'Sorry, this promo code has expired.',
      });
    });

    test('Given FLAT5 is used through its inclusive expiry date, When the date advances, Then it expires', () => {
      expect(
        validatePromoCode('FLAT5', [product({ price: 30 })], '2026-12-30')
      ).toMatchObject({ valid: true, code: 'FLAT5' });
      expect(
        validatePromoCode('FLAT5', [product({ price: 30 })], '2026-12-31')
      ).toMatchObject({
        valid: false,
        reason: 'expired',
        message: 'Sorry, this promo code has expired.',
      });
    });

    test('Given FREESHIP has no expiry, When it is validated at a future UTC date, Then it remains valid', () => {
      expect(validatePromoCode('FREESHIP', [product()], '2030-01-01')).toEqual({
        valid: true,
        code: 'FREESHIP',
        message: 'Promo code FREESHIP applied',
      });
    });
  });
});
