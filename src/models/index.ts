export interface IProduct {
  id: number;
  sku: number;
  title: string;
  description: string;
  availableSizes: string[];
  style: string;
  price: number;
  installments: number;
  currencyId: string;
  currencyFormat: string;
  isFreeShipping: boolean;
}

export interface ICartProduct extends IProduct {
  quantity: number;
}

export interface ICartPricing {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  productQuantity: number;
  installments: number;
  currencyId: string;
  currencyFormat: string;
}

export interface IGetProductsResponse {
  data: {
    products: IProduct[];
  };
}
