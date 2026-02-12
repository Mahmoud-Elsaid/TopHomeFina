// services/basket.service.ts

import apiClient from '@/lib/api-client';
import type { Basket, BasketItem, AddBasketItemRequest, UpdateBasketItemRequest } from '@/types/cart';

export const basketService = {
    /**
     * Get basket by ID
     */
    async getBasket(basketId: string): Promise<Basket> {
        const response = await apiClient.get<Basket>('basket', {
            params: { id: basketId },
        });
        return response.data;
    },

    /**
     * Add item to basket
     */
    async addItem(basketId: string, item: BasketItem): Promise<Basket> {
        // Safe defaults to prevent backend null/format exceptions
        const safePictureUrl = item.pictureUrl && item.pictureUrl.length > 5
            ? item.pictureUrl
            : 'https://placehold.co/400';

        const request: AddBasketItemRequest = {
            basketId,
            productId: item.id,
            productName: item.productName || 'Unknown Product',
            price: item.price || 0,
            quantity: item.quantity || 1,
            pictureUrl: safePictureUrl,
            imageUrl: safePictureUrl,   // Fallback
            categoryName: item.category || 'General',
            category: item.category || 'General',   // Fallback
            brand: 'General',
            type: 'General',
            color: item.color || 'Default',
            size: item.size || 'Default',
        };

        console.log('[BasketService] Adding item:', request);

        try {
            const response = await apiClient.post<Basket>('basket/items', request);
            return response.data;
        } catch (error) {
            console.warn('[BasketService] POST /basket/items failed, trying fallback to POST /basket (Create/Update query).');

            // Fallback: Try to "Create" the basket with this single item using the full update endpoint
            // This handles cases where the basket doesn't exist yet and /basket/items fails to create it.
            try {
                const fallbackBasket: Basket = {
                    id: basketId,
                    items: [{
                        id: item.id,
                        productId: item.id, // Explicit compatibility
                        productName: item.productName,
                        price: item.price,
                        quantity: item.quantity,
                        pictureUrl: safePictureUrl,
                        imageUrl: safePictureUrl,
                        category: item.category,
                        categoryName: item.category,
                        brand: 'General',
                        type: 'General',
                        color: item.color,
                        size: item.size
                    }]
                };
                return await basketService.updateBasket(fallbackBasket);
            } catch (fallbackError) {
                console.error('[BasketService] Fallback creation failed too.', fallbackError);
                throw error; // Throw the original error
            }
        }
    },

    /**
     * Update/Create entire basket
     * POST /api/basket
     */
    async updateBasket(basket: Basket): Promise<Basket> {
        const response = await apiClient.post<Basket>('basket', basket);
        return response.data;
    },

    /**
     * Update item quantity
     */
    async updateItemQuantity(basketId: string, productId: number, quantity: number): Promise<Basket> {
        const request: UpdateBasketItemRequest = {
            basketId,
            productId,
            quantity,
        };
        const response = await apiClient.put<Basket>('basket/items', request);
        return response.data;
    },

    /**
     * Remove item
     */
    async removeItem(basketId: string, productId: number): Promise<Basket> {
        const response = await apiClient.delete<Basket>(`basket/${basketId}/items/${productId}`);
        return response.data;
    },

    /**
     * Delete basket
     */
    async deleteBasket(basketId: string): Promise<void> {
        await apiClient.delete('basket', {
            params: { id: basketId },
        });
    },
};
