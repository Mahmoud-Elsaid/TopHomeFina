import axiosInstance from './axios.config';
import type {
  Category,
  CreateCategoryDto,
  UpdateCategoryDto,
  CategoryActionResponse,
  CategoryError,
} from '@/dashboard/types/category.type';

class CategoryService {
  private readonly endpoint = '/api/category';

  /**
   * Get all categories (Public endpoint)
   */
  async getCategories(): Promise<Category[]> {
    try {
      const response = await axiosInstance.get<Category[]>(`${this.endpoint}`);
      return response.data || [];
    } catch (error) {
      this.handleError(error, 'Failed to fetch categories');
      throw error;
    }
  }

  /**
   * Get category by ID (Public endpoint)
   */
  async getCategoryById(id: number): Promise<Category> {
    try {
      const response = await axiosInstance.get<Category>(`${this.endpoint}/${id}`);
      return response.data;
    } catch (error) {
      this.handleError(error, `Failed to fetch category with ID: ${id}`);
      throw error;
    }
  }

  /**
   * Create new category (Admin only)
   * Requires Authorization header with Bearer token
   */
  async createCategory(data: CreateCategoryDto): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('categoryName', data.categoryName);
      formData.append('categoryUrl', data.categoryUrl);

      const response = await axiosInstance.post<CategoryActionResponse>(
        `${this.endpoint}/create`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log(`[API] Category created successfully:`, response.data.message);
      return response.data.categoryId || response.data.message;
    } catch (error) {
      this.handleError(error, 'Failed to create category');
      throw error;
    }
  }

  /**
   * Update category (Admin only)
   * Requires Authorization header with Bearer token
   * All FormData fields are optional
   */
  async updateCategory(id: number, data: UpdateCategoryDto): Promise<string> {
    try {
      const formData = new FormData();

      if (data.categoryName) {
        formData.append('categoryName', data.categoryName);
      }

      if (data.categoryUrl) {
        formData.append('categoryUrl', data.categoryUrl);
      }

      const response = await axiosInstance.put<CategoryActionResponse>(
        `${this.endpoint}/${id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log(`[API] Category updated successfully:`, response.data.message);
      return response.data.message;
    } catch (error) {
      this.handleError(error, `Failed to update category with ID: ${id}`);
      throw error;
    }
  }

  /**
   * Delete category (Admin only)
   * Requires Authorization header with Bearer token
   */
  async deleteCategory(id: number): Promise<string> {
    try {
      const response = await axiosInstance.delete<CategoryActionResponse>(
        `${this.endpoint}/${id}`
      );

      console.log(`[API] Category deleted successfully:`, response.data.message);
      return response.data.message;
    } catch (error) {
      this.handleError(error, `Failed to delete category with ID: ${id}`);
      throw error;
    }
  }

  /**
   * Error handler utility
   */
  private handleError(error: unknown, context: string): void {
    if (error instanceof Error) {
      console.error(`[API] ${context}:`, error.message);
    } else {
      console.error(`[API] ${context}:`, error);
    }
  }
}

export const categoryService = new CategoryService();