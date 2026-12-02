const roundMoneyHalfUp = (amount: number): number => {
  const cents = Math.abs(amount) * 100;
  const roundedCents = Math.floor(
    cents + 0.5 + Number.EPSILON * Math.max(1, cents)
  );

  return (Math.sign(amount) * roundedCents) / 100;
};

export default roundMoneyHalfUp;
