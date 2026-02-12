import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, ArrowLeft, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartQuery } from '@/hooks/queries/useCartQuery';
import { useCartUI } from '@/components/providers/CartUIProvider';
import { formatPrice } from '@/lib/utils';
import CartItem from './CartItem';

export default function CartDrawer() {
    const navigate = useNavigate();
    const { isDrawerOpen, closeDrawer } = useCartUI();
    const { items, itemCount, totalPrice, isLoading } = useCartQuery();
    const drawerRef = useRef<HTMLDivElement>(null);

    // Close on escape key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeDrawer();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [closeDrawer]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
                closeDrawer();
            }
        };
        if (isDrawerOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isDrawerOpen, closeDrawer]);

    return (
        <AnimatePresence>
            {isDrawerOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[999]"
                    />

                    {/* Drawer */}
                    <motion.div
                        ref={drawerRef}
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[1000] flex flex-col"
                        dir="rtl"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-wood-brown/10 flex items-center justify-center text-wood-brown">
                                    <ShoppingBag size={20} />
                                </div>
                                <div>
                                    <h2 className="font-black text-xl text-charcoal">سلة التسوق</h2>
                                    <p className="text-sm text-soft-gray font-medium">{itemCount} منتجات</p>
                                </div>
                            </div>
                            <button
                                onClick={closeDrawer}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-charcoal"
                                aria-label="إغلاق السلة"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {isLoading && items.length === 0 ? (
                                <div className="h-full flex flex-center">
                                    <Loader2 className="w-8 h-8 text-wood-brown animate-spin" />
                                </div>
                            ) : items.length > 0 ? (
                                <div className="space-y-4">
                                    {items.map((item, index) => (
                                        <CartItem key={item.id} item={item} index={index} />
                                    ))}
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center">
                                    <div className="w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-4">
                                        <ShoppingBag size={32} className="text-gray-300" />
                                    </div>
                                    <h3 className="font-bold text-lg text-charcoal mb-2">السلة فارغة</h3>
                                    <p className="text-soft-gray text-sm mb-6">لم تقم بإضافة أي منتجات للسلة بعد</p>
                                    <button
                                        onClick={() => {
                                            closeDrawer();
                                            navigate('/products');
                                        }}
                                        className="px-6 py-3 bg-wood-brown text-white font-bold rounded-xl hover:bg-wood-brown/90 transition-colors"
                                    >
                                        تصفح المنتجات
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {items.length > 0 && (
                            <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                                <div className="space-y-3 mb-6">
                                    <div className="flex justify-between items-center text-soft-gray">
                                        <span className="font-medium">المجموع الفرعي</span>
                                        <span className="font-bold">{formatPrice(totalPrice)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-charcoal">
                                        <span className="font-black text-lg">الإجمالي</span>
                                        <span className="font-black text-2xl text-wood-brown">{formatPrice(totalPrice)}</span>
                                    </div>
                                    <p className="text-[11px] text-soft-gray bg-white border border-gray-100 p-2 rounded-lg text-center">
                                        رسوم الشحن تُحسب عند الدفع (شحن مجاني للطلبات فوق 5000 ج.م)
                                    </p>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => {
                                            closeDrawer();
                                            navigate('/cart');
                                        }}
                                        className="py-4 rounded-xl border-2 border-wood-brown text-wood-brown font-bold hover:bg-wood-brown/5 transition-all"
                                    >
                                        عرض السلة
                                    </button>
                                    <button
                                        onClick={() => {
                                            closeDrawer();
                                            navigate('/checkout');
                                        }}
                                        className="py-4 rounded-xl bg-wood-brown text-white font-bold flex items-center justify-center gap-2 hover:bg-wood-brown/90 shadow-lg shadow-wood-brown/20 transition-all"
                                    >
                                        إتمام الطلب
                                        <ArrowLeft size={18} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
