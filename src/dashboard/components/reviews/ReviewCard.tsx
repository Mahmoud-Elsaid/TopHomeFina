import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Edit2, Trash2, ThumbsUp, ThumbsDown, MoreHorizontal } from 'lucide-react';
import { Card, CardContent } from '@/dashboard/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/dashboard/components/ui/avatar';
import { Badge } from '@/dashboard/components/ui/badge';
import { Button } from '@/dashboard/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/dashboard/components/ui/dropdown-menu';
import { StarRating } from './StarRating';
import { Review } from '@/dashboard/types/review';
import { Link } from 'react-router-dom';

interface ReviewCardProps {
  review: Review;
  currentUserId?: string;
  onEdit?: (review: Review) => void;
  onDelete?: (reviewId: string) => void;
  onHelpful?: (reviewId: string, helpful: boolean) => void;
  showProduct?: boolean;
}

export function ReviewCard({
  review,
  currentUserId,
  onEdit,
  onDelete,
  onHelpful,
  showProduct = true,
}: ReviewCardProps) {
  const isOwnReview = currentUserId === review.userId;

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Product Info */}
          {showProduct && (
            <div className="flex items-center gap-3 lg:w-64 flex-shrink-0">
              <Link to={`/dashboard/products/${review.productName?.toLowerCase().replace(/\s+/g, '-')}-${review.productId}/reviews`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted">
                  {review.productImage ? (
                    <img
                      src={review.productImage}
                      alt={review.productName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      لا صورة
                    </div>
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm">{review.productName}</p>
                  <div className="mt-1">
                    <StarRating rating={review.rating} size="sm" />
                  </div>
                </div>
              </Link>
            </div>
          )}

          {/* Review Content */}
          <div className="flex-1">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={review.userAvatar} />
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {review.userName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{review.userName}</p>
                    {isOwnReview && (
                      <Badge variant="secondary" className="text-xs">
                        تقييمي
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(review.reviewDate), 'dd MMMM yyyy', { locale: ar })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!showProduct && <StarRating rating={review.rating} size="sm" />}

                {isOwnReview && (onEdit || onDelete) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onEdit && (
                        <DropdownMenuItem onClick={() => onEdit(review)}>
                          <Edit2 className="w-4 h-4 me-2" />
                          تعديل
                        </DropdownMenuItem>
                      )}
                      {onDelete && (
                        <DropdownMenuItem
                          onClick={() => onDelete(String(review.id))}
                          className="text-destructive"
                        >
                          <Trash2 className="w-4 h-4 me-2" />
                          حذف
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>

            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              {review.comment}
            </p>

            {onHelpful && (
              <div className="mt-4 flex items-center gap-4">
                <button
                  onClick={() => onHelpful(String(review.id), true)}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>مفيد ({review.helpful ?? 0})</span>
                </button>
                <button
                  onClick={() => onHelpful(String(review.id), false)}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive transition-colors"
                >
                  <ThumbsDown className="w-4 h-4" />
                  <span>غير مفيد ({review.notHelpful ?? 0})</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
