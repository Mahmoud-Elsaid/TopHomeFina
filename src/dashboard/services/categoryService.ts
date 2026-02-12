import { Category, CategoryActionResponse, CreateCategoryDto, UpdateCategoryDto } from '@/dashboard/types/category.type';
import { IMAGE_BASE_URL } from '@/lib/constants';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://tophomedev.runasp.net/api';

// Helper to get auth token
const getAuthToken = (): string | null => {
    return localStorage.getItem('accessToken');
};

// Helper to create headers with auth
const getAuthHeaders = (): HeadersInit => {
    const token = getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getCategoryImageUrl = (imagePath: string): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http')) return imagePath;
    return `${IMAGE_BASE_URL}${imagePath}`;
};

export const categoryService = {
    // Get all simple categories (for dropdowns etc) - Using GetCategories with large page size to ensure we get counts
    async getAllCategories(): Promise<Category[]> {
        const response = await fetch(`${API_BASE_URL}/Category/GetCategories?PageIndex=1&PageSize=100`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        const items = data.items || [];

        return items.map((item: Category & { categoryId?: number, categoryName?: string, productCount?: number }) => ({
            // Normalize IDs
            categoryId: item?.id,
            id: item?.id?.toString(),

            // Normalize Names
            name: item.name,
            categoryName: item.name,

            // Normalize URLs
            categoryUrl: getCategoryImageUrl(item.categoryUrl),
            // Maintain 'image' alias if needed by other components, though Dashboard now uses categoryUrl
            image: getCategoryImageUrl(item.categoryUrl),

            productCount: item.productCount || 0
        }));
    },

    // Get paginated categories with product counts (For Admin Table)
    async getCategories(pageIndex: number = 1, pageSize: number = 10, search?: string): Promise<{ data: Category[], items: Category[], count: number, pageIndex: number, pageSize: number }> {
        const params = new URLSearchParams();
        params.append('PageIndex', pageIndex.toString());
        params.append('PageSize', pageSize.toString());
        if (search) params.append('Search', search);

        const response = await fetch(
            `${API_BASE_URL}/Category/GetCategories?${params.toString()}`,
            {
                headers: getAuthHeaders(),
            }
        );
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();

        // Transform image URLs and map fields in the paginated response
        // Backend returns { pageIndex, pageSize, count, items: [...] }
        if (data.items) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            data.data = data.items.map((item: any) => ({
                ...item,
                // Normalize IDs
                categoryId: item.categoryId || item?.id,
                id: (item.categoryId || item?.id)?.toString(),

                // Normalize Names
                name: item.categoryName || item.name || item.Name,
                categoryName: item.categoryName || item.name || item.Name,

                // Normalize URLs
                categoryUrl: getCategoryImageUrl(item.categoryUrl || item.CategoryUrl),
                image: getCategoryImageUrl(item.categoryUrl || item.CategoryUrl),

                productCount: item.productCount || item.ProductCount || 0
            }));
            // Keep items populated too for compatibility or switch wholly to items later
            data.items = data.data;
        }
        return data;
    },

    async getCategoryById(id: number): Promise<Category> {
        const response = await fetch(`${API_BASE_URL}/Category/${id}`, {
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Category not found');
        const data = await response.json();

        // Normalize response
        return {
            ...data,
            // Normalize IDs
            categoryId: data.categoryId || data.CategoryId || data.id || id,
            id: (data.categoryId || data.CategoryId || data.id || id).toString(),

            // Normalize Names
            categoryName: data.categoryName || data.CategoryName || data.name || data.Name,
            name: data.categoryName || data.CategoryName || data.name || data.Name,

            categoryUrl: getCategoryImageUrl(data.categoryUrl || data.CategoryUrl),
            image: getCategoryImageUrl(data.categoryUrl || data.CategoryUrl)
        };
    },

    async createCategory(data: CreateCategoryDto): Promise<CategoryActionResponse> {
        const formData = new FormData();
        // Backend expects 'CategoryName' and 'CategoryUrl'
        formData.append('CategoryName', data.categoryName);
        if (data.categoryUrl) {
            formData.append('CategoryUrl', data.categoryUrl);
        }

        const response = await fetch(`${API_BASE_URL}/Category/create`, {
            method: 'POST',
            headers: getAuthHeaders(), // Do NOT set Content-Type for FormData, browser sets it with boundary
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to create category');
        }

        return {
            success: true,
            message: 'Category created successfully',
            // Backend returns the created category DTO, we could parse it if needed
        };
    },


    async updateCategory(id: number, data: UpdateCategoryDto): Promise<CategoryActionResponse> {
        const formData = new FormData();
        // Ensure keys match backend DTO (PascalCase)
        if (data.categoryName) formData.append('CategoryName', data.categoryName);
        if (data.categoryUrl) formData.append('CategoryUrl', data.categoryUrl);

        const response = await fetch(`${API_BASE_URL}/Category/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: formData,
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Failed to update category');
        }

        return {
            success: true,
            message: 'Category updated successfully'
        };
    },

    async deleteCategory(id: number): Promise<CategoryActionResponse> {
        const response = await fetch(`${API_BASE_URL}/Category/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to delete category');
        }

        return {
            success: true,
            message: 'Category deleted successfully'
        };
    }
};
