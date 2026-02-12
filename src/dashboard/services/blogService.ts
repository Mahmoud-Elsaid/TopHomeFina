import axios from 'axios';
import type { Blog, BlogFormData, BlogsResponse } from '@/dashboard/types/blog';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'https://tophomedev.runasp.net';

export const blogService = {
    // Get all blogs
    async getAllBlogs(): Promise<Blog[]> {
        const response = await axios.get(`${API_URL}/api/Blog`);
        return response.data;
    },

    // Get blog by ID
    async getBlogById(id: number): Promise<Blog> {
        const response = await axios.get(`${API_URL}/api/Blog/${id}`);
        return response.data;
    },

    // Get blog by slug
    async getBlogBySlug(slug: string): Promise<Blog> {
        const response = await axios.get(`${API_URL}/api/Blog/slug/${slug}`);
        return response.data;
    },

    // Get published blogs
    async getPublishedBlogs(): Promise<Blog[]> {
        const response = await axios.get(`${API_URL}/api/Blog/published/all`);
        return response.data;
    },

    // Get blogs by category
    async getBlogsByCategory(categoryId: number): Promise<Blog[]> {
        const response = await axios.get(`${API_URL}/api/Blog/category/${categoryId}`);
        return response.data;
    },

    // Search blogs
    async searchBlogs(searchTerm: string): Promise<Blog[]> {
        const response = await axios.get(`${API_URL}/api/Blog/search`, {
            params: { searchTerm }
        });
        return response.data;
    },

    // Create blog
    async createBlog(data: BlogFormData): Promise<Blog> {
        const token = localStorage.getItem('accessToken');
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('slug', data.slug);
        formData.append('content', data.content);
        formData.append('shortDescription', data.shortDescription);
        formData.append('author', data.author);
        formData.append('isPublished', data.isPublished.toString());

        if (data.categoryId) {
            formData.append('categoryId', data.categoryId.toString());
        }

        if (data.featuredImage) {
            formData.append('featuredImage', data.featuredImage);
        }

        const response = await axios.post(`${API_URL}/api/Blog/create`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`,
            },
        });
        return response.data;
    },

    // Update blog
    async updateBlog(id: number, data: Partial<BlogFormData>): Promise<Blog> {
        const token = localStorage.getItem('accessToken');
        const formData = new FormData();

        if (data.title) formData.append('title', data.title);
        if (data.slug) formData.append('slug', data.slug);
        if (data.content) formData.append('content', data.content);
        if (data.shortDescription) formData.append('shortDescription', data.shortDescription);
        if (data.author) formData.append('author', data.author);
        if (data.categoryId) formData.append('categoryId', data.categoryId.toString());
        if (data.isPublished !== undefined) formData.append('isPublished', data.isPublished.toString());
        if (data.featuredImage) formData.append('featuredImage', data.featuredImage);

        const response = await axios.put(`${API_URL}/api/Blog/${id}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
                'Authorization': `Bearer ${token}`,
            },
        });
        return response.data;
    },

    // Delete blog
    async deleteBlog(id: number): Promise<void> {
        const token = localStorage.getItem('accessToken');
        await axios.delete(`${API_URL}/api/Blog/${id}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
        });
    },
};
