// components/products/WishlistButton.tsx

import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { useWishlistQuery } from '@/hooks/queries/useWishlistQuery';
import type { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Toast } from '@/components/shared/Toast';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface WishlistButtonProps {
    product: Product;
    className?: string;
}

export const WishlistButton = ({ product, className }: WishlistButtonProps) => {
    const { toggleWishlist, isInWishlist } = useWishlistQuery();
    const { isAuthenticated, token } = useAuth();
    const canUseWishlist = Boolean(isAuthenticated && token);
    const navigate = useNavigate();
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');

    const active = isInWishlist(product.id);

    const handleToggle = async (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (!canUseWishlist) {
            setToastMessage('سجل الدخول أولاً لإضافة منتجات للمفضلة');
            setShowToast(true);
            navigate('/login');
            return;
        }

        try {
            await toggleWishlist(product);

            if (!active) {
                setToastMessage('تم إضافة المنتج إلى المفضلة');
            } else {
                setToastMessage('تم إزالة المنتج من المفضلة');
            }
        } catch {
            setToastMessage('تعذر تحديث المفضلة، حاول مرة أخرى');
        } finally {
            setShowToast(true);
        }
    };

    return (
        <>
            <motion.button
                whileTap={{ scale: 0.8 }}
                onClick={handleToggle}
                className={cn(
                    "p-2.5 rounded-full backdrop-blur-md transition-all duration-300",
                    active
                        ? "bg-red-50 text-red-500 shadow-md ring-1 ring-red-100"
                        : "bg-white/80 text-charcoal hover:bg-white shadow-sm ring-1 ring-gray-100",
                    className
                )}
                aria-label={active ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
            >
                <Heart
                    size={20}
                    className={cn(
                        "transition-transform duration-300",
                        active && "fill-current scale-110"
                    )}
                />
            </motion.button>

            <Toast
                message={toastMessage}
                isVisible={showToast}
                onClose={() => setShowToast(false)}
            />
        </>
    );
};
