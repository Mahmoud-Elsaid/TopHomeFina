import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import BlogDetailsArea from '@/components/blog/BlogDetailsArea'
import type { BlogDetail, BlogListItem } from '@/types/blog'
import { blogService } from '@/services/blog.service'

export default function BlogDetailPage() {
    const { id } = useParams<{ id: string }>()
    const [blog, setBlog] = useState<BlogDetail | null>(null)
    const [relatedPosts, setRelatedPosts] = useState<BlogListItem[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!id) return

        const fetchData = async () => {
            try {
                setLoading(true)
                const [blogData, allBlogs] = await Promise.all([
                    blogService.getBlogById(id),
                    blogService.getPublishedBlogs(),
                ])

                if (!blogData) {
                    setError('المقال غير موجود')
                } else {
                    setBlog(blogData)
                    blogService.incrementViewCount(blogData.id)
                    setRelatedPosts(
                        allBlogs
                            .filter(b => String(b.id) !== String(id))
                            .slice(0, 3)
                    )
                }
                setLoading(false)
            } catch (err) {
                setError(err instanceof Error ? err.message : 'فشل في تحميل المقال')
                setLoading(false)
            }
        }

        fetchData()
    }, [id])

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-3 border-gray-200 border-t-green-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">جاري تحميل المقال...</p>
                </div>
            </div>
        )
    }

    if (error || !blog) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-5 text-2xl">
                        😔
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                        {error || 'المقال غير موجود'}
                    </h2>
                    <p className="text-gray-500 mb-6">عذراً، لم نتمكن من العثور على هذا المقال</p>
                    <Link
                        to="/blog"
                        className="inline-block px-7 py-2.5 bg-green-500 text-white rounded-full font-semibold text-sm hover:bg-green-600 transition-colors"
                    >
                        العودة للمدونة
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <main className="min-h-screen bg-[#faf9f6]/95 pt-24 pb-24" dir="rtl">
            <BlogDetailsArea blog={blog} relatedPosts={relatedPosts} />
        </main>
    )
}
