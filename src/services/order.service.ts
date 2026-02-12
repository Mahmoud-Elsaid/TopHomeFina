// services/order.service.ts

import apiClient from '@/lib/api-client';
import type { CheckoutRequest, OrderResponse } from '@/types/cart';

/**
 * Order API Service
 * Matches the OrderController endpoints
 */
export const orderService = {
    /**
     * POST /api/order/checkout
     * Creates an order from an existing basket (checkout flow)
     * Backend will validate products, create order items with real-time pricing,
     * and delete the basket after successful order creation
     */
    async checkout(request: CheckoutRequest): Promise<OrderResponse> {
        const response = await apiClient.post<OrderResponse>('order/checkout', request);
        return response.data;
    },

    /**
     * GET /api/order/{id}
     * Gets an order by ID
     */
    async getOrderById(id: number): Promise<OrderResponse> {
        const response = await apiClient.get<OrderResponse>(`order/${id}`);
        return response.data;
    },

    /**
     * GET /api/order/reference/{orderReference}
     * Gets an order by its reference code
     */
    async getOrderByReference(orderReference: string): Promise<OrderResponse> {
        const response = await apiClient.get<OrderResponse>(`order/reference/${orderReference}`);
        return response.data;
    },

    /**
     * POST /api/order/{id}/cancel
     * Cancels an order (only for Pending, Confirmed, or StoreVisit orders)
     */
    async cancelOrder(id: number): Promise<void> {
        await apiClient.post(`order/${id}/cancel`);
    },

    /**
     * GET /api/order/{id}/whatsapp-link
     * Gets a WhatsApp confirmation URL for an order
     */
    async getWhatsAppLink(id: number, linkType: string = 'confirmation'): Promise<{
        orderId: number;
        orderReference: string;
        linkType: string;
        whatsAppUrl: string;
    }> {
        const response = await apiClient.get(`order/${id}/whatsapp-link`, {
            params: { linkType },
        });
        return response.data;
    },
};
