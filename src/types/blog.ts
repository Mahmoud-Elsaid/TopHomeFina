// types/blog.ts

/**
 * Blog list item — matches BlogListDto from the backend
 */
export interface BlogListItem {
    id: number;
    title: string;
    slug: string;
    shortDescription: string;
    author: string;
    viewCount: number;
    likesCount: number;
    commentsCount: number;
    isPublished: boolean;
    createdDate: string;
    updatedDate?: string;
    categoryId?: number | null;
    featuredImage: string;
}

/**
 * Blog detail — matches BlogResponseDto from the backend
 */
export interface BlogDetail {
    id: number;
    title: string;
    slug: string;
    content: string;
    shortDescription: string;
    author: string;
    viewCount: number;
    likesCount: number;
    commentsCount: number;
    isPublished: boolean;
    createdDate: string;
    categoryId?: number | null;
    featuredImage: string;
    comments: BlogComment[];
}

export interface BlogComment {
    authorName: string;
    comment: string;
}

/**
 * Legacy alias — kept for backward compatibility with existing imports
 */
export interface BlogPost {
    id: string | number;
    slug: string;
    title: string;
    shortDescription: string;
    content: string;
    excerpt?: string;
    author?: string;
    date?: string;
    image?: string;
    category?: string;
    tags?: string[];
    featuredImage?: string;
    createdDate?: string;
    viewCount?: number;
    likesCount?: number;
    commentsCount?: number;
    isPublished?: boolean;
}

export interface BlogCategory {
    id: string;
    name: string;
    count: number;
}
