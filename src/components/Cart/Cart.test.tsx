import { fireEvent, screen } from '@testing-library/react';
import { renderWithThemeProvider } from 'utils/test/test-utils';
import { CartProvider } from 'contexts/cart-context';
import { ICartProduct } from 'models';
import { mockCartProducts } from 'utils/test/mocks';

import Cart from '.';
import Product from 'components/Products/Product';

describe('[components] - Cart', () => {
  const setup = (products: ICartProduct[] = []) => {
    return renderWithThemeProvider(
      <CartProvider>
        <Cart />
        {products.map((product) => (
          <Product product={product} key={product.sku} />
        ))}
      </CartProvider>
    );
  };

  const applyCode = (code: string) => {
    fireEvent.change(screen.getByLabelText('Promo code'), {
      target: { value: code },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));
  };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('should render correctly', () => {
    const view = setup();
    expect(view).toMatchSnapshot();
  });

  test('opens and closes the empty cart and reports an empty checkout', () => {
    const alert = jest.spyOn(window, 'alert').mockImplementation(() => {});
    setup();

    fireEvent.click(screen.getByTitle('Products in cart quantity'));
    expect(screen.getByRole('button', { name: 'Checkout' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Promo code')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('X'));
    fireEvent.click(screen.getByTitle('Products in cart quantity'));
    fireEvent.click(screen.getByRole('button', { name: 'Checkout' }));

    expect(alert).toHaveBeenCalledWith('Add some product in the cart!');
  });

  test('updates cart quantity and checks out the selected product', () => {
    const alert = jest.spyOn(window, 'alert').mockImplementation(() => {});
    setup([mockCartProducts[0]]);

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(screen.getByText(/OR UP TO 9 x/)).toBeInTheDocument();
    expect(screen.getByText(/Quantity:\s*1/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '+' }));
    expect(screen.getByText(/Quantity:\s*2/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '-' }));
    expect(screen.getByText(/Quantity:\s*1/)).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('remove product from cart'));
    expect(
      screen.getByText(/Add some products in the cart/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    fireEvent.click(screen.getByRole('button', { name: 'Checkout' }));

    expect(alert).toHaveBeenCalledWith('Checkout - Total: $ 10.90');
  });

  test('AC-02: Given a $50 cart, When SAVE10 is applied, Then the breakdown and final-total installment use the discount', () => {
    const alert = jest.spyOn(window, 'alert').mockImplementation(() => {});
    setup([{ ...mockCartProducts[0], price: 50, isFreeShipping: false }]);
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    applyCode(' save10 ');

    expect(screen.getByRole('status')).toHaveTextContent(
      'Promo code SAVE10 applied'
    );
    expect(screen.getByText('Discount (SAVE10)')).toBeInTheDocument();
    expect(screen.getByLabelText('Subtotal amount')).toHaveTextContent(
      '$ 50.00'
    );
    expect(screen.getByLabelText('Discount amount')).toHaveTextContent(
      '-$ 5.00'
    );
    expect(screen.getByLabelText('Shipping amount')).toHaveTextContent(
      '$ 5.00'
    );
    expect(screen.getByLabelText('Total amount')).toHaveTextContent('$ 50.00');
    expect(screen.getByText(/OR UP TO 9 x \$ 5.56/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Checkout' }));
    expect(alert).toHaveBeenCalledWith('Checkout - Total: $ 50.00');

    fireEvent.click(screen.getByRole('button', { name: 'Remove promo code' }));

    expect(screen.getByLabelText('Discount amount')).toHaveTextContent(
      '$ 0.00'
    );
    expect(screen.getByLabelText('Total amount')).toHaveTextContent('$ 55.00');
  });

  test('AC-03 and AC-05: Given SAVE10 is active, When an unknown code is applied, Then its price remains unchanged', () => {
    setup([{ ...mockCartProducts[0], price: 50, isFreeShipping: false }]);
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    applyCode('SAVE10');
    applyCode('ABC123');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Promo code is not valid'
    );
    expect(screen.getByText('Discount (SAVE10)')).toBeInTheDocument();
    expect(screen.getByLabelText('Total amount')).toHaveTextContent('$ 50.00');
  });

  test('AC-05: Given SAVE10 is active, When FREESHIP is applied, Then the new code replaces it', () => {
    setup([{ ...mockCartProducts[0], price: 50, isFreeShipping: false }]);
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));
    applyCode('SAVE10');
    applyCode('FREESHIP');

    expect(screen.getByText('Discount (FREESHIP)')).toBeInTheDocument();
    expect(screen.queryByText('Discount (SAVE10)')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Discount amount')).toHaveTextContent(
      '$ 0.00'
    );
    expect(screen.getByLabelText('Shipping amount')).toHaveTextContent(
      '$ 0.00'
    );
  });

  test('AC-04: Given a $25 subtotal, When FLAT5 is applied, Then the message reports $5 remaining', () => {
    setup([{ ...mockCartProducts[0], price: 25, isFreeShipping: false }]);
    fireEvent.click(screen.getByRole('button', { name: 'Add to cart' }));

    applyCode('FLAT5');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Add $5.00 more to use this code'
    );
    expect(screen.getByLabelText('Discount amount')).toHaveTextContent(
      '$ 0.00'
    );
  });

  test('AC-07: Given an active FLAT5 code, When cart removal drops Subtotal below $30, Then the code is removed with an explanation', () => {
    setup([
      { ...mockCartProducts[0], id: 21, price: 20, isFreeShipping: false },
      { ...mockCartProducts[1], id: 22, price: 15, isFreeShipping: false },
    ]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'Add to cart' })[1]);
    applyCode('FLAT5');
    fireEvent.click(screen.getAllByTitle('remove product from cart')[1]);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Your promo code was removed because your cart no longer qualifies.'
    );
    expect(screen.getByText('Discount')).toBeInTheDocument();
    expect(screen.getByLabelText('Discount amount')).toHaveTextContent(
      '$ 0.00'
    );
    expect(screen.getByLabelText('Total amount')).toHaveTextContent('$ 25.00');
  });
});
