// types/product.ts

export interface ProductImage {
  id: number;
  url: string;
  alt: string;
}

export interface ProductSEO {
  title: string;
  metaDescription: string;
  slug: string;
  canonicalUrl?: string;
  fullUrl?: string;
  mainImage?: string;
  metaTags?: string[];
  index?: boolean;
}

export interface Product {
  id: string | number;
  name: string;
  description: string;
  category: string;
  rating: number;
  originalPrice: number;
  currentPrice: number;
  discountAmount: number;
  discountPercentage: number;
  currency: string;
  stockQuantity: number;
  inStock: boolean;
  deliveryDays: string | number;
  deliveryUnit: string;
  material: string;
  color: string;
  weight: number;
  weightUnit?: string;
  width?: number;
  depth?: number;
  height?: number;
  dimensionUnit?: string;
  images: ProductImage[] | string[];
  features: string[];
  seo?: ProductSEO;
}

export interface PaginatedProducts {
  pageIndex: number;
  pageSize: number;
  count: number;
  items: Product[];
}

export type ProductSorting = 'priceasc' | 'pricedesc' | 'newest';

export interface ProductFilters {
  pageIndex?: number;
  pageSize?: number;
  category?: string;
  categoryId?: number;
  search?: string;
  sorting?: ProductSorting;
}

export interface Category {
  id: string;
  name: string;
  count: number;
  description: string;
  image: string;
}
