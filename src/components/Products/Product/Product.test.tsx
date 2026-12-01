import { fireEvent, screen } from '@testing-library/react';
import { renderWithThemeProvider } from 'utils/test/test-utils';
import { CartProvider } from 'contexts/cart-context';
import { mockCartProducts } from 'utils/test/mocks';

import Product from '.';
import Cart from 'components/Cart';

describe('[components] - Product', () => {
  const setup = (product = mockCartProducts[0], withCart = false) => {
    return renderWithThemeProvider(
      <CartProvider>
        {withCart && <Cart />}
        <Product product={product} />
      </CartProvider>
    );
  };

  test('should render correctly', () => {
    const view = setup();
    expect(view).toMatchSnapshot();
  });

  test('adds products with Enter and Space, but ignores other keys', () => {
    setup(mockCartProducts[0], true);
    const productTitle = screen.getByText(mockCartProducts[0].title);

    fireEvent.keyUp(productTitle, { key: 'a', code: 'KeyA' });
    expect(
      screen.queryByRole('button', { name: 'Checkout' })
    ).not.toBeInTheDocument();

    fireEvent.keyUp(productTitle, { key: 'Enter', code: 'Enter' });
    expect(screen.getByText(/Quantity:\s*1/)).toBeInTheDocument();

    fireEvent.keyUp(productTitle, { key: ' ', code: 'Space' });
    expect(screen.getByText(/Quantity:\s*2/)).toBeInTheDocument();
  });

  test('omits shipping and installment details when the product has neither', () => {
    setup({ ...mockCartProducts[2], installments: 0 }, true);

    expect(screen.queryByText('Free shipping')).not.toBeInTheDocument();
    expect(screen.queryByText(/or \d+ x/)).not.toBeInTheDocument();
  });
});
