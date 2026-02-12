// services/category.service.ts
import { API_BASE_URL as BASE_URL } from '@/lib/constants';

const API_BASE_URL = BASE_URL ? `${BASE_URL}/api` : '/api';

export interface ApiCategory {
    categoryId: number;
    categoryName: string;
    categoryUrl: string;
}

export interface Category {
    id: number;
    name: string;
    imageUrl: string;
}

const normalizeCategory = (c: ApiCategory): Category => ({
    id: c.categoryId,
    name: c.categoryName.trim(),
    imageUrl: c.categoryUrl,
});

export const categoryService = {
    /**
     * Fetch all categories from the API
     */
    getCategories: async (): Promise<Category[]> => {
        try {
            const fetchOptions: RequestInit = {
                signal: AbortSignal.timeout(15000),
                headers: {
                    'Accept': 'application/json',
                },
            };

            const response = await fetch(`${API_BASE_URL}/category`, fetchOptions);

            if (!response.ok) {
                // const errorText = await response.text();
                throw new Error(`Failed to fetch categories: ${response.status}`);
            }

            const data: ApiCategory[] = await response.json();
            return Array.isArray(data) ? data.map(normalizeCategory) : [];

        } catch (error) {
            console.error('Error fetching categories:', error);
            return [];
        }
    },
};
