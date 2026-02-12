

export const CURRENCY_OPTIONS = [
  { value: 'EGP', label: 'جنيه مصري (EGP)' },
  { value: 'USD', label: 'دولار أمريكي ($)' },
];

export const DELIVERY_UNIT_OPTIONS = [
  { value: 'days', label: 'يوم' },
];

export const WEIGHT_UNIT_OPTIONS = [
  { value: 'kg', label: 'كيلوجرام (كجم)' },
];

export const DIMENSION_UNIT_OPTIONS = [
  { value: 'cm', label: 'سنتيمتر (سم)' },
];

export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  parentId?: string;
  productCount?: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  categoryId: string;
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
  images: { id: string; url: string; isPrimary: boolean; order?: number }[];
  isActive: boolean;
  createdAt: string;
}
