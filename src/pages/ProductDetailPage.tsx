import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { productService } from '@/services/product.service'
import { extractIdFromSlug } from '@/lib/slug'
import type { Product } from '@/types/product'
import ProductDetailClient from '@/components/products/ProductDetailClient'

export default function ProductDetailPage() {
    const { slug } = useParams<{ slug: string }>()
    const navigate = useNavigate()
    const [product, setProduct] = useState<Product | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!slug) return

        const id = extractIdFromSlug(slug)
        if (!id) {
            setError('منتج غير موجود')
            setLoading(false)
            return
        }

        const fetchProduct = async () => {
            try {
                setLoading(true)
                const data = await productService.getProductBySlug(slug)
                setProduct(data)
            } catch (err) {
                console.error('Error fetching product:', err)
                setError('تعذر تحميل المنتج')
            } finally {
                setLoading(false)
            }
        }

        fetchProduct()
    }, [slug])

    if (loading) {
        return (
            <main className="min-h-screen bg-white pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="flex items-center justify-center py-20">
                        <div className="w-12 h-12 border-4 border-gray-200 border-t-[#D4AF37] rounded-full animate-spin" />
                    </div>
                </div>
            </main>
        )
    }

    if (error || !product) {
        return (
            <main className="min-h-screen bg-white pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4 text-2xl">😔</div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">{error || 'المنتج غير موجود'}</h2>
                        <p className="text-gray-500 mb-6">عذراً، لم نتمكن من العثور على هذا المنتج</p>
                        <button
                            onClick={() => navigate('/products')}
                            className="px-6 py-3 bg-[#1B2A4A] text-white font-bold rounded-xl hover:bg-[#1B2A4A]/90 transition-colors"
                        >
                            تصفح المنتجات
                        </button>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <main className="min-h-screen bg-white pt-24 pb-20">
            <div className="container mx-auto px-4 max-w-7xl">
                <ProductDetailClient product={product} />
            </div>
        </main>
    )
}
