import {
  createContext,
  FC,
  PropsWithChildren,
  useContext,
  useReducer,
} from 'react';
import { ICartProduct } from 'models';
import { PromoCode, getCurrentUtcDate } from './pricing';
import {
  cartReducer,
  ICartFeedback,
  initialCartState,
} from './cart-state';

export interface ICartContext {
  isOpen: boolean;
  products: ICartProduct[];
  activePromoCode: PromoCode | null;
  promoFeedback: ICartFeedback | null;
  openCart(): void;
  closeCart(): void;
  addProduct(product: ICartProduct): void;
  removeProduct(product: ICartProduct): void;
  increaseProductQuantity(product: ICartProduct): void;
  decreaseProductQuantity(product: ICartProduct): void;
  applyPromoCode(input: string): void;
  removePromoCode(): void;
}

const CartContext = createContext<ICartContext | undefined>(undefined);
const useCartContext = (): ICartContext => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCartContext must be used within a CartProvider');
  }

  return context;
};

const CartProvider: FC<PropsWithChildren> = (props) => {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);

  const CartContextValue: ICartContext = {
    ...state,
    openCart: () => dispatch({ type: 'setOpen', isOpen: true }),
    closeCart: () => dispatch({ type: 'setOpen', isOpen: false }),
    addProduct: (product) =>
      dispatch({
        type: 'addProduct',
        product,
        currentUtcDate: getCurrentUtcDate(),
      }),
    removeProduct: (product) =>
      dispatch({
        type: 'removeProduct',
        productId: product.id,
        currentUtcDate: getCurrentUtcDate(),
      }),
    increaseProductQuantity: (product) =>
      dispatch({
        type: 'increaseProductQuantity',
        productId: product.id,
        currentUtcDate: getCurrentUtcDate(),
      }),
    decreaseProductQuantity: (product) =>
      dispatch({
        type: 'decreaseProductQuantity',
        productId: product.id,
        currentUtcDate: getCurrentUtcDate(),
      }),
    applyPromoCode: (input) =>
      dispatch({
        type: 'applyPromoCode',
        input,
        currentUtcDate: getCurrentUtcDate(),
      }),
    removePromoCode: () => dispatch({ type: 'removePromoCode' }),
  };

  return (
    <CartContext.Provider value={CartContextValue}>
      {props.children}
    </CartContext.Provider>
  );
};

export { CartProvider, useCartContext };
