export interface Product {
  id: number;
  name: string;
  description: string;
  image: string;
  price: number;
  originalPrice: number | null;
  badge: string;
  secondaryBadge?: string;
  stock: number;
}

export interface ProductProps {
  product: Product;
}