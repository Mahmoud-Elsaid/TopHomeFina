// components/blog/BlogDetailsArea.tsx

import React from 'react'
import { Link } from 'react-router-dom'
import { Share2, Calendar, User, Clock, ChevronRight, Hash } from 'lucide-react'
import type { BlogDetail, BlogListItem } from '@/types/blog'
import { getFullBlogImageUrl } from '@/services/blog.service'
import BlogCard from './BlogCard'
import { motion } from 'framer-motion'

interface BlogDetailsAreaProps {
    blog: BlogDetail;
    relatedPosts?: BlogListItem[];
}

export default function BlogDetailsArea({ blog, relatedPosts = [] }: BlogDetailsAreaProps) {
    const displayDate = blog.createdDate
        ? new Date(blog.createdDate).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
        : null;

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: blog.title,
                    text: blog.shortDescription || '',
                    url: window.location.href,
                })
            } catch {
                // User cancelled or error
            }
        } else {
            try {
                await navigator.clipboard.writeText(window.location.href)
                alert('تم نسخ الرابط!')
            } catch {
                // Clipboard not available
            }
        }
    }

    return (
        <article className="container mx-auto px-4 lg:px-8 max-w-7xl font-cairo">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
                <Link to="/" className="hover:text-wood-brown transition-colors">الرئيسية</Link>
                <ChevronRight size={14} className="rtl:rotate-180" />
                <Link to="/blog" className="hover:text-wood-brown transition-colors">المدونة</Link>
                <ChevronRight size={14} className="rtl:rotate-180" />
                <span className="text-gray-900 font-medium truncate max-w-[200px]">{blog.title}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Main Content */}
                <div className="lg:col-span-8">
                    {/* Header */}
                    <div className="mb-8">
                        {/* Tags / Categories (Mock) */}
                        <div className="flex gap-2 mb-4">
                            <span className="bg-wood-brown/10 text-wood-brown text-xs font-bold px-3 py-1 rounded-full border border-wood-brown/20 flex items-center gap-1">
                                <Hash size={12} />
                                مقال
                            </span>
                        </div>

                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 mb-6 leading-tight">
                            {blog.title}
                        </h1>

                        {/* Meta */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 pb-8 border-b border-gray-100">
                            {displayDate && (
                                <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                                    <Calendar size={16} className="text-wood-brown" />
                                    <span>{displayDate}</span>
                                </div>
                            )}
                            {blog.author && (
                                <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                                    <User size={16} className="text-wood-brown" />
                                    <span className="font-medium text-gray-900">{blog.author}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                                <Clock size={16} className="text-wood-brown" />
                                <span>{Math.ceil((blog.content?.length || 0) / 1000)} دقيقة قراءة</span>
                            </div>
                        </div>
                    </div>

                    {/* Featured Image */}
                    {blog.featuredImage && (
                        <div className="rounded-[2rem] overflow-hidden shadow-lg mb-10 aspect-video relative group">
                            <img
                                src={getFullBlogImageUrl(blog.featuredImage)}
                                alt={blog.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                        </div>
                    )}

                    {/* Content Body */}
                    <div
                        className="prose prose-lg max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-600 prose-p:leading-loose prose-a:text-wood-brown prose-img:rounded-2xl prose-strong:text-gray-900 mb-12"
                        dangerouslySetInnerHTML={{ __html: blog.content }}
                    />

                    {/* Share & Tags Footer */}
                    <div className="bg-gray-50 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 mb-16 border border-gray-100">
                        <div className="font-bold text-gray-900">
                            شارك المقال:
                        </div>
                        <button
                            onClick={handleShare}
                            className="flex items-center gap-2 bg-white px-6 py-3 rounded-xl shadow-sm hover:shadow-md hover:text-wood-brown transition-all font-bold text-gray-700 border border-gray-100"
                        >
                            <Share2 size={18} />
                            مشاركة
                        </button>
                    </div>
                </div>

                {/* Sidebar (Related Posts) */}
                <aside className="lg:col-span-4 space-y-8">
                    {/* Author Widget (Optional Mock) */}
                    <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center text-3xl">
                            👋
                        </div>
                        <h3 className="font-bold text-xl mb-2">فريق توب هوم</h3>
                        <p className="text-gray-500 text-sm mb-4">
                            نشارككم شغفنا بالأثاث والتصميم الداخلي لنساعدكم في بناء منزل أحلامكم.
                        </p>
                    </div>

                    {/* Related Posts */}
                    {relatedPosts.length > 0 && (
                        <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
                            <h3 className="font-bold text-xl mb-6 flex items-center gap-2 px-2">
                                <span className="w-1 h-6 bg-wood-brown rounded-full" />
                                مقالات ذات صلة
                            </h3>
                            <div className="space-y-6">
                                {relatedPosts.slice(0, 3).map((post) => (
                                    <div key={post.id} className="group">
                                        <Link to={`/blog/${post.id}`} className="flex gap-4 items-start">
                                            <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                                                <img
                                                    src={getFullBlogImageUrl(post.featuredImage)}
                                                    alt={post.title}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-gray-900 text-sm line-clamp-2 leading-relaxed mb-2 group-hover:text-wood-brown transition-colors">
                                                    {post.title}
                                                </h4>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(post.createdDate).toLocaleDateString('ar-EG')}
                                                </span>
                                            </div>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </aside>
            </div>
        </article>
    )
}
