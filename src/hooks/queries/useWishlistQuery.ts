import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishlistService } from '@/services/wishlist.service';
import type { Product } from '@/types/product';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

const WISHLIST_KEYS = {
    all: ['wishlist'] as const,
};

export const useWishlistQuery = () => {
    const queryClient = useQueryClient();
    const { isAuthenticated } = useAuth();

    // Query for wishlist items
    const { data: wishlist = [], isLoading } = useQuery({
        queryKey: WISHLIST_KEYS.all,
        queryFn: async () => {
            if (!isAuthenticated) return [];
            return await wishlistService.getFavorites();
        },
        enabled: isAuthenticated,
        staleTime: 10 * 60 * 1000, // 10 minutes
    });

    // Check if product is in wishlist
    const isInWishlist = (productId: number | string) => {
        return wishlist.some((item) => String(item.id) === String(productId));
    };

    // Toggle Wishlist Mutation
    const toggleWishlistMutation = useMutation({
        mutationFn: async (product: Product) => {
            if (!isAuthenticated) {
                toast.error('يرجى تسجيل الدخول أولاً');
                return null;
            }

            if (isInWishlist(product.id)) {
                await wishlistService.removeFromWishlist(product.id);
                return { action: 'removed', product };
            } else {
                await wishlistService.addToWishlist(product.id);
                return { action: 'added', product };
            }
        },
        onMutate: async (product) => {
            if (!isAuthenticated) return;

            // Cancel outgoing refetches
            await queryClient.cancelQueries({ queryKey: WISHLIST_KEYS.all });

            // Snapshot previous value
            const previousWishlist = queryClient.getQueryData<Product[]>(WISHLIST_KEYS.all);

            // Optimistic update
            queryClient.setQueryData<Product[]>(WISHLIST_KEYS.all, (old = []) => {
                const exists = old.find(item => String(item.id) === String(product.id));
                if (exists) {
                    return old.filter(item => String(item.id) !== String(product.id));
                } else {
                    return [...old, product];
                }
            });

            return { previousWishlist };
        },
        onError: (_err, _product, context) => {
            if (context?.previousWishlist) {
                queryClient.setQueryData(WISHLIST_KEYS.all, context.previousWishlist);
            }
            toast.error('حدث خطأ أثناء تحديث المفضلة');
        },
        onSuccess: (data) => {
            if (data?.action === 'added') {
                toast.success('تمت الإضافة للمفضلة');
            } else if (data?.action === 'removed') {
                toast.success('تم الحذف من المفضلة');
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: WISHLIST_KEYS.all });
        },
    });

    return {
        wishlist,
        loading: isLoading,
        isInWishlist,
        toggleWishlist: toggleWishlistMutation.mutate,
        removeFromWishlist: (productId: number | string) => {
            // Find product object for optimistic update (approximation)
            const product = wishlist.find(p => String(p.id) === String(productId)) || { id: productId } as Product;
            // Ensure we only trigger remove logic if using toggle logic, or direct remove call if service supports it.
            // Here we reuse toggle for simplicity which handles remove if exists.
            if (isInWishlist(productId)) {
                toggleWishlistMutation.mutate(product);
            }
        },
        addToWishlist: (product: Product) => {
            if (!isInWishlist(product.id)) {
                toggleWishlistMutation.mutate(product);
            }
        }
    };
};
