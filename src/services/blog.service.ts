// services/blog.service.ts
/**
 * Blog Service — fetches data from the real API
 * API: https://tophomedev.runasp.net/api/blog
 */

import type { BlogListItem, BlogDetail } from '@/types/blog';

const API_BASE_URL = 'https://tophomedev.runasp.net';

/**
 * Resolve image URL — prepend API base if it's a relative path
 */
export function getFullBlogImageUrl(imageUrl: string | undefined | null): string {
    if (!imageUrl) return 'https://placehold.co/600x400/1B2A4A/ffffff?text=Blog';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

export const blogService = {
    /**
     * Get all blogs
     */
    async getBlogs(): Promise<BlogListItem[]> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/blog`);
            if (!response.ok) {
                console.error('Failed to fetch blogs:', response.status);
                return [];
            }
            const data = await response.json();
            return Array.isArray(data) ? data : (data.data || []);
        } catch (error) {
            console.error('Error fetching blogs:', error);
            return [];
        }
    },

    /**
     * Get all published blogs
     */
    async getPublishedBlogs(): Promise<BlogListItem[]> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/blog/published/all`);
            if (!response.ok) {
                console.error('Failed to fetch published blogs:', response.status);
                return [];
            }
            const data = await response.json();
            return Array.isArray(data) ? data : (data.data || []);
        } catch (error) {
            console.error('Error fetching published blogs:', error);
            return [];
        }
    },

    /**
     * Get a single blog post by ID
     */
    async getBlogById(id: string | number): Promise<BlogDetail | null> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/blog/${id}`);
            if (!response.ok) {
                console.error('API returned error:', response.status, response.statusText);
                return null;
            }
            const data = await response.json();
            return data.data || data;
        } catch (error) {
            console.error('Error fetching blog:', error);
            return null;
        }
    },

    /**
     * Get a single blog post by slug
     */
    async getBlogBySlug(slug: string): Promise<BlogDetail | null> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/blog/slug/${slug}`);
            if (!response.ok) return null;
            const data = await response.json();
            return data.data || data;
        } catch (error) {
            console.error('Error fetching blog by slug:', error);
            return null;
        }
    },

    /**
     * Get blogs by category
     */
    async getBlogsByCategory(categoryId: number): Promise<BlogListItem[]> {
        try {
            const response = await fetch(`${API_BASE_URL}/api/blog/category/${categoryId}`);
            if (!response.ok) return [];
            const data = await response.json();
            return Array.isArray(data) ? data : (data.data || []);
        } catch (error) {
            console.error('Error fetching blogs by category:', error);
            return [];
        }
    },

    /**
     * Search blogs
     */
    async searchBlogs(searchTerm: string): Promise<BlogListItem[]> {
        try {
            const response = await fetch(
                `${API_BASE_URL}/api/blog/search?searchTerm=${encodeURIComponent(searchTerm)}`
            );
            if (!response.ok) return [];
            const data = await response.json();
            return Array.isArray(data) ? data : (data.data || []);
        } catch (error) {
            console.error('Error searching blogs:', error);
            return [];
        }
    },

    /**
     * Add a comment to a blog (uses FormData because backend expects [FromForm])
     */
    async addComment(blogId: number, authorName: string, comment: string): Promise<unknown> {
        const formData = new FormData();
        formData.append('AuthorName', authorName.trim());
        formData.append('Comment', comment.trim());

        const response = await fetch(`${API_BASE_URL}/api/blog/${blogId}/comments`, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            let errorMessage = 'Failed to add comment';
            try {
                const errorData = await response.json();
                errorMessage = errorData.message || errorData.Message || JSON.stringify(errorData);
            } catch {
                errorMessage = (await response.text()) || errorMessage;
            }
            throw new Error(errorMessage);
        }
        return await response.json();
    },

    /**
     * Increment view count
     */
    async incrementViewCount(blogId: number): Promise<void> {
        // TODO: The endpoint POST /api/blog/${blogId}/view does not exist (404).
        // Verify with backend team if views are auto-incremented on GET or if there's a different endpoint.
        /*
        try {
            await fetch(`${API_BASE_URL}/api/blog/${blogId}/view`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
            });
        } catch (error) {
            console.error('Error incrementing view count:', error);
        }
        */
    },
};
