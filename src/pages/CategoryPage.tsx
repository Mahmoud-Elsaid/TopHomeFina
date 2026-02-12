
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, ChevronLeft, ArrowLeft } from 'lucide-react'
import { categoryService, type Category } from '@/services/category.service'
import { IMAGE_BASE_URL } from '@/lib/constants'

export default function CategoryPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true)
                setError(null)
                const data = await categoryService.getCategories()
                if (data.length === 0) {
                    // Check if it's really empty or if it was an error caught in the service
                    // Since the service returns [] on error, we might want to check if the API is reachable
                    setCategories([])
                } else {
                    setCategories(data)
                }
            } catch (err: any) {
                console.error('Error fetching categories:', err)
                setError(err.message || 'حدث خطأ أثناء تحميل الأقسام')
            } finally {
                setLoading(false)
            }
        }

        fetchCategories()
    }, [])

    return (
        <main className="min-h-screen bg-[#faf9f6]/95 pt-12 pb-24" dir="rtl">
            {/* Hero Section / Breadcrumb */}
            <div className="relative py-16 overflow-hidden">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-wood-brown/5 blur-[120px] rounded-full -z-0" />
                <div className="container mx-auto px-6 relative z-10 text-right">
                    <div className="flex items-center gap-2 text-sm text-soft-gray mb-6">
                        <Link to="/" className="hover:text-wood-brown transition-colors">الرئيسية</Link>
                        <ChevronLeft size={14} />
                        <span className="text-charcoal font-semibold">الأقسام</span>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-wood-brown/10 text-wood-brown rounded-full text-xs font-bold mb-6 border border-wood-brown/20"
                    >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>اختر القسم المفضل</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-7xl font-black text-charcoal mb-6 leading-tight"
                    >
                        تصفح حسب <span className="text-wood-brown">الأقسام</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="text-soft-gray text-lg md:text-xl max-w-2xl leading-relaxed font-medium mr-0 ml-auto"
                    >
                        اكتشف مجموعتنا الواسعة من الأثاث الفاخر المصممة بعناية لتناسب كل ركن في منزلك.
                    </motion.p>
                </div>
            </div>

            {/* Categories Grid */}
            <div className="container mx-auto px-6">
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                            <div key={i} className="aspect-[3/4.2] rounded-[2rem] bg-gray-200 animate-pulse" />
                        ))}
                    </div>
                ) : (error || categories.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-[2rem] border border-gray-100 shadow-sm">
                        <div className="text-6xl mb-6">{error ? '⚠️' : '🛋️'}</div>
                        <h2 className="text-2xl font-bold text-charcoal mb-2">
                            {error ? 'عذراً، حدث خطأ ما' : 'لا توجد أقسام متاحة حالياً'}
                        </h2>
                        <p className="text-soft-gray mb-8">
                            {error ? `تفاصيل الخطأ: ${error}` : 'يرجى العودة لاحقاً أو التواصل معنا لمزيد من المعلومات.'}
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            {error ? (
                                <button
                                    onClick={() => window.location.reload()}
                                    className="inline-flex items-center gap-2 px-8 py-3 bg-wood-brown text-white rounded-xl font-bold hover:bg-wood-brown/90 transition-all"
                                >
                                    إعادة المحاولة
                                </button>
                            ) : null}
                            <Link
                                to="/contact"
                                className="inline-flex items-center gap-2 px-8 py-3 border border-wood-brown text-wood-brown rounded-xl font-bold hover:bg-wood-brown/5 transition-all"
                            >
                                تواصل معنا
                            </Link>
                        </div>
                    </div>
                ) : (
                    <motion.div
                        layout
                        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                    >
                        {categories.map((category, index) => (
                            <motion.div
                                key={category.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                            >
                                <CategoryPageCard category={category} />
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>
        </main>
    )
}

function CategoryPageCard({ category }: { category: Category }) {
    const imageUrl = category.imageUrl.startsWith('http')
        ? category.imageUrl
        : `${IMAGE_BASE_URL}${category.imageUrl}`;

    return (
        <Link
            to={`/products?categoryId=${category.id}`}
            className="group relative block aspect-[3/4.2] overflow-hidden rounded-[2rem] bg-gray-100 shadow-lg focus:ring-4 focus:ring-wood-brown/30 outline-none hover:shadow-wood-brown/20 transition-all duration-500"
        >
            <img
                src={imageUrl}
                alt={category.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                loading="lazy"
            />

            {/* Premium Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-500" />

            <div className="absolute inset-0 p-8 flex flex-col justify-end text-right">
                <h3 className="text-2xl md:text-3xl font-black text-white mb-2 transform transition-transform duration-500 group-hover:-translate-y-2">
                    {category.name}
                </h3>
                <p className="text-white/70 text-sm mb-6 line-clamp-2 transform translate-y-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    تصفح جميع المنتجات في قسم {category.name} المتميز.
                </p>

                <div className="inline-flex items-center gap-2 text-wood-brown font-bold text-sm transform translate-y-4 opacity-0 transition-all duration-500 delay-100 group-hover:translate-y-0 group-hover:opacity-100">
                    تصفح الآلان <ArrowLeft size={16} />
                </div>
            </div>

            {/* Decorative Badge */}
            <div className="absolute top-6 left-6 w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-500 -translate-y-4 group-hover:translate-y-0">
                <Sparkles size={18} />
            </div>
        </Link>
    )
}
