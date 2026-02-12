// components/cart/CartSummary.tsx

import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShoppingBag, ArrowLeft, Truck, Shield } from 'lucide-react'
import { useCartQuery } from '@/hooks/queries/useCartQuery'
import { formatPrice } from '@/lib/utils'

export default function CartSummary() {
    const { items } = useCartQuery()

    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    // Shipping is free for orders over 5000 EGP
    const freeShippingThreshold = 5000
    const shippingFee = totalPrice >= freeShippingThreshold ? 0 : 150
    const finalTotal = totalPrice + shippingFee
    const remainingForFreeShipping = Math.max(0, freeShippingThreshold - totalPrice)
    const shippingProgress = Math.min(100, (totalPrice / freeShippingThreshold) * 100)

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm sticky top-28"
        >
            <h2 className="text-lg font-black text-gray-900 mb-5 flex items-center gap-2">
                <ShoppingBag className="text-wood-brown" size={20} />
                ملخص الطلب
            </h2>

            {/* Free Shipping Progress */}
            <div className="mb-5 p-3 bg-gradient-to-l from-emerald-50 to-green-50 rounded-xl border border-emerald-100">
                {remainingForFreeShipping > 0 ? (
                    <>
                        <p className="text-xs text-emerald-700 font-semibold mb-2">
                            أضف {formatPrice(remainingForFreeShipping)} للشحن المجاني 🚚
                        </p>
                        <div className="w-full bg-emerald-100 rounded-full h-2 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${shippingProgress}%` }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                className="bg-gradient-to-l from-emerald-400 to-emerald-500 h-full rounded-full"
                            />
                        </div>
                    </>
                ) : (
                    <div className="flex items-center gap-2">
                        <Truck size={16} className="text-emerald-600" />
                        <p className="text-xs text-emerald-700 font-bold">
                            🎉 مبروك! الشحن مجاني لطلبك
                        </p>
                    </div>
                )}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 mb-5">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 font-medium">المنتجات ({totalItems})</span>
                    <span className="font-bold text-gray-900">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500 font-medium">رسوم الشحن</span>
                    <span className={`font-bold ${shippingFee === 0 ? 'text-emerald-600' : 'text-gray-900'}`}>
                        {shippingFee === 0 ? 'مجاني' : formatPrice(shippingFee)}
                    </span>
                </div>
                <div className="border-t border-dashed border-gray-200 pt-3">
                    <div className="flex items-center justify-between">
                        <span className="text-base font-black text-gray-900">الإجمالي</span>
                        <span className="text-xl font-black text-wood-brown">{formatPrice(finalTotal)}</span>
                    </div>
                </div>
            </div>

            {/* Checkout Button */}
            <Link to="/checkout">
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3.5 bg-gradient-to-l from-wood-brown to-amber-700 text-white rounded-xl font-bold text-sm sm:text-base shadow-lg shadow-wood-brown/20 hover:shadow-xl hover:shadow-wood-brown/30 transition-all duration-300 flex items-center justify-center gap-2"
                >
                    <span>إتمام الشراء</span>
                    <ArrowLeft size={18} />
                </motion.button>
            </Link>

            {/* Trust Badges */}
            <div className="mt-5 pt-4 border-t border-gray-100">
                <div className="flex items-center justify-center gap-4">
                    <div className="flex items-center gap-1.5 text-gray-400">
                        <Shield size={14} />
                        <span className="text-[10px] font-semibold">شراء آمن</span>
                    </div>
                    <div className="w-px h-4 bg-gray-200" />
                    <div className="flex items-center gap-1.5 text-gray-400">
                        <Truck size={14} />
                        <span className="text-[10px] font-semibold">توصيل سريع</span>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}
