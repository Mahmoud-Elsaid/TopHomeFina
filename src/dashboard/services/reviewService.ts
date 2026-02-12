import { Review, ReviewsResponse } from '@/dashboard/types/review';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://tophomedev.runasp.net/api';

const getAuthToken = (): string | null => {
  return localStorage.getItem('accessToken');
};

const getAuthHeaders = (): HeadersInit => {
  const token = getAuthToken();
  return token ? {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  } : {
    'Content-Type': 'application/json'
  };
};

export const reviewService = {
  getAllReviews: async (productId?: string): Promise<Review[]> => {
    try {
      const url = productId
        ? `${API_BASE_URL}/Reviews?productId=${productId}`
        : `${API_BASE_URL}/Reviews`;

      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch reviews: ${response.statusText}`);
      }

      const data = await response.json();
      // Handle different response structures (array or object with items)
      return Array.isArray(data) ? data : (data.items || data.data || []);
    } catch (error) {
      console.error('[API] Error fetching reviews:', error);
      throw error;
    }
  },

  deleteReview: async (id: string): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/Reviews/${id}/comment`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        let errorMessage = `Failed to delete review: ${response.status} ${response.statusText}`;
        try {
          const errorData = await response.text();
          errorMessage += ` - ${errorData}`;
        } catch (e) {
          // ignore if no body
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('[API] Error deleting review:', error);
      throw error;
    }
  },

  // Placeholder for status update if API supports it
  updateReviewStatus: async (id: string, status: string): Promise<void> => {
    // Implement if backend supports status update
    console.warn('Status update not yet implemented in backend');
  }
};
