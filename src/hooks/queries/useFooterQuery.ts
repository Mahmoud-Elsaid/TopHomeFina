// hooks/queries/useFooterQuery.ts
import { useQuery } from '@tanstack/react-query';
import { footerService, type FooterData } from '@/services/footer.service';

const FOOTER_KEYS = {
    all: ['footer'] as const,
};

export const useFooterQuery = () => {
    const { data: footer, isLoading, error } = useQuery({
        queryKey: FOOTER_KEYS.all,
        queryFn: async () => {
            try {
                return await footerService.getFooter();
            } catch (err: any) {
                // If it's a 404, it just means the footer hasn't been initialized yet
                // in the database. This is a normal state, so we don't log it as an error.
                if (err?.response?.status !== 404 && err?.status !== 404) {
                    console.error('Failed to fetch footer:', err);
                }
                return null;
            }
        },
        staleTime: 1000 * 60 * 30, // 30 minutes - footer data doesn't change often
        retry: 2,
    });

    return {
        footer,
        loading: isLoading,
        error,
    };
};
