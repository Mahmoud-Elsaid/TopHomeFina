import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import {
    getAllProducts,
    getProductById,
    getProductBySlug,
    getProductsByCategory,
    createProduct,
    updateProduct,
    softDeleteProduct,
    permanentDeleteProduct,
    restoreProduct,
    getDeletedProducts,
} from '@/dashboard/services/productService';
import type { Product, ProductFormData, ProductSorting, ProductsResponse } from '@/dashboard/types/product';

// Query Keys
export const productKeys = {
    all: ['products'] as const,
    lists: () => [...productKeys.all, 'list'] as const,
    list: (params: ProductsQueryParams) => [...productKeys.lists(), params] as const,
    deleted: () => [...productKeys.all, 'deleted'] as const,
    details: () => [...productKeys.all, 'detail'] as const,
    detail: (id: number) => [...productKeys.details(), id] as const,
    slug: (slug: string) => [...productKeys.all, 'slug', slug] as const,
    byCategory: (categoryId: number) => [...productKeys.all, 'category', categoryId] as const,
};

// Types
export interface ProductsQueryParams {
    pageIndex?: number;
    pageSize?: number;
    sorting?: ProductSorting;
    categoryId?: number;
    search?: string;
}

// ==================== QUERIES ====================

// Get products list with pagination
export const useProducts = (params: ProductsQueryParams = {}) => {
    return useQuery({
        queryKey: productKeys.list(params),
        queryFn: () => getAllProducts(
            params.pageIndex || 1,
            params.pageSize || 12,
            params.sorting,
            params.categoryId,
            params.search
        ),
        placeholderData: keepPreviousData,
    });
};

// Get single product by ID
export const useProduct = (id: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: productKeys.detail(id),
        queryFn: () => getProductById(id),
        enabled: enabled && id > 0,
    });
};

// Get product by slug
export const useProductBySlug = (slug: string, enabled: boolean = true) => {
    return useQuery({
        queryKey: productKeys.slug(slug),
        queryFn: () => getProductBySlug(slug),
        enabled: enabled && !!slug,
    });
};

// Get products by category
export const useProductsByCategory = (categoryId: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: productKeys.byCategory(categoryId),
        queryFn: () => getProductsByCategory(categoryId),
        enabled: enabled && categoryId > 0,
    });
};

// Get deleted products
export const useDeletedProducts = () => {
    return useQuery({
        queryKey: productKeys.deleted(),
        queryFn: getDeletedProducts,
    });
};

// ==================== MUTATIONS ====================

// Create product
export const useCreateProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ product, categoryId }: { product: ProductFormData; categoryId: number }) =>
            createProduct(product, categoryId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
        },
    });
};

// Update product
export const useUpdateProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, product, categoryId }: { id: number; product: ProductFormData; categoryId: number }) =>
            updateProduct(id, product, categoryId),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: productKeys.detail(variables.id) });
            queryClient.invalidateQueries({ queryKey: [...productKeys.all, 'slug'] });
        },
    });
};

// Soft delete product (move to recycle bin)
export const useSoftDeleteProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => softDeleteProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: productKeys.deleted() });
        },
    });
};

// Permanent delete product
export const usePermanentDeleteProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => permanentDeleteProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.deleted() });
        },
    });
};

// Restore deleted product
export const useRestoreProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => restoreProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: productKeys.deleted() });
        },
    });
};

// Bulk soft delete
export const useBulkSoftDelete = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (ids: number[]) => {
            await Promise.all(ids.map(id => softDeleteProduct(id)));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: productKeys.deleted() });
        },
    });
};

// Bulk permanent delete
export const useBulkPermanentDelete = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (ids: number[]) => {
            await Promise.all(ids.map(id => permanentDeleteProduct(id)));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.deleted() });
        },
    });
};

// Bulk restore
export const useBulkRestore = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (ids: number[]) => {
            await Promise.all(ids.map(id => restoreProduct(id)));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: productKeys.lists() });
            queryClient.invalidateQueries({ queryKey: productKeys.deleted() });
        },
    });
};
