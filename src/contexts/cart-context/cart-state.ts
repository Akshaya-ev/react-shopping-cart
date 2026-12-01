import { ICartProduct } from 'models';
import { PromoCode, validatePromoCode } from './pricing';

export interface ICartFeedback {
  type: 'success' | 'error';
  message: string;
}

export interface ICartState {
  isOpen: boolean;
  products: ICartProduct[];
  activePromoCode: PromoCode | null;
  promoFeedback: ICartFeedback | null;
}

export type CartAction =
  | { type: 'setOpen'; isOpen: boolean }
  | {
      type: 'addProduct';
      product: ICartProduct;
      currentUtcDate: string;
    }
  | {
      type: 'removeProduct';
      productId: number;
      currentUtcDate: string;
    }
  | {
      type: 'increaseProductQuantity';
      productId: number;
      currentUtcDate: string;
    }
  | {
      type: 'decreaseProductQuantity';
      productId: number;
      currentUtcDate: string;
    }
  | {
      type: 'applyPromoCode';
      input: string;
      currentUtcDate: string;
    }
  | { type: 'removePromoCode' };

export const initialCartState: ICartState = {
  isOpen: false,
  products: [],
  activePromoCode: null,
  promoFeedback: null,
};

const automaticRemovalMessage =
  'Your promo code was removed because your cart no longer qualifies.';

const updateProducts = (
  state: ICartState,
  products: ICartProduct[],
  currentUtcDate: string
): ICartState => {
  if (!state.activePromoCode) {
    return { ...state, products, promoFeedback: null };
  }

  const validation = validatePromoCode(
    state.activePromoCode,
    products,
    currentUtcDate
  );

  if (validation.valid) {
    return { ...state, products };
  }

  return {
    ...state,
    products,
    activePromoCode: null,
    promoFeedback: {
      type: 'error',
      message:
        validation.reason === 'expired'
          ? validation.message
          : automaticRemovalMessage,
    },
  };
};

const updateProductQuantity = (
  products: ICartProduct[],
  productId: number,
  quantityChange: number
): ICartProduct[] =>
  products.map((product) =>
    product.id === productId
      ? { ...product, quantity: product.quantity + quantityChange }
      : product
  );

export const cartReducer = (
  state: ICartState,
  action: CartAction
): ICartState => {
  switch (action.type) {
    case 'setOpen':
      return { ...state, isOpen: action.isOpen };
    case 'addProduct': {
      const alreadyInCart = state.products.some(
        (product) => product.id === action.product.id
      );
      const products = alreadyInCart
        ? updateProductQuantity(
            state.products,
            action.product.id,
            action.product.quantity
          )
        : [...state.products, action.product];

      return updateProducts(state, products, action.currentUtcDate);
    }
    case 'removeProduct':
      return updateProducts(
        state,
        state.products.filter((product) => product.id !== action.productId),
        action.currentUtcDate
      );
    case 'increaseProductQuantity':
      return updateProducts(
        state,
        updateProductQuantity(state.products, action.productId, 1),
        action.currentUtcDate
      );
    case 'decreaseProductQuantity':
      return updateProducts(
        state,
        updateProductQuantity(state.products, action.productId, -1),
        action.currentUtcDate
      );
    case 'applyPromoCode': {
      const validation = validatePromoCode(
        action.input,
        state.products,
        action.currentUtcDate
      );

      if (!validation.valid) {
        return {
          ...state,
          promoFeedback: { type: 'error', message: validation.message },
        };
      }

      return {
        ...state,
        activePromoCode: validation.code,
        promoFeedback: { type: 'success', message: validation.message },
      };
    }
    case 'removePromoCode':
      return { ...state, activePromoCode: null, promoFeedback: null };
  }
};
