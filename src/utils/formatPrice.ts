import roundMoneyHalfUp from './roundMoney';

const formatPrice = (price: number, currencyId: string): string => {
  const roundedPrice = roundMoneyHalfUp(price).toFixed(2);

  switch (currencyId) {
    case 'BRL':
      return roundedPrice.replace('.', ',');
    default:
      return roundedPrice;
  }
};

export default formatPrice;
