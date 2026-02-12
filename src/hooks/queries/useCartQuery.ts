import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCartUI } from '@/components/providers/CartUIProvider';
import { basketService } from '@/services/basket.service';
import { orderService } from '@/services/order.service';
import type { Basket, BasketItem, CheckoutRequest } from '@/types/cart';
import toast from 'react-hot-toast';

const CART_KEYS = {
    all: ['cart'] as const,
    basket: (id: string) => [...CART_KEYS.all, id] as const,
};

// --- UUID GENERATOR ---
function generateUUID(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    // Fallback for older browsers
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function getStoredBasketId(): string {
    if (typeof window === 'undefined') return '';
    const stored = localStorage.getItem('basketId');
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (stored && uuidRegex.test(stored)) {
        return stored;
    }

    // Generate new if invalid or missing
    const newId = generateUUID();
    localStorage.setItem('basketId', newId);
    return newId;
}

export const useCartQuery = () => {
    const queryClient = useQueryClient();
    const { openDrawer } = useCartUI();
    const [basketId, setBasketId] = useState(() => getStoredBasketId());

    // --- QUERY ---
    const { data: basket, isLoading, error } = useQuery({
        queryKey: CART_KEYS.basket(basketId),
        queryFn: async () => {
            if (!basketId) return { id: basketId, items: [] };

            try {
                return await basketService.getBasket(basketId);
            } catch (err: any) {
                console.error('Failed to fetch basket:', err);

                // CRITICAL ERROR HANDLING
                // If the backend says "Internal Server Error" (500) or "Bad Request" (400)
                // it likely means the bucket ID is corrupt or doesn't exist in a way that allows creation.
                const status = err?.response?.status;
                if (status === 500 || status === 404 || status === 400) {
                    console.warn(`Basket fetch failed with ${status}. Attempting to initialize empty basket on server...`);

                    try {
                        // Try to create an empty basket on the server to fix the 500 error for future calls
                        await basketService.updateBasket({ id: basketId, items: [] });
                        console.log('Basket initialized successfully on server.');
                        return { id: basketId, items: [] };
                    } catch (initErr) {
                        console.error('Failed to initialize empty basket:', initErr);
                        // Even if init fails, return empty local state so the UI doesn't crash
                        return { id: basketId, items: [] };
                    }
                }

                return { id: basketId, items: [] };
            }
        },
        staleTime: 1000 * 60 * 5, // 5 mins
        retry: 1,
    });

    const items = basket?.items || [];
    const itemCount = items.reduce((count, item) => count + item.quantity, 0);
    const totalPrice = items.reduce((total, item) => total + (item.price * item.quantity), 0);

    // --- MUTATIONS ---

    const addToCartMutation = useMutation({
        mutationFn: async ({ item, quantity }: { item: Omit<BasketItem, 'quantity'>, quantity: number }) => {
            const newItem = { ...item, quantity } as BasketItem;
            return await basketService.addItem(basketId, newItem);
        },
        onSuccess: (data) => {
            queryClient.setQueryData(CART_KEYS.basket(basketId), data);
            toast.success('تمت الإضافة للسلة');
            openDrawer();
        },
        onError: () => {
            toast.error('فشل إضافة المنتج');
        }
    });

    const updateQuantityMutation = useMutation({
        mutationFn: async ({ productId, quantity }: { productId: number, quantity: number }) => {
            if (quantity <= 0) {
                return await basketService.removeItem(basketId, productId);
            }
            return await basketService.updateItemQuantity(basketId, productId, quantity);
        },
        onSuccess: (data) => {
            queryClient.setQueryData(CART_KEYS.basket(basketId), data);
        },
        onError: () => {
            toast.error('فشل تحديث الكمية');
        }
    });

    const removeItemMutation = useMutation({
        mutationFn: async (productId: number) => {
            return await basketService.removeItem(basketId, productId);
        },
        onSuccess: (data) => {
            queryClient.setQueryData(CART_KEYS.basket(basketId), data);
            toast.success('تم حذف المنتج');
        },
        onError: () => {
            toast.error('فشل حذف المنتج');
        }
    });

    const clearCartMutation = useMutation({
        mutationFn: async () => {
            await basketService.deleteBasket(basketId);
        },
        onSuccess: () => {
            queryClient.setQueryData(CART_KEYS.basket(basketId), { id: basketId, items: [] });
            // Optional: Generate new ID for fresh start
            const newId = generateUUID();
            localStorage.setItem('basketId', newId);
            setBasketId(newId);
        }
    });

    const checkoutMutation = useMutation({
        mutationFn: async (data: Omit<CheckoutRequest, 'basketId'>) => {
            return await orderService.checkout({
                basketId,
                ...data
            });
        },
        onSuccess: () => {
            // Clear cart logic handled usually by flow or redirect
            queryClient.setQueryData(CART_KEYS.basket(basketId), { id: basketId, items: [] });
            const newId = generateUUID();
            localStorage.setItem('basketId', newId);
            setBasketId(newId);
        }
    });

    return {
        basket,
        items,
        itemCount,
        totalPrice,
        isLoading,
        error,
        addToCart: (item: Omit<BasketItem, 'quantity'>, quantity = 1) => addToCartMutation.mutateAsync({ item, quantity }),
        updateQuantity: (productId: number, quantity: number) => updateQuantityMutation.mutateAsync({ productId, quantity }),
        removeItem: (productId: number) => removeItemMutation.mutateAsync(productId),
        clearCart: () => clearCartMutation.mutateAsync(),
        checkout: (data: Omit<CheckoutRequest, 'basketId'>) => checkoutMutation.mutateAsync(data),
    };
};
