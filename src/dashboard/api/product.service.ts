import axiosInstance from './axios.config';
import type { Product, ProductFormData } from '@/dashboard/types/index';

class ProductService {
  private readonly endpoint = '/api/product';

  async updateProduct(id: string, data: ProductFormData): Promise<Product> {
    try {
      const formData = new FormData();
      
      // Append all form fields
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('categoryId', data.categoryId);
      formData.append('originalPrice', data.originalPrice.toString());
      formData.append('currentPrice', data.currentPrice.toString());
      formData.append('currency', data.currency);
      formData.append('stockQuantity', data.stockQuantity.toString());
      formData.append('deliveryDays', data.deliveryDays.toString());
      formData.append('deliveryUnit', data.deliveryUnit);
      formData.append('material', data.material);
      formData.append('color', data.color);
      formData.append('weight', data.weight.toString());
      formData.append('weightUnit', data.weightUnit);
      formData.append('width', data.width.toString());
      formData.append('depth', data.depth.toString());
      formData.append('height', data.height.toString());
      formData.append('dimensionUnit', data.dimensionUnit);
      
      // Append features array
      data.features.forEach((feature, index) => {
        formData.append(`features[${index}]`, feature);
      });
      
      // Append image files
      data.imageFiles.forEach((file) => {
        formData.append('imageFiles', file);
      });

      const response = await axiosInstance.put<Product>(
        `${this.endpoint}/${id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('[API] Product updated successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Failed to update product with ID: ${id}`, error);
      throw error;
    }
  }

  async createProduct(data: ProductFormData): Promise<Product> {
    try {
      const formData = new FormData();
      
      // Append all form fields (same as update)
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('categoryId', data.categoryId);
      formData.append('originalPrice', data.originalPrice.toString());
      formData.append('currentPrice', data.currentPrice.toString());
      formData.append('currency', data.currency);
      formData.append('stockQuantity', data.stockQuantity.toString());
      formData.append('deliveryDays', data.deliveryDays.toString());
      formData.append('deliveryUnit', data.deliveryUnit);
      formData.append('material', data.material);
      formData.append('color', data.color);
      formData.append('weight', data.weight.toString());
      formData.append('weightUnit', data.weightUnit);
      formData.append('width', data.width.toString());
      formData.append('depth', data.depth.toString());
      formData.append('height', data.height.toString());
      formData.append('dimensionUnit', data.dimensionUnit);
      
      data.features.forEach((feature, index) => {
        formData.append(`features[${index}]`, feature);
      });
      
      data.imageFiles.forEach((file) => {
        formData.append('imageFiles', file);
      });

      const response = await axiosInstance.post<Product>(
        `${this.endpoint}/create`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('[API] Product created successfully:', response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to create product', error);
      throw error;
    }
  }
}

export default new ProductService();