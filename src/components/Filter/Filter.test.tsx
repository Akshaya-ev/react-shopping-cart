import { renderWithThemeProvider } from 'utils/test/test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { ProductsProvider } from 'contexts/products-context/';
import { useProducts } from 'contexts/products-context';

import Filter from '.';
import { availableSizes } from './Filter';

const FilterState = () => {
  const { filters } = useProducts();
  return <output>Selected sizes: {filters.join(',') || 'none'}</output>;
};

describe('[components] - Filter', () => {
  const setup = (showFilterState = false) => {
    return renderWithThemeProvider(
      <ProductsProvider>
        <Filter />
        {showFilterState && <FilterState />}
      </ProductsProvider>
    );
  };

  test('should render correctly', () => {
    const view = setup();
    expect(view).toMatchSnapshot();
  });

  test('should render every filter size avaliable', () => {
    setup();
    expect(
      availableSizes.every((size) => screen.getByText(size))
    ).toBe(true);
  });

  test('selects and deselects a size filter', async () => {
    setup(true);
    const sizeFilter = screen.getByRole('checkbox', { name: 'XS' });

    fireEvent.click(sizeFilter);
    expect(await screen.findByText('Selected sizes: XS')).toBeInTheDocument();

    fireEvent.click(sizeFilter);
    expect(
      await screen.findByText('Selected sizes: none')
    ).toBeInTheDocument();
  });
});
