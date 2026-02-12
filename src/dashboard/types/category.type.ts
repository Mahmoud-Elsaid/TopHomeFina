// Category Types
export interface Category {
  categoryId: number;
  categoryName: string;
  categoryUrl: string;
  productCount?: number;
  // UI Aliases
  id?: string | number;
  name?: string;
}

export interface CreateCategoryDto {
  categoryName: string;
  categoryUrl: File;
}

export interface UpdateCategoryDto {
  categoryName?: string;
  categoryUrl?: File;
}

export interface CategoryActionResponse {
  message: string;
  success: boolean;
  categoryId?: string;
}

export interface CategoryError {
  message: string;
  statusCode?: number;
}