// types/cart.ts

/**
 * Matches the backend BasketItem entity exactly.
 * No legacy fields, no optional mess.
 */
export interface BasketItem {
    id: number;            // Product ID
    productId?: number;    // Compatibility: Some DTOs might look for productId
    productName: string;
    price: number;
    quantity: number;
    pictureUrl: string;    // Backend expects 'pictureUrl'
    imageUrl?: string;     // Compatibility
    category: string;      // Backend expects 'category'
    categoryName?: string; // Compatibility
    brand?: string;        // Compatibility
    type?: string;         // Compatibility
    color?: string;
    size?: string;
}

/**
 * Matches the backend CustomerBasketDto
 */
export interface Basket {
    id: string;
    items: BasketItem[];
}

/**
 * Request to add item to basket
 * Strictly typed to match backend expectations.
 */
export interface AddBasketItemRequest {
    basketId: string;
    productId: number;
    productName: string;
    price: number;
    quantity: number;
    pictureUrl: string;
    imageUrl?: string;    // Compatibility
    categoryName: string;
    category?: string;    // Compatibility
    brand?: string;       // Compatibility
    type?: string;        // Compatibility
    color?: string;
    size?: string;
}

/**
 * Request to update item quantity
 */
export interface UpdateBasketItemRequest {
    basketId: string;
    productId: number;
    quantity: number;
}

/**
 * Checkout request
 */
export interface CheckoutRequest {
    basketId: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    notes?: string;
}

export interface OrderResponse {
    id: number;
    orderReference: string;
    totalPrice: number;
    status: string;
    items: OrderItemResponse[];
    // ... add other fields as needed based on actual response
}

export interface OrderItemResponse {
    productId: number;
    productName: string;
    unitPrice: number;
    quantity: number;
    pictureUrl: string;
}
