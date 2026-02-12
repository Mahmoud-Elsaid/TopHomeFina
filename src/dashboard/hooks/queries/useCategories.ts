import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { categoryService } from '@/dashboard/services/categoryService';
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '@/dashboard/types/category.type';

// Query Keys
export const categoryKeys = {
    all: ['categories'] as const,
    lists: () => [...categoryKeys.all, 'list'] as const,
    list: (params: { pageIndex?: number; pageSize?: number }) => [...categoryKeys.lists(), params] as const,
    details: () => [...categoryKeys.all, 'detail'] as const,
    detail: (id: number) => [...categoryKeys.details(), id] as const,
};

// Types
export interface CategoriesQueryParams {
    pageIndex?: number;
    pageSize?: number;
    search?: string;
}

// ==================== QUERIES ====================

// Get all categories (for dropdowns)
export const useAllCategories = () => {
    return useQuery({
        queryKey: categoryKeys.all,
        queryFn: () => categoryService.getAllCategories(),
    });
};

// Get paginated categories (for table)
export const useCategories = (params: CategoriesQueryParams = {}) => {
    return useQuery({
        queryKey: categoryKeys.list(params),
        queryFn: () => categoryService.getCategories(params.pageIndex || 1, params.pageSize || 12, params.search),
        placeholderData: keepPreviousData,
    });
};

// Get single category by ID
export const useCategory = (id: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: categoryKeys.detail(id),
        queryFn: () => categoryService.getCategoryById(id),
        enabled: enabled && id > 0,
    });
};

// ==================== MUTATIONS ====================

// Create category
export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: CreateCategoryDto) => categoryService.createCategory(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: categoryKeys.all });
        },
    });
};

// Update category
export const useUpdateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: UpdateCategoryDto }) =>
            categoryService.updateCategory(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: categoryKeys.all });
            queryClient.invalidateQueries({ queryKey: categoryKeys.detail(variables.id) });
        },
    });
};

// Delete category
export const useDeleteCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => categoryService.deleteCategory(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: categoryKeys.all });
        },
    });
};
