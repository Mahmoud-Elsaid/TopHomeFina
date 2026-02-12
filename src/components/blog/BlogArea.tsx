// components/blog/BlogArea.tsx

import React from 'react'
import { motion } from 'framer-motion'
import { useBlogQuery } from '@/hooks/queries/useBlogQuery'
import BlogCard from './BlogCard'
import { Link } from 'react-router-dom'
import { AlertCircle, RefreshCw } from 'lucide-react'

export default function BlogArea() {
    const { useBlogPosts } = useBlogQuery()
    const { data: blogs = [], isLoading: loading, error, refetch } = useBlogPosts()

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 h-[420px] animate-pulse">
                        <div className="bg-gray-200 h-[240px] w-full" />
                        <div className="p-6 space-y-4">
                            <div className="flex gap-3">
                                <div className="h-4 bg-gray-200 rounded w-20" />
                                <div className="h-4 bg-gray-200 rounded w-24" />
                            </div>
                            <div className="h-8 bg-gray-200 rounded w-3/4" />
                            <div className="h-4 bg-gray-200 rounded w-full" />
                            <div className="h-4 bg-gray-200 rounded w-2/3" />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (error) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-gray-100 shadow-sm max-w-2xl mx-auto">
                <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                    <AlertCircle size={32} />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">فشل تحميل المقالات</h2>
                <p className="text-gray-500 mb-8">
                    {(error as Error).message || 'حدث خطأ غير متوقع أثناء جلب البيانات.'}
                </p>
                <button
                    onClick={() => refetch()}
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-wood-brown text-white rounded-xl font-bold hover:bg-wood-brown/90 transition-all"
                >
                    <RefreshCw size={18} />
                    إعادة المحاولة
                </button>
            </div>
        )
    }

    if (blogs.length === 0) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-gray-100 shadow-sm max-w-2xl mx-auto">
                <div className="text-6xl mb-6">📝</div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">لا توجد مقالات بعد</h2>
                <p className="text-gray-500 mb-8">
                    تابعنا قريباً لنشر أحدث الأخبار والمقالات.
                </p>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 px-6 py-2.5 border border-wood-brown text-wood-brown rounded-xl font-bold hover:bg-wood-brown/5 transition-all"
                >
                    العودة للرئيسية
                </Link>
            </div>
        )
    }

    return (
        <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
            {blogs.map((blog: import('@/types/blog').BlogListItem, index: number) => (
                <motion.div
                    key={blog.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                >
                    <BlogCard blog={blog} />
                </motion.div>
            ))}
        </motion.div>
    )
}
