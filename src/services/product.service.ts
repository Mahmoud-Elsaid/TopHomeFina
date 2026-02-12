// services/product.service.ts
import type { PaginatedProducts, ProductFilters, Product } from '@/types/product';
import { translateDescription } from '@/lib/translate';
import { API_BASE_URL as BASE_URL, productsList } from '@/lib/constants';

const API_BASE_URL = BASE_URL ? `${BASE_URL}/api` : '/api';

const normalizeProduct = (p: any): Product => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const normalized: Product = {
        ...p,
        id: p?.id ?? p?.productId ?? p?.ProductId,
        description: translateDescription(p?.description || '') || 'وصف المنتج',
    };
    return normalized;
};

// Extract ID from slug format: product-name-123
const extractIdFromSlug = (slug: string): string | null => {
    const lastDashIndex = slug.lastIndexOf('-');
    if (lastDashIndex === -1) return null;
    const id = slug.substring(lastDashIndex + 1);
    return /^\d+$/.test(id) ? id : null;
};

export const productService = {
    /**
     * Fetch products with pagination, filters, and sorting
     */
    getProducts: async (filters: ProductFilters = {}): Promise<PaginatedProducts> => {
        const { pageIndex = 1, pageSize = 10, category, categoryId, search, sorting } = filters;

        try {
            const queryParams = new URLSearchParams({
                pageIndex: pageIndex.toString(),
                pageSize: pageSize.toString(),
            });

            if (category) queryParams.append('category', category);
            if (categoryId) queryParams.append('categoryId', categoryId.toString());
            if (search) queryParams.append('search', search);
            if (sorting) queryParams.append('sorting', sorting);

            const response = await fetch(`${API_BASE_URL}/Product?${queryParams.toString()}`, {
                // Set a timeout to avoid infinitely waiting for a dead API
                signal: AbortSignal.timeout(15000),
            });

            if (!response.ok) {
                throw new Error('API Response Error');
            }

            const data: PaginatedProducts = await response.json();

            // Post-process data
            if (Array.isArray(data.items)) {
                data.items = data.items.map(normalizeProduct);
            }
            return data;

        } catch (error) {
            console.error('API Error, falling back to local data:', error);

            // FALLBACK TO LOCAL DATA
            let filtered = [...productsList];

            if (category) {
                filtered = filtered.filter(p => p.category === category);
            }

            if (search) {
                const s = search.toLowerCase();
                filtered = filtered.filter(p =>
                    p.name.toLowerCase().includes(s) ||
                    p.description.toLowerCase().includes(s)
                );
            }

            // Apply sorting to fallback data
            if (sorting) {
                switch (sorting) {
                    case 'priceasc':
                        filtered.sort((a, b) => a.currentPrice - b.currentPrice);
                        break;
                    case 'pricedesc':
                        filtered.sort((a, b) => b.currentPrice - a.currentPrice);
                        break;
                    case 'newest':
                        // For local data, reverse order (assuming later items are newer)
                        filtered.reverse();
                        break;
                }
            }

            const start = (pageIndex - 1) * pageSize;
            const items = filtered.slice(start, start + pageSize);

            return {
                pageIndex,
                pageSize,
                count: filtered.length,
                items
            };
        }
    },

    /**
     * Get a single product by ID (legacy support)
     */
    getProductById: async (id: string): Promise<Product> => {
        try {
            const tryFetch = async (url: string) => {
                const response = await fetch(url, {
                    signal: AbortSignal.timeout(15000),
                });

                if (!response.ok) throw new Error('Product not found in API');
                return response.json();
            };

            const url1 = `${API_BASE_URL}/Product/${encodeURIComponent(id)}`;
            try {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const product1: any = await tryFetch(url1);
                return normalizeProduct(product1);
            } catch {
                const url2 = `${API_BASE_URL}/Product?id=${encodeURIComponent(id)}`;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const product2: any = await tryFetch(url2);
                return normalizeProduct(product2);
            }
        } catch (error) {
            console.warn(`Product ${id} not found in API, checking local data...`);

            const localProduct = productsList.find(p => p.id.toString() === id.toString());
            if (localProduct) return localProduct;

            throw new Error('Product not found anywhere');
        }
    },

    /**
     * Get a single product by slug (SEO-friendly)
     * Slug format: product-name-123
     */
    getProductBySlug: async (slug: string): Promise<Product> => {
        try {
            const response = await fetch(`${API_BASE_URL}/Product/${encodeURIComponent(slug)}`, {
                signal: AbortSignal.timeout(15000),
            });

            if (!response.ok) throw new Error('Product not found in API');

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const product: any = await response.json();
            return normalizeProduct(product);

        } catch (error) {
            console.warn(`Product ${slug} not found in API, checking local data...`);

            // Fallback: extract ID from slug and search local data
            const id = extractIdFromSlug(slug);
            if (id) {
                const localProduct = productsList.find(p => p.id.toString() === id);
                if (localProduct) return localProduct;
            }

            throw new Error('Product not found anywhere');
        }
    }
};

