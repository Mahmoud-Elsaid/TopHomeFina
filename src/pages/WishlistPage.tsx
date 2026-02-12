import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Trash2, ShoppingCart } from 'lucide-react'
import { useWishlistQuery } from '@/hooks/queries/useWishlistQuery'
import { useAuth } from '@/hooks/useAuth'
import ProductCard from '@/components/products/ProductCard'

export default function WishlistPage() {
    const { wishlist } = useWishlistQuery()
    const { isAuthenticated } = useAuth()
    const navigate = useNavigate()

    if (!isAuthenticated) {
        return (
            <main className="min-h-screen bg-gray-50 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-5xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-20 text-center"
                    >
                        <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center mb-6">
                            <Heart size={40} className="text-red-300" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">سجل دخولك أولاً</h2>
                        <p className="text-gray-500 mb-8">يجب تسجيل الدخول لعرض قائمة الأمنيات</p>
                        <button
                            onClick={() => navigate('/login')}
                            className="px-8 py-3 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors"
                        >
                            تسجيل الدخول
                        </button>
                    </motion.div>
                </div>
            </main>
        )
    }

    if (wishlist.length === 0) {
        return (
            <main className="min-h-screen bg-gray-50 pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-5xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center py-20 text-center"
                    >
                        <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-6">
                            <Heart size={40} className="text-gray-400" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">قائمة الأمنيات فارغة</h2>
                        <p className="text-gray-500 mb-8">لم تقم بإضافة أي منتجات بعد</p>
                        <Link
                            to="/products"
                            className="px-8 py-3 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors flex items-center gap-2"
                        >
                            <ShoppingCart size={20} />
                            تصفح المنتجات
                        </Link>
                    </motion.div>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-gray-50 pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-6xl">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-8"
                >
                    <h1 className="text-3xl font-black text-gray-900">
                        قائمة الأمنيات
                        <span className="text-lg font-normal text-gray-500 mr-2">({wishlist.length} منتج)</span>
                    </h1>
                </motion.div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
                    {wishlist.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </main>
    )
}
