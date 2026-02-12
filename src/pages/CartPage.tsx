import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ShoppingBag, Trash2, Plus, Minus, ArrowLeft, ShoppingCart, Sparkles, ShieldCheck, Truck } from 'lucide-react'
import { useCartQuery } from '@/hooks/queries/useCartQuery'
import { getFullImageUrl, formatPrice, cn } from '@/lib/utils'

export default function CartPage() {
    const navigate = useNavigate()
    const { items, itemCount, totalPrice, updateQuantity, removeItem, isLoading } = useCartQuery()
    const [removingId, setRemovingId] = useState<number | null>(null)

    const handleRemove = async (itemId: number) => {
        setRemovingId(itemId)
        try {
            await removeItem(itemId)
        } finally {
            setRemovingId(null)
        }
    }

    if (isLoading) {
        return (
            <main className="min-h-screen bg-[#faf9f6]/95 pt-32 pb-20" dir="rtl">
                <div className="container mx-auto px-6 max-w-6xl">
                    <div className="flex flex-col items-center justify-center py-32">
                        <div className="w-16 h-16 border-4 border-wood-brown/20 border-t-wood-brown rounded-full animate-spin mb-4" />
                        <p className="text-soft-gray font-medium animate-pulse">جاري تحميل سلتك...</p>
                    </div>
                </div>
            </main>
        )
    }

    if (!items || items.length === 0) {
        return (
            <main className="min-h-screen bg-[#faf9f6]/95 pt-32 pb-20" dir="rtl">
                <div className="container mx-auto px-6 max-w-6xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-[2.5rem] shadow-sm border border-gray-100"
                    >
                        <div className="w-28 h-28 rounded-full bg-wood-brown/5 flex items-center justify-center mb-8 relative">
                            <ShoppingCart size={48} className="text-wood-brown/40" />
                            <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="absolute -top-1 -right-1 w-8 h-8 bg-wood-brown rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg"
                            >
                                0
                            </motion.div>
                        </div>
                        <h2 className="text-3xl font-black text-charcoal mb-4">سلة التسوق فارغة</h2>
                        <p className="text-soft-gray mb-10 max-w-md mx-auto leading-relaxed">
                            يبدو أنك لم تضف أي قطع أثاث إلى سلتك بعد. تصفح مجموعتنا الرائعة وابدأ بتنسيق منزلك الآن.
                        </p>
                        <Link
                            to="/products"
                            className="px-10 py-4 bg-charcoal text-white font-bold rounded-2xl hover:bg-wood-brown transition-all duration-300 shadow-xl shadow-charcoal/10 flex items-center gap-3 hover:-translate-y-1"
                        >
                            <ShoppingBag size={20} />
                            ابدأ التسوق الآن
                        </Link>
                    </motion.div>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-[#faf9f6]/95 pt-32 pb-20" dir="rtl">
            <div className="container mx-auto px-6 max-w-6xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6"
                >
                    <div>
                        <div className="flex items-center gap-2 text-wood-brown mb-2">
                            <Sparkles size={18} />
                            <span className="text-xs font-bold uppercase tracking-wider">سلتك المختارة</span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-charcoal">
                            سلة التسوق
                            <span className="text-xl font-medium text-soft-gray mr-4">({itemCount} منتج)</span>
                        </h1>
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-6">
                        <AnimatePresence mode="popLayout">
                            {items.map((item) => (
                                <motion.div
                                    key={item.id}
                                    layout
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -50, scale: 0.95 }}
                                    className="group bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 p-5 flex flex-col sm:flex-row gap-6 relative overflow-hidden"
                                >
                                    {/* Product Image */}
                                    <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                                        <img
                                            src={getFullImageUrl(item.pictureUrl)}
                                            alt={item.productName}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    {/* Product Details */}
                                    <div className="flex-1 flex flex-col justify-between min-w-0 py-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h3 className="font-black text-charcoal text-lg sm:text-xl mb-1 group-hover:text-wood-brown transition-colors truncate pr-2">
                                                    {item.productName}
                                                </h3>
                                                <div className="flex items-center gap-3 text-sm text-soft-gray">
                                                    {item.color && (
                                                        <div className="flex items-center gap-1.5">
                                                            <div className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: item.color }} />
                                                            <span>اللون المختار</span>
                                                        </div>
                                                    )}
                                                    <span>الكمية: {item.quantity}</span>
                                                </div>
                                            </div>

                                            <p className="text-wood-brown font-black text-xl whitespace-nowrap">
                                                {formatPrice(item.price)}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between mt-auto pt-6">
                                            {/* Quantity Controls */}
                                            <div className="flex items-center gap-1 bg-gray-50 rounded-2xl p-1.5 border border-gray-100">
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                    disabled={item.quantity <= 1}
                                                    className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-charcoal hover:text-wood-brown hover:shadow-md transition-all disabled:opacity-30 disabled:hover:text-charcoal disabled:hover:shadow-sm"
                                                    aria-label="تقليل الكمية"
                                                >
                                                    <Minus size={16} />
                                                </button>
                                                <span className="w-10 text-center font-black text-charcoal">{item.quantity}</span>
                                                <button
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    className="w-9 h-9 rounded-xl bg-white shadow-sm flex items-center justify-center text-charcoal hover:text-wood-brown hover:shadow-md transition-all"
                                                    aria-label="زيادة الكمية"
                                                >
                                                    <Plus size={16} />
                                                </button>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => handleRemove(item.id)}
                                                    disabled={removingId === item.id}
                                                    className="flex items-center gap-2 px-4 py-2.5 text-red-500 hover:text-white hover:bg-red-500 rounded-xl transition-all duration-300 font-bold text-sm bg-red-50 border border-red-100/50"
                                                >
                                                    {removingId === item.id ? (
                                                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                    ) : (
                                                        <Trash2 size={16} />
                                                    )}
                                                    حذف المنتج
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Background decorative element */}
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-wood-brown/[0.02] -rotate-45 translate-x-12 -translate-y-12 rounded-full" />
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {/* Additional Info Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                            <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 border-r-4 border-r-green-500 shadow-sm">
                                <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                                    <Truck size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-charcoal text-sm">توصيل مجاني</h4>
                                    <p className="text-xs text-soft-gray mt-0.5">على جميع قطع الأثاث الكبيرة</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-gray-100 border-r-4 border-r-blue-500 shadow-sm">
                                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                                    <ShieldCheck size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-charcoal text-sm">ضمان الجودة</h4>
                                    <p className="text-xs text-soft-gray mt-0.5">ضمان لمدة سنتين على جميع المنتجات</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="bg-charcoal rounded-[2.5rem] p-8 sticky top-32 shadow-2xl shadow-charcoal/20 text-white overflow-hidden"
                        >
                            {/* Decorative gradient */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-wood-brown/10 blur-[60px] rounded-full -z-0" />

                            <h2 className="text-2xl font-black mb-8 relative z-10">ملخص الطلب</h2>

                            <div className="space-y-5 mb-10 relative z-10">
                                <div className="flex justify-between items-center text-white/70">
                                    <span className="font-medium">المجموع الجزئي</span>
                                    <span className="font-bold text-lg">{formatPrice(totalPrice)}</span>
                                </div>
                                <div className="flex justify-between items-center text-white/70">
                                    <span className="font-medium">تكلفة التوصيل</span>
                                    <span className="text-wood-brown font-black">مجاني</span>
                                </div>
                                <div className="flex justify-between items-center text-white/70">
                                    <span className="font-medium">الخصم المطبق</span>
                                    <span className="font-bold text-lg">{formatPrice(0)}</span>
                                </div>

                                <div className="h-px bg-white/10 w-full my-6" />

                                <div className="flex justify-between items-center">
                                    <div className="flex flex-col">
                                        <span className="text-white/60 text-sm font-medium uppercase tracking-wider">الإجمالي شامل الضريبة</span>
                                        <span className="font-black text-3xl text-wood-brown mt-1">
                                            {formatPrice(totalPrice)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => navigate('/checkout')}
                                className="w-full py-5 bg-wood-brown text-white font-black text-lg rounded-2xl hover:bg-white hover:text-charcoal transition-all duration-500 flex items-center justify-center gap-3 shadow-xl shadow-wood-brown/10 group relative z-10"
                            >
                                إتمام عملية الشراء
                                <ArrowLeft size={20} className="transition-transform group-hover:-translate-x-2" />
                            </button>

                            <Link
                                to="/products"
                                className="block text-center text-sm font-bold text-white/40 hover:text-wood-brown mt-6 transition-all duration-300 underline underline-offset-8 decoration-white/10 relative z-10"
                            >
                                متابعة التسوق وإضافة المزيد
                            </Link>

                            {/* Security badge */}
                            <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-center gap-3 relative z-10">
                                <ShieldCheck size={16} className="text-wood-brown" />
                                <span className="text-[10px] font-bold text-white/30 uppercase tracking-[2px]">تسوق آمن ومحمي 100%</span>
                            </div>
                        </motion.div>
                    </div>
                </div >
            </div >
        </main >
    )
}

