// components/blog/BlogCard.tsx

import React from 'react'
import { Link } from 'react-router-dom'
import { Eye, MessageCircle, User, Calendar, ArrowLeft } from 'lucide-react'
import type { BlogListItem } from '@/types/blog'
import { getFullBlogImageUrl } from '@/services/blog.service'
import { cn } from '@/lib/utils'

interface BlogCardProps {
    blog: BlogListItem
}

export default function BlogCard({ blog }: BlogCardProps) {
    const displayDate = blog.createdDate
        ? new Date(blog.createdDate).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
        : null;

    return (
        <article className="group h-full bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-wood-brown/10 transition-all duration-300 flex flex-col">
            {/* Image Container */}
            <Link to={`/blog/${blog.id}`} className="relative block aspect-[16/10] overflow-hidden bg-gray-100">
                <img
                    src={getFullBlogImageUrl(blog.featuredImage)}
                    alt={blog.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                />

                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </Link>

            {/* Content */}
            <div className="p-6 flex flex-col flex-grow">
                {/* Meta Data */}
                <div className="flex items-center gap-4 text-xs text-soft-gray mb-4">
                    {displayDate && (
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
                            <Calendar size={14} className="text-wood-brown" />
                            <span>{displayDate}</span>
                        </div>
                    )}
                    {blog.author && (
                        <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-1 rounded-md">
                            <User size={14} className="text-wood-brown" />
                            <span>{blog.author}</span>
                        </div>
                    )}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 leading-tight group-hover:text-wood-brown transition-colors">
                    <Link to={`/blog/${blog.id}`}>
                        {blog.title}
                    </Link>
                </h3>

                {/* Excerpt */}
                <p className="text-gray-500 text-sm leading-relaxed line-clamp-3 mb-6 flex-grow">
                    {blog.shortDescription}
                </p>

                {/* Footer */}
                <div className="pt-6 border-t border-gray-50 flex items-center justify-between mt-auto">
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                        <div className="flex items-center gap-1.5" title="عدد المشاهدات">
                            <Eye size={14} />
                            <span>{blog.viewCount ?? 0}</span>
                        </div>
                        <div className="flex items-center gap-1.5" title="التعليقات">
                            <MessageCircle size={14} />
                            <span>{blog.commentsCount ?? 0}</span>
                        </div>
                    </div>

                    {/* Read More Link */}
                    <Link
                        to={`/blog/${blog.id}`}
                        className="inline-flex items-center gap-2 text-sm font-bold text-wood-brown group-hover:gap-3 transition-all"
                    >
                        قراءة المزيد
                        <ArrowLeft size={16} />
                    </Link>
                </div>
            </div>
        </article>
    )
}
