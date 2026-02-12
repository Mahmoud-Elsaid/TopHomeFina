export const reviewService = {
    apiBaseUrl: import.meta.env.VITE_IMAGE_BASE_URL || 'https://tophomedev.runasp.net',

    addReview: async (productId: string | number, rating: number, reviewText: string, token: string) => {
        try {
            const response = await fetch(
                `${reviewService.apiBaseUrl}/api/Reviews/create`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        productId,
                        rating: parseInt(rating.toString()),
                        comment: reviewText
                    })
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to add review');
            }

            return await response.json();
        } catch (error) {
            console.error('Review error:', error);
            throw error;
        }
    },

    getProductReviews: async (productId: string | number) => {
        try {
            const response = await fetch(
                `${reviewService.apiBaseUrl}/api/Reviews/product/${productId}`,
                {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' }
                }
            );

            // Handle 404 (no reviews) - return empty array
            if (response.status === 404) {
                return [];
            }

            if (!response.ok) throw new Error('Failed to fetch reviews');

            const data = await response.json();
            // Your API returns the reviews directly as an array
            return Array.isArray(data) ? data : (data.reviews || data.data || []);
        } catch (error) {
            console.error('Fetch reviews error:', error);
            return [];
        }
    },

    deleteReview: async (reviewId: string | number, token: string) => {
        try {
            const response = await fetch(
                `${reviewService.apiBaseUrl}/api/Reviews/${reviewId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to delete review');
            }

            return await response.json();
        } catch (error) {
            console.error('Delete review error:', error);
            throw error;
        }
    }
};
