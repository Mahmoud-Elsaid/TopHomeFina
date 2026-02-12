import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { blogService } from '@/dashboard/services/blogService';
import type { Blog, BlogFormData } from '@/dashboard/types/blog';

// Query Keys
export const blogKeys = {
    all: ['blogs'] as const,
    lists: () => [...blogKeys.all, 'list'] as const,
    published: () => [...blogKeys.all, 'published'] as const,
    byCategory: (categoryId: number) => [...blogKeys.all, 'category', categoryId] as const,
    search: (term: string) => [...blogKeys.all, 'search', term] as const,
    details: () => [...blogKeys.all, 'detail'] as const,
    detail: (id: number) => [...blogKeys.details(), id] as const,
    slug: (slug: string) => [...blogKeys.all, 'slug', slug] as const,
};

// ==================== QUERIES ====================

// Get all blogs
export const useBlogs = () => {
    return useQuery({
        queryKey: blogKeys.lists(),
        queryFn: () => blogService.getAllBlogs(),
    });
};

// Get published blogs
export const usePublishedBlogs = () => {
    return useQuery({
        queryKey: blogKeys.published(),
        queryFn: () => blogService.getPublishedBlogs(),
    });
};

// Get single blog by ID
export const useBlog = (id: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: blogKeys.detail(id),
        queryFn: () => blogService.getBlogById(id),
        enabled: enabled && id > 0,
    });
};

// Get blog by slug
export const useBlogBySlug = (slug: string, enabled: boolean = true) => {
    return useQuery({
        queryKey: blogKeys.slug(slug),
        queryFn: () => blogService.getBlogBySlug(slug),
        enabled: enabled && !!slug,
    });
};

// Get blogs by category
export const useBlogsByCategory = (categoryId: number, enabled: boolean = true) => {
    return useQuery({
        queryKey: blogKeys.byCategory(categoryId),
        queryFn: () => blogService.getBlogsByCategory(categoryId),
        enabled: enabled && categoryId > 0,
    });
};

// Search blogs
export const useSearchBlogs = (searchTerm: string, enabled: boolean = true) => {
    return useQuery({
        queryKey: blogKeys.search(searchTerm),
        queryFn: () => blogService.searchBlogs(searchTerm),
        enabled: enabled && !!searchTerm,
    });
};

// ==================== MUTATIONS ====================

// Create blog
export const useCreateBlog = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: BlogFormData) => blogService.createBlog(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: blogKeys.all });
        },
    });
};

// Update blog
export const useUpdateBlog = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<BlogFormData> }) =>
            blogService.updateBlog(id, data),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: blogKeys.all });
            queryClient.invalidateQueries({ queryKey: blogKeys.detail(variables.id) });
        },
    });
};

// Delete blog
export const useDeleteBlog = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: number) => blogService.deleteBlog(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: blogKeys.all });
        },
    });
};
