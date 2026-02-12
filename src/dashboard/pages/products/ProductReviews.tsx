import { useState } from 'react';
import { Star, MessageSquare, ThumbsUp, ThumbsDown, MoreHorizontal, Search, Filter, Loader2, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Input } from '@/dashboard/components/ui/input';
import { Button } from '@/dashboard/components/ui/button';
import { Badge } from '@/dashboard/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/dashboard/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/dashboard/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/dashboard/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/dashboard/components/ui/alert-dialog';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Review } from '@/dashboard/types/review';
import { toast } from '@/dashboard/components/ui/use-toast';
import { useReviews, useDeleteReview } from '@/dashboard/hooks/queries/useReviews';
import { useProducts } from '@/dashboard/hooks/queries/useProducts';

export function ProductReviews() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<string>('all');

  // Queries
  const { data: reviews = [], isLoading: reviewsLoading, refetch } = useReviews();
  const { data: productsData } = useProducts({ pageSize: 1000 }); // Get minimal list for connecting names

  // Mutations
  const deleteReviewMutation = useDeleteReview();

  const products = productsData?.items || [];
  const isLoading = reviewsLoading;

  // Enrich reviews with product data from store if missing
  const enrichedReviews = reviews.map(review => {
    const product = products.find(p => String(p.id) === String(review.productId));
    return {
      ...review,
      productName: review.productName || product?.name || 'منتج غير معروف',
      productImage: review.productImage || (product?.images?.find(img => img.isPrimary)?.url || product?.images?.[0]?.url) || '',
    };
  });

  const filteredReviews = enrichedReviews.filter((review) => {
    const matchesSearch =
      (review.productName || '').toLowerCase().includes(search.toLowerCase()) ||
      (review.userName || '').toLowerCase().includes(search.toLowerCase()) ||
      (review.comment || '').toLowerCase().includes(search.toLowerCase());

    const matchesRating = ratingFilter === 'all' || review.rating.toString() === ratingFilter;

    return matchesSearch && matchesRating;
  });

  const handleDeleteReview = async (id: string) => {
    try {
      await deleteReviewMutation.mutateAsync(id);
      toast({
        title: 'تم بنجاح',
        description: 'تم حذف التقييم بنجاح',
      });
    } catch (error) {
      toast({
        title: 'خطأ',
        description: 'فشل في حذف التقييم',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">تقييمات المنتجات</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <CardTitle>كل التقييمات</CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="بحث في التقييمات..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pr-8"
                />
              </div>
              <Select value={ratingFilter} onValueChange={setRatingFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="التقييم" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل التقييمات</SelectItem>
                  <SelectItem value="5">5 نجوم</SelectItem>
                  <SelectItem value="4">4 نجوم</SelectItem>
                  <SelectItem value="3">3 نجوم</SelectItem>
                  <SelectItem value="2">2 نجوم</SelectItem>
                  <SelectItem value="1">نجمة واحدة</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {filteredReviews.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>لا توجد تقييمات مطابقة للبحث</p>
              </div>
            ) : (
              filteredReviews.map((review) => (
                <div key={review.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                      {review.productImage && (
                        <img
                          src={review.productImage}
                          alt={review.productName}
                          className="w-12 h-12 rounded-lg object-cover bg-muted"
                        />
                      )}
                      <div>
                        <h4 className="font-semibold">{review.productName}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <span className="font-medium text-foreground">{review.userName || 'مستخدم'}</span>
                          </span>
                          <span>•</span>
                          <span>{review.reviewDate ? format(new Date(review.reviewDate), 'PPP', { locale: ar }) : 'غير محدد'}</span>
                        </div>
                      </div>
                    </div>
                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              حذف التقييم
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>هل أنت متأكد من حذف هذا التقييم؟</AlertDialogTitle>
                          <AlertDialogDescription>
                            لا يمكن التراجع عن هذا الإجراء وسيتم حذف التقييم نهائياً.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>إلغاء</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteReview(String(review.id))}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            حذف
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted'
                            }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed">{review.comment}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div >
  );
}
