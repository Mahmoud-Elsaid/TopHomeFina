import { Product, ProductFormData, ProductSorting, ProductsResponse } from '@/dashboard/types/product';
import { IMAGE_BASE_URL } from '@/lib/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://tophomedev.runasp.net/api';

// Helper to get auth token from localStorage
const getAuthToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

// Helper to create headers with auth
const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  console.log('[API] getAuthHeaders token found:', !!token);
  return token ? {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  } : {
    'Content-Type': 'application/json'
  };
};

// Helper to build full image URL
export const getProductImageUrl = (imagePath: string): string => {
  if (imagePath.startsWith('http')) {
    return imagePath.replace('http://', 'https://');
  }
  return `${IMAGE_BASE_URL}${imagePath}`;
};

// Transform backend product to frontend Product type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transformBackendProduct = (item: any): Product => {
  console.log('[API] transformBackendProduct raw item:', item);

  // Backend returns categoryId as number, or category as string name
  const categoryId = Number(item.categoryId) ||
    (typeof item.category === 'object' && item.category !== null
      ? Number(item.category.id) || Number(item.category.categoryId)
      : 0) || 1;

  // Backend returns category name as string in 'category' field
  const categoryName = (typeof item.category === 'string' ? item.category : null) ||
    (typeof item.category === 'object' && item.category !== null
      ? item.category.name || item.category.categoryName
      : null) ||
    item.categoryName || undefined;

  // Backend returns SEO nested in 'seo' object
  const seo = item.seo || item.Seo || {};

  return {
    id: Number(item.id) || 0,
    name: item.name || '',
    description: item.description || '',
    categoryId,
    categoryName,
    originalPrice: Number(item.originalPrice) || 0,
    currentPrice: Number(item.currentPrice) || 0,
    currency: item.currency === 'ج.م' ? 'EGP' : (item.currency || 'EGP'),
    stockQuantity: Number(item.stockQuantity) || 0,
    deliveryDays: Number(item.deliveryDays) || 0,
    deliveryUnit: item.deliveryUnit || 'days',
    material: item.material || '',
    color: item.color || '#000000',
    weight: Number(item.weight) || 0,
    weightUnit: item.weightUnit || 'kg',
    width: Number(item.width) || 0,
    depth: Number(item.depth) || 0,
    height: Number(item.height) || 0,
    dimensionUnit: item.dimensionUnit || 'cm',
    images: Array.isArray(item.images)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? item.images.map((img: any, index: number) => ({
        id: img.id?.toString() || index.toString(),
        url: getProductImageUrl(img.url || ''),
        isPrimary: index === 0,
        order: index,
        altText: img.alt || img.altText || '',
        title: img.title || '',
      }))
      : [],
    features: Array.isArray(item.features) ? item.features : [],
    isActive: item.isActive ?? (item.inStock !== false),
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt || new Date().toISOString(),

    // SEO Fields - read from nested seo object first, then flat fields as fallback
    seoTitle: seo.title || item.seoTitle || item.SeoTitle || '',
    seoDescription: seo.metaDescription || item.seoDescription || item.SeoDescription || '',
    slug: seo.slug || item.slug || item.Slug || '',
    metaKeywords: Array.isArray(seo.metaTags) ? seo.metaTags.join(', ') : (seo.metaTags || item.metaKeywords || item.MetaKeywords || ''),
    canonicalUrl: seo.canonicalUrl || item.canonicalUrl || item.CanonicalUrl || '',
    isIndexed: seo.index !== undefined ? seo.index : (item.isIndexed !== undefined ? item.isIndexed : true),
  };
};

// Get all products
export const getAllProducts = async (
  pageIndex: number = 1,
  pageSize: number = 10,
  sorting?: ProductSorting,
  categoryId?: number,
  search?: string
): Promise<ProductsResponse> => {
  try {
    const params = new URLSearchParams();
    params.append('PageIndex', pageIndex.toString());
    params.append('PageSize', pageSize.toString());
    if (sorting) params.append('sorting', sorting);
    if (categoryId && categoryId !== 0) params.append('categoryId', categoryId.toString());
    if (search) params.append('Search', search);

    const url = `${API_BASE_URL}/Product?${params.toString()}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data = await response.json();

    return {
      items: (data.items || []).map(transformBackendProduct),
      count: data.count || 0,
      pageIndex: data.pageIndex || 1,
      pageSize: data.pageSize || 10
    };
  } catch (error) {
    console.error('[API] Error fetching products:', error);
    return { items: [], count: 0, pageIndex: 1, pageSize: 10 };
  }
};

// Get product by slug with ID (format: "product-slug-123")
export const getProductBySlugWithId = async (slugWithId: string): Promise<Product> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Product/${slugWithId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch product: ${response.statusText}`);
    }

    const data = await response.json();
    return transformBackendProduct(data);
  } catch (error) {
    console.error('[API] Error fetching product:', error);
    throw error;
  }
};

// Get product by ID (builds slug-id format)
export const getProductById = async (id: number, slug?: string): Promise<Product> => {
  // If we have a slug, use the slug-id format
  const slugWithId = slug ? `${slug}-${id}` : `product-${id}`;
  return getProductBySlugWithId(slugWithId);
};

// Get product by Slug (uses the slugWithId endpoint)
export const getProductBySlug = async (slug: string): Promise<Product> => {
  // The backend expects slug-id format, so we just pass the slug as is
  // The calling code should ensure the slug contains the ID
  return getProductBySlugWithId(slug);
};

// Get products by category
export const getProductsByCategory = async (categoryId: number): Promise<Product[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Product?categoryId=${categoryId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch products: ${response.statusText}`);
    }

    const data = await response.json();
    const items = Array.isArray(data) ? data : (data.items || []);
    return items.map(transformBackendProduct);
  } catch (error) {
    console.error('[API] Error fetching products by category:', error);
    return [];
  }
};

// Create new product
export const createProduct = async (
  product: ProductFormData,
  categoryId: number
): Promise<Product> => {
  try {
    const formData = new FormData();

    formData.append('Name', product.name);
    formData.append('Description', product.description);
    formData.append('OriginalPrice', product.originalPrice.toString());
    formData.append('CurrentPrice', product.currentPrice.toString());
    formData.append('Currency', product.currency);
    formData.append('StockQuantity', product.stockQuantity.toString());
    formData.append('DeliveryDays', product.deliveryDays.toString());
    formData.append('DeliveryUnit', product.deliveryUnit);
    formData.append('Material', product.material);
    formData.append('Color', product.color);
    formData.append('Weight', product.weight.toString());
    formData.append('WeightUnit', product.weightUnit);
    formData.append('Width', product.width.toString());
    formData.append('Depth', product.depth.toString());
    formData.append('Height', product.height.toString());
    formData.append('DimensionUnit', product.dimensionUnit);

    // SEO Fields
    if (product.seoTitle) formData.append('SeoTitle', product.seoTitle);
    if (product.seoDescription) formData.append('SeoDescription', product.seoDescription);
    if (product.slug) formData.append('Slug', product.slug);
    if (product.metaKeywords) formData.append('MetaKeywords', product.metaKeywords);
    if (product.canonicalUrl) formData.append('CanonicalUrl', product.canonicalUrl);
    if (product.isIndexed !== undefined) formData.append('IsIndexed', product.isIndexed.toString());

    // Image Metadata
    if (product.newImagesMetadata) formData.append('NewImagesMetadata', product.newImagesMetadata);

    product.features.forEach((feature) => {
      formData.append('Features', feature);
    });

    // NOTE: Append images carefully.
    if (product.imageFiles && product.imageFiles.length > 0) {
      product.imageFiles.forEach((file) => {
        // Find if this file has an alt text
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const fileId = (file as any).uniqueId; // Assuming we attach uniqueId to file object in frontend
        formData.append('ImageFiles', file);
      });
    }

    const headers = getAuthHeaders() as Record<string, string>;
    delete headers['Content-Type']; // Let browser set multipart/form-data with boundary

    const response = await fetch(`${API_BASE_URL}/Product/create?categoryId=${categoryId}`, {
      method: 'POST',
      headers: headers,
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[API] Create Product Error Details:', errorData);
      const errorMessage = errorData.message || errorData.title || `Failed to create product: ${response.statusText}`;
      const validationErrors = errorData.errors ? Object.values(errorData.errors).flat().join(', ') : '';
      throw new Error(validationErrors ? `${errorMessage} - ${validationErrors}` : errorMessage);
    }

    const data = await response.json();
    return transformBackendProduct(data);
  } catch (error) {
    console.error('[API] Error creating product:', error);
    throw error;
  }
};

// Update product by ID
export const updateProduct = async (
  id: number,
  product: ProductFormData,
  categoryId: number
): Promise<Product> => {
  try {
    const formData = new FormData();

    formData.append('Name', product.name);
    formData.append('Description', product.description);
    formData.append('OriginalPrice', product.originalPrice.toString());
    formData.append('CurrentPrice', product.currentPrice.toString());
    formData.append('Currency', product.currency);
    formData.append('StockQuantity', product.stockQuantity.toString());
    formData.append('DeliveryDays', product.deliveryDays.toString());
    formData.append('DeliveryUnit', product.deliveryUnit);
    formData.append('Material', product.material);
    formData.append('Color', product.color);
    formData.append('Weight', product.weight.toString());
    formData.append('WeightUnit', product.weightUnit);
    formData.append('Width', product.width.toString());
    formData.append('Depth', product.depth.toString());
    formData.append('Height', product.height.toString());
    formData.append('DimensionUnit', product.dimensionUnit);

    // SEO Fields
    if (product.seoTitle) formData.append('SeoTitle', product.seoTitle);
    if (product.seoDescription) formData.append('SeoDescription', product.seoDescription);
    if (product.slug) formData.append('Slug', product.slug);
    if (product.metaKeywords) formData.append('MetaKeywords', product.metaKeywords);
    if (product.canonicalUrl) formData.append('CanonicalUrl', product.canonicalUrl);
    if (product.isIndexed !== undefined) formData.append('IsIndexed', product.isIndexed.toString());

    // Features
    product.features.forEach((feature) => {
      formData.append('Features', feature);
    });

    // Image files (if any new images)
    if (product.imageFiles && product.imageFiles.length > 0) {
      product.imageFiles.forEach((file) => {
        formData.append('ImageFiles', file);
      });
    }

    // Always send as FormData - backend expects [FromForm] UpdateProductDto
    const headers = getAuthHeaders() as Record<string, string>;
    delete headers['Content-Type']; // Let browser set multipart/form-data with boundary

    const url = `${API_BASE_URL}/Product/${id}?categoryId=${categoryId}`;
    console.log('[API] updateProduct sending PUT to:', url);

    const response = await fetch(url, {
      method: 'PUT',
      headers: headers,
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[API] Update Product Error Status:', response.status);
      console.error('[API] Update Product Error Details:', errorData);
      const errorMessage = errorData.message || errorData.title || `Failed to update product: ${response.statusText}`;
      const validationErrors = errorData.errors ? Object.values(errorData.errors).flat().join(', ') : '';
      throw new Error(validationErrors ? `${errorMessage} - ${validationErrors}` : errorMessage);
    }

    const data = await response.json();
    // The backend returns { message: "...", product: { ... } }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const productData = (data as any).product || data;

    return transformBackendProduct(productData);
  } catch (error) {
    console.error('[API] Error updating product:', error);
    throw error;
  }
};

// Soft delete product
export const softDeleteProduct = async (id: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Product/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to delete product: ${response.statusText}`);
    }
  } catch (error) {
    console.error('[API] Error deleting product:', error);
    throw error;
  }
};

// Permanent delete product
export const permanentDeleteProduct = async (id: number): Promise<void> => {
  console.log(`[API] permanentDeleteProduct called for ID: ${id}`);
  try {
    const response = await fetch(`${API_BASE_URL}/Product/${id}/permanent`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });

    console.log(`[API] permanentDeleteProduct response status: ${response.status}`);

    if (!response.ok) {
      throw new Error(`Failed to permanently delete product: ${response.statusText}`);
    }
  } catch (error) {
    console.error('[API] Error permanently deleting product:', error);
    throw error;
  }
};

// Restore deleted product
export const restoreProduct = async (id: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Product/${id}/restore`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to restore product: ${response.statusText}`);
    }
  } catch (error) {
    console.error('[API] Error restoring product:', error);
    throw error;
  }
};

// Get deleted products
export const getDeletedProducts = async (): Promise<Product[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/Product/deleted-item`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch deleted products: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('[API] getDeletedProducts raw response:', data);
    const items = Array.isArray(data) ? data : (data.items || data.data || []);

    if (!Array.isArray(items)) {
      return [];
    }

    return items.map(transformBackendProduct);
  } catch (error) {
    console.error('[API] Error fetching deleted products:', error);
    return [];
  }
};
