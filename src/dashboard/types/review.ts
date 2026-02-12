export interface Review {
  id: number;
  productId: number;
  productName: string;
  productImage?: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  reviewDate: string;
  helpful?: number;
  notHelpful?: number;
}

export interface ReviewFormData {
  productId: string;
  rating: number;
  comment: string;
}

export interface ReviewsResponse {
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  averageRating?: number;
}

export interface ReviewFilters {
  productId?: string;
  userId?: string;
  rating?: number;
  page?: number;
  limit?: number;
}
