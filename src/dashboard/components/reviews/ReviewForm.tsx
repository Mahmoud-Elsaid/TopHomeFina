import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/dashboard/components/ui/button';
import { Textarea } from '@/dashboard/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/dashboard/components/ui/form';
import { StarRating } from './StarRating';
import { Review } from '@/dashboard/types/review';
import { Loader2 } from 'lucide-react';

const reviewSchema = z.object({
  rating: z.number().min(1, 'يرجى اختيار تقييم').max(5),
  comment: z.string().min(10, 'التعليق يجب أن يكون 10 أحرف على الأقل').max(1000, 'التعليق يجب أن لا يتجاوز 1000 حرف'),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

interface ReviewFormProps {
  productId: string;
  existingReview?: Review | null;
  onSubmit: (data: ReviewFormValues) => Promise<void>;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function ReviewForm({
  productId,
  existingReview,
  onSubmit,
  onCancel,
  isLoading = false,
}: ReviewFormProps) {
  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: existingReview?.rating || 0,
      comment: existingReview?.comment || '',
    },
  });

  const handleSubmit = async (data: ReviewFormValues) => {
    await onSubmit(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {existingReview ? 'تعديل التقييم' : 'أضف تقييمك'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>التقييم</FormLabel>
                  <FormControl>
                    <StarRating
                      rating={field.value}
                      interactive
                      onChange={field.onChange}
                      size="lg"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>تعليقك</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="شاركنا رأيك في هذا المنتج..."
                      className="min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 justify-end">
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel}>
                  إلغاء
                </Button>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
                {existingReview ? 'حفظ التعديلات' : 'إرسال التقييم'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
