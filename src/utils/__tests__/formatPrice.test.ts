import formatPrice from '../formatPrice';

describe('[utils] - formatPrice', () => {
  test('should replace price dot decimal with comma when currencyId is BRL', () => {
    expect(formatPrice(10.9, 'BRL')).toBe('10,90');
  });

  test('should return price as string as default when no currencyId match', () => {
    expect(formatPrice(10.9, 'USD')).toBe('10.90');
    expect(typeof formatPrice(10.9, 'USD')).toBe('string');
  });

  test('should round half-cent values half-up for display', () => {
    expect(formatPrice(1.005, 'USD')).toBe('1.01');
    expect(formatPrice(2.675, 'BRL')).toBe('2,68');
  });
});
