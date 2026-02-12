// components/cart/AddToCartButton.tsx

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingCart, Check, Loader2 } from 'lucide-react'
import { useCartQuery } from '@/hooks/queries/useCartQuery'
import { useToast } from '@/components/ui/Toast'
import type { Product } from '@/types/product'
import { cn } from '@/lib/utils'
import { translateProductName } from '@/lib/translate'

interface AddToCartButtonProps {
    product: Product
    quantity?: number
    className?: string
    showIcon?: boolean
    size?: 'sm' | 'md' | 'lg'
    variant?: 'primary' | 'secondary'
    children?: React.ReactNode
}

export default function AddToCartButton({
    product,
    quantity = 1,
    className = '',
    showIcon = true,
    size = 'md',
    variant = 'primary',
    children,
}: AddToCartButtonProps) {
    const { addToCart } = useCartQuery()
    const { showToast } = useToast()
    const [isAdding, setIsAdding] = useState(false)
    const [isAdded, setIsAdded] = useState(false)

    const handleAddToCart = async (e: React.MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()

        if (isAdding || isAdded) return

        setIsAdding(true)

        try {
            // Get image URL
            const imageUrl = (() => {
                if (Array.isArray(product.images) && product.images.length > 0) {
                    const first = product.images[0]
                    return typeof first === 'string' ? first : first.url
                }
                return '/images/geld.png'
            })()

            const success = await addToCart({
                id: Number(product.id),
                productName: translateProductName(product.name),
                price: product.currentPrice,
                pictureUrl: imageUrl,
                category: product.category || 'General',
                color: product.color,
            }, quantity)

            if (success) {
                setIsAdded(true)
                showToast(`تمت إضافة "${translateProductName(product.name)}" للسلة`, 'success')

                // Reset added state after 2 seconds
                setTimeout(() => {
                    setIsAdded(false)
                }, 2000)
            } else {
                showToast('فشل إضافة المنتج للسلة', 'error')
            }
        } catch (error) {
            console.error('Add to cart error:', error)
            showToast('حدث خطأ أثناء إضافة المنتج', 'error')
        } finally {
            setIsAdding(false)
        }
    }

    const sizeClasses = {
        sm: 'py-2 px-3 text-xs gap-1.5',
        md: 'py-2.5 px-4 text-sm gap-2',
        lg: 'py-3 px-6 text-base gap-2',
    }

    const iconSizes = {
        sm: 14,
        md: 16,
        lg: 20,
    }

    const variantClasses = {
        primary: cn(
            'bg-gradient-to-r from-wood-brown to-amber-700 text-white',
            'hover:from-amber-700 hover:to-wood-brown',
            'shadow-sm hover:shadow-md'
        ),
        secondary: cn(
            'bg-white text-wood-brown border border-wood-brown/30',
            'hover:bg-wood-brown hover:text-white',
        ),
    }

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAddToCart}
            disabled={isAdding || !product.inStock}
            className={cn(
                'inline-flex items-center justify-center font-bold rounded-xl transition-all duration-300',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                sizeClasses[size],
                isAdded ? 'bg-green-500 text-white' : variantClasses[variant],
                className
            )}
            aria-label={`إضافة ${translateProductName(product.name)} للسلة`}
        >
            <AnimatePresence mode="wait">
                {isAdding ? (
                    <motion.span
                        key="loading"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-2"
                    >
                        <Loader2 size={iconSizes[size]} className="animate-spin" />
                        <span>جاري الإضافة...</span>
                    </motion.span>
                ) : isAdded ? (
                    <motion.span
                        key="added"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-2"
                    >
                        <Check size={iconSizes[size]} />
                        <span>تمت الإضافة</span>
                    </motion.span>
                ) : (
                    <motion.span
                        key="default"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-2"
                    >
                        {showIcon && <ShoppingCart size={iconSizes[size]} />}
                        {children || <span>أضف للسلة</span>}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    )
}
