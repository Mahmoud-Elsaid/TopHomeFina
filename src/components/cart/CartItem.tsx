// components/cart/CartItem.tsx

import React from 'react'
import { motion } from 'framer-motion'
import { Minus, Plus, Trash2, Loader2 } from 'lucide-react'
import type { BasketItem } from '@/types/cart'
import { useCartQuery } from '@/hooks/queries/useCartQuery'
import { getFullImageUrl, formatPrice } from '@/lib/utils'

interface CartItemProps {
    item: BasketItem
    index: number
}

export default function CartItem({ item, index }: CartItemProps) {
    const { updateQuantity, removeItem, isLoading } = useCartQuery()

    const handleIncrease = () => {
        updateQuantity(item.id, item.quantity + 1)
    }

    const handleDecrease = () => {
        if (item.quantity > 1) {
            updateQuantity(item.id, item.quantity - 1)
        }
    }

    const handleRemove = () => {
        removeItem(item.id)
    }

    const itemTotal = item.price * item.quantity

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 200, scale: 0.8 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="group relative bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm hover:shadow-lg transition-all duration-300"
        >
            {/* Loading overlay */}
            {isLoading && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] rounded-2xl z-10 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-wood-brown animate-spin" />
                </div>
            )}

            <div className="flex gap-4">
                {/* Product Image */}
                <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-gray-50 shrink-0">
                    <img
                        src={getFullImageUrl(item.pictureUrl)}
                        alt={item.productName}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <h3 className="font-bold text-gray-900 text-sm sm:text-base line-clamp-2 leading-tight">
                                {item.productName}
                            </h3>
                            {(item.color || item.size) && (
                                <div className="flex items-center gap-2 mt-1.5">
                                    {item.color && (
                                        <span className="text-[11px] sm:text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                            {item.color}
                                        </span>
                                    )}
                                    {item.size && (
                                        <span className="text-[11px] sm:text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                                            {item.size}
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Delete Button */}
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleRemove}
                            disabled={isLoading}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 shrink-0"
                            aria-label="حذف المنتج"
                        >
                            <Trash2 size={16} />
                        </motion.button>
                    </div>

                    {/* Price & Quantity */}
                    <div className="flex items-end justify-between mt-3 sm:mt-4">
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1 border border-gray-100">
                            <motion.button
                                whileTap={{ scale: 0.85 }}
                                onClick={handleDecrease}
                                disabled={item.quantity <= 1 || isLoading}
                                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed bg-white hover:bg-wood-brown hover:text-white shadow-sm border border-gray-100"
                                aria-label="تقليل الكمية"
                            >
                                <Minus size={14} />
                            </motion.button>

                            <span className="w-8 sm:w-10 text-center font-bold text-sm sm:text-base text-gray-900">
                                {item.quantity}
                            </span>

                            <motion.button
                                whileTap={{ scale: 0.85 }}
                                onClick={handleIncrease}
                                disabled={isLoading}
                                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center transition-all duration-200 bg-white hover:bg-wood-brown hover:text-white shadow-sm border border-gray-100"
                                aria-label="زيادة الكمية"
                            >
                                <Plus size={14} />
                            </motion.button>
                        </div>

                        {/* Price */}
                        <div className="text-left">
                            <p className="text-[11px] sm:text-xs text-gray-400 font-medium">
                                {formatPrice(item.price)} × {item.quantity}
                            </p>
                            <p className="text-base sm:text-lg font-black text-wood-brown">
                                {formatPrice(itemTotal)}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}
