import { ICartPricing, ICartProduct } from 'models';
import formatPrice from 'utils/formatPrice';
import roundMoneyHalfUp from 'utils/roundMoney';

export type PromoCode = 'SAVE10' | 'FLAT5' | 'FREESHIP';

export type PromoValidation =
  | {
      valid: true;
      code: PromoCode;
      message: string;
    }
  | {
      valid: false;
      reason: 'invalid' | 'expired' | 'ineligible';
      message: string;
    };

const promoExpiry: Partial<Record<PromoCode, string>> = {
  SAVE10: '2026-12-31',
  FLAT5: '2026-12-30',
};

const calculateSubtotal = (products: ICartProduct[]): number =>
  products.reduce(
    (subtotal, product) => subtotal + product.price * product.quantity,
    0
  );

export const getCurrentUtcDate = (): string =>
  new Date().toISOString().slice(0, 10);

export const validatePromoCode = (
  input: string,
  products: ICartProduct[],
  currentUtcDate: string
): PromoValidation => {
  const normalizedCode = input.trim().toUpperCase();
  const knownCodes = ['SAVE10', 'FLAT5', 'FREESHIP'] as const;
  const code = knownCodes.find((knownCode) => knownCode === normalizedCode);

  if (!code) {
    return {
      valid: false,
      reason: 'invalid',
      message: 'Promo code is not valid',
    };
  }

  const expiryDate = promoExpiry[code];

  if (expiryDate && currentUtcDate > expiryDate) {
    return {
      valid: false,
      reason: 'expired',
      message: 'Sorry, this promo code has expired.',
    };
  }

  if (code === 'FLAT5') {
    const remaining = 30 - calculateSubtotal(products);

    if (remaining > 0) {
      return {
        valid: false,
        reason: 'ineligible',
        message: `Add $${formatPrice(remaining, 'USD')} more to use this code`,
      };
    }
  }

  return {
    valid: true,
    code,
    message: `Promo code ${code} applied`,
  };
};

export const calculateCartPricing = (
  products: ICartProduct[],
  activePromoCode: PromoCode | null
): ICartPricing => {
  const subtotal = calculateSubtotal(products);
  const productQuantity = products.reduce(
    (quantity, product) => quantity + product.quantity,
    0
  );
  const installments = products.reduce(
    (highest, product) => Math.max(highest, product.installments),
    0
  );

  let discount = 0;

  if (activePromoCode === 'SAVE10') {
    discount = Math.min(roundMoneyHalfUp(subtotal * 0.1), subtotal);
  } else if (activePromoCode === 'FLAT5' && subtotal >= 30) {
    discount = Math.min(5, subtotal);
  }

  const hasProducts = products.length > 0;
  const qualifiesForFreeShipping =
    activePromoCode === 'FREESHIP' ||
    subtotal >= 100 ||
    (hasProducts && products.every((product) => product.isFreeShipping));
  const shipping = hasProducts && !qualifiesForFreeShipping ? 5 : 0;
  const total = Math.max(shipping, subtotal - discount + shipping);

  return {
    subtotal,
    discount,
    shipping,
    total,
    productQuantity,
    installments,
    currencyId: 'USD',
    currencyFormat: '$',
  };
};
