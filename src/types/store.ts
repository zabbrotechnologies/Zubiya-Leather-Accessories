export type ProductCategory = string;
export type FilterCategory = "ALL" | string;

export interface ProductSwatch {
  name: string;
  hex: string;
  img: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number | null;
  sku: string;
  description: string;
  dimensions: string;
  material: string;
  badge?: string | null;
  featured?: boolean;
  sizes?: string[];
  images?: string[];
  swatches: ProductSwatch[];
}

export interface CartItem {
  key: string;
  productId: string;
  sku: string;
  name: string;
  price: number;
  color: string;
  img: string;
  qty: number;
  monogram?: string;
}

export interface OrderPayload {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: "UPI" | "CARD" | "COD";
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
}
