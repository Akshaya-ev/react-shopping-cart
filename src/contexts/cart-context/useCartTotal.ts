import { calculateCartPricing } from './pricing';
import { useCartContext } from './CartContextProvider';

const useCartTotal = () => {
  const { products, activePromoCode } = useCartContext();
  return calculateCartPricing(products, activePromoCode);
};

export default useCartTotal;
