import { useQuery } from '@tanstack/react-query';
import { blogService } from '@/services/blog.service';
import type { BlogListItem, BlogDetail } from '@/types/blog';

const BLOG_KEYS = {
    all: ['blog'] as const,
    lists: () => [...BLOG_KEYS.all, 'list'] as const,
    details: () => [...BLOG_KEYS.all, 'detail'] as const,
    detail: (slug: string) => [...BLOG_KEYS.details(), slug] as const,
};

export const useBlogQuery = () => {
    const useBlogPosts = () => {
        return useQuery({
            queryKey: BLOG_KEYS.lists(),
            queryFn: async () => {
                try {
                    return await blogService.getPublishedBlogs();
                } catch (error) {
                    console.error('Failed to fetch blog posts:', error);
                    return [] as BlogListItem[];
                }
            },
            staleTime: 5 * 60 * 1000,
        });
    };

    const useBlogPost = (slug: string) => {
        return useQuery({
            queryKey: BLOG_KEYS.detail(slug),
            queryFn: async () => {
                if (!slug) return null;
                return await blogService.getBlogBySlug(slug);
            },
            enabled: !!slug,
            staleTime: 5 * 60 * 1000,
        });
    };

    return {
        useBlogPosts,
        useBlogPost,
    };
};
