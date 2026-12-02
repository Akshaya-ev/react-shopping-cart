import { FormEvent, useState } from 'react';
import formatPrice from 'utils/formatPrice';
import CartProducts from './CartProducts';

import { useCart } from 'contexts/cart-context';

import * as S from './style';

const Cart = () => {
  const {
    products,
    pricing,
    isOpen,
    openCart,
    closeCart,
    activePromoCode,
    promoFeedback,
    applyPromoCode,
    removePromoCode,
  } = useCart();
  const [promoCodeInput, setPromoCodeInput] = useState('');

  const formatCurrency = (amount: number) =>
    `${pricing.currencyFormat} ${formatPrice(amount, pricing.currencyId)}`;

  const handleApplyPromoCode = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyPromoCode(promoCodeInput);
  };

  const handleCheckout = () => {
    if (pricing.productQuantity) {
      alert(
        `Checkout - Total: ${formatCurrency(pricing.total)}`
      );
    } else {
      alert('Add some product in the cart!');
    }
  };

  const handleToggleCart = (isOpen: boolean) => () =>
    isOpen ? closeCart() : openCart();

  return (
    <S.Container isOpen={isOpen}>
      <S.CartButton onClick={handleToggleCart(isOpen)}>
        {isOpen ? (
          <span>X</span>
        ) : (
          <S.CartIcon>
            <S.CartQuantity title="Products in cart quantity">
              {pricing.productQuantity}
            </S.CartQuantity>
          </S.CartIcon>
        )}
      </S.CartButton>

      {isOpen && (
        <S.CartContent>
          <S.CartContentHeader>
            <S.CartIcon large>
              <S.CartQuantity>{pricing.productQuantity}</S.CartQuantity>
            </S.CartIcon>
            <S.HeaderTitle>Cart</S.HeaderTitle>
          </S.CartContentHeader>

          <CartProducts products={products} />

          <S.CartFooter>
            {products.length > 0 && (
              <>
                <S.PromoCodeForm onSubmit={handleApplyPromoCode}>
                  <S.PromoCodeLabel htmlFor="promo-code">
                    Promo code
                  </S.PromoCodeLabel>
                  <S.PromoCodeInput
                    id="promo-code"
                    value={promoCodeInput}
                    onChange={(event) => setPromoCodeInput(event.target.value)}
                  />
                  <S.ApplyPromoButton type="submit">Apply</S.ApplyPromoButton>
                </S.PromoCodeForm>
                {promoFeedback && (
                  <S.PromoFeedback
                    role={promoFeedback.type === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                  >
                    {promoFeedback.message}
                  </S.PromoFeedback>
                )}
                {activePromoCode && (
                  <S.RemovePromoButton
                    type="button"
                    onClick={removePromoCode}
                  >
                    Remove promo code
                  </S.RemovePromoButton>
                )}
              </>
            )}

            <S.PricingBreakdown aria-label="Pricing breakdown">
              <S.PricingRow>
                <span>Subtotal</span>
                <span aria-label="Subtotal amount">
                  {formatCurrency(pricing.subtotal)}
                </span>
              </S.PricingRow>
              <S.PricingRow>
                <span>
                  {activePromoCode
                    ? `Discount (${activePromoCode})`
                    : 'Discount'}
                </span>
                <span aria-label="Discount amount">
                  {pricing.discount > 0 ? '-' : ''}
                  {formatCurrency(pricing.discount)}
                </span>
              </S.PricingRow>
              <S.PricingRow>
                <span>Shipping</span>
                <span aria-label="Shipping amount">
                  {formatCurrency(pricing.shipping)}
                </span>
              </S.PricingRow>
              <S.TotalRow>
                <span>Total</span>
                <span aria-label="Total amount">
                  {formatCurrency(pricing.total)}
                </span>
              </S.TotalRow>
              {pricing.installments > 0 && (
                <S.InstallmentHint>
                  {`OR UP TO ${pricing.installments} x ${formatCurrency(
                    pricing.total / pricing.installments
                  )}`}
                </S.InstallmentHint>
              )}
            </S.PricingBreakdown>
            <S.CheckoutButton onClick={handleCheckout} autoFocus>
              Checkout
            </S.CheckoutButton>
          </S.CartFooter>
        </S.CartContent>
      )}
    </S.Container>
  );
};

export default Cart;
