import { useQuery } from '@tanstack/react-query';
import { categoryService } from '@/services/category.service';

export const useCategories = () => {
    return useQuery({
        queryKey: ['categories'],
        queryFn: categoryService.getCategories,
        staleTime: 1000 * 60 * 60 * 24, // 24 hours
    });
};
