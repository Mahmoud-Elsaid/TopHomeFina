import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { productService } from '@/services/product.service';
import type { ProductFilters } from '@/types/product';

export const useProducts = (filters: ProductFilters) => {
    return useQuery({
        queryKey: ['products', filters],
        queryFn: () => productService.getProducts(filters),
        placeholderData: keepPreviousData,
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};

export const useProduct = (slugOrId: string) => {
    return useQuery({
        queryKey: ['product', slugOrId],
        queryFn: () => productService.getProductBySlug(slugOrId),
        enabled: !!slugOrId,
        staleTime: 1000 * 60 * 60, // 1 hour
    });
};
