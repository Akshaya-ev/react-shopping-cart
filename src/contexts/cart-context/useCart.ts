import { useCartContext } from './CartContextProvider';
import useCartProducts from './useCartProducts';
import useCartTotal from './useCartTotal';

const useCart = () => {
  const {
    isOpen,
    openCart,
    closeCart,
    activePromoCode,
    promoFeedback,
    applyPromoCode,
    removePromoCode,
  } = useCartContext();
  const {
    products,
    addProduct,
    removeProduct,
    increaseProductQuantity,
    decreaseProductQuantity,
  } = useCartProducts();
  const pricing = useCartTotal();

  return {
    isOpen,
    openCart,
    closeCart,
    products,
    addProduct,
    removeProduct,
    increaseProductQuantity,
    decreaseProductQuantity,
    activePromoCode,
    promoFeedback,
    applyPromoCode,
    removePromoCode,
    pricing,
  };
};

export default useCart;
