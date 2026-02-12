import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService } from '@/dashboard/services/reviewService';
import type { Review } from '@/dashboard/types/review';

// Query Keys
export const reviewKeys = {
    all: ['reviews'] as const,
    lists: () => [...reviewKeys.all, 'list'] as const,
    byProduct: (productId: string) => [...reviewKeys.all, 'product', productId] as const,
};

// ==================== QUERIES ====================

// Get all reviews (optionally filtered by product)
export const useReviews = (productId?: string, enabled: boolean = true) => {
    return useQuery({
        queryKey: productId ? reviewKeys.byProduct(productId) : reviewKeys.lists(),
        queryFn: () => reviewService.getAllReviews(productId),
        enabled,
    });
};

// ==================== MUTATIONS ====================

// Delete review
export const useDeleteReview = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => reviewService.deleteReview(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: reviewKeys.all, refetchType: 'all' });
        },
    });
};

// Update review status (if backend supports it)
export const useUpdateReviewStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            reviewService.updateReviewStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: reviewKeys.all });
        },
    });
};
