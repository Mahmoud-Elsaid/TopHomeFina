export interface Blog {
    id: number;
    title: string;
    slug: string;
    content: string;
    shortDescription: string;
    author: string;
    featuredImage: string;
    viewCount: number;
    likesCount: number;
    commentsCount: number;
    isPublished: boolean;
    createdDate: string;
    updatedDate?: string;
    categoryId?: number;
}

export interface BlogFormData {
    title: string;
    slug: string;
    content: string;
    shortDescription: string;
    author: string;
    categoryId?: number;
    isPublished: boolean;
    featuredImage?: File;
}

export interface BlogComment {
    id: number;
    authorName: string;
    comment: string;
    createdDate: string;
}

export interface BlogsResponse {
    data: Blog[];
    count: number;
}
