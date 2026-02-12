export interface ProductImage {
  id: string;
  url: string;
  isPrimary?: boolean;
  order?: number;
  altText?: string; // Mapped to Alt in backend
  title?: string; // Mapped to Title in backend
}

export interface Product {
  id: number;
  name: string;
  description: string;
  originalPrice: number;
  currentPrice: number;
  currency: string;
  stockQuantity: number;
  deliveryDays: number;
  deliveryUnit: string;
  material: string;
  color: string;
  weight: number;
  weightUnit: string;
  width: number;
  depth: number;
  height: number;
  dimensionUnit: string;
  features: string[];
  images: ProductImage[];
  categoryId: number;
  categoryName?: string; // Category name from backend
  createdAt?: string;
  updatedAt?: string;
  isDeleted?: boolean;
  isActive?: boolean;

  // SEO Fields
  seoTitle?: string;
  seoDescription?: string;
  slug?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  isIndexed?: boolean;
}

export interface ProductFormData {
  name: string;
  description: string;
  originalPrice: number;
  currentPrice: number;
  currency: string;
  stockQuantity: number;
  deliveryDays: number;
  deliveryUnit: string;
  material: string;
  color: string;
  weight: number;
  weightUnit: string;
  width: number;
  depth: number;
  height: number;
  dimensionUnit: string;
  features: string[];
  categoryId?: number;
  imageFiles?: File[];

  // SEO Fields
  seoTitle?: string;
  seoDescription?: string;
  slug?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  isIndexed?: boolean;

  // Image Metadata JSON strings
  newImagesMetadata?: string;
  existingImagesMetadata?: string;
}

export type ProductSorting = 'priceasc' | 'pricedesc' | 'newest' | 'name' | 'namedesc' | 'stockasc' | 'stockdesc';

export interface ProductsResponse {
  items: Product[];
  count: number;
  pageIndex: number;
  pageSize: number;
}
