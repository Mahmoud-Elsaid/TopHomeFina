import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/dashboard/components/ui/card';
import { Progress } from '@/dashboard/components/ui/progress';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { Badge } from '@/dashboard/components/ui/badge';
import { cn } from '@/dashboard/lib/utils';
import { Input } from '@/dashboard/components/ui/input';
import { Textarea } from '@/dashboard/components/ui/textarea';

interface SeoPreviewProps {
    title: string;
    description: string;
    slug: string;
    imageUrl?: string;
    categoryName?: string;
    mainKeyword?: string;
    onChange?: (field: 'seoTitle' | 'seoDescription' | 'slug', value: string) => void;
    readOnly?: boolean;
}

export const SeoPreview: React.FC<SeoPreviewProps> = ({
    title,
    description,
    slug,
    imageUrl,
    categoryName,
    mainKeyword,
    onChange,
    readOnly = false
}) => {
    // Limits
    const MAX_TITLE = 60;
    const MAX_DESC = 160;
    const MIN_DESC = 150;

    // Checks
    const titleLength = title.length;
    const descLength = description.length;

    // Simple Score Logic
    const calculateScore = () => {
        let score = 0;
        if (titleLength > 0 && titleLength <= MAX_TITLE) score += 25;
        if (descLength >= MIN_DESC && descLength <= MAX_DESC) score += 25;
        if (mainKeyword && title.toLowerCase().includes(mainKeyword.toLowerCase())) score += 25;
        if (slug && /^[a-z0-9-]+$/.test(slug)) score += 25;
        if (imageUrl) score += 10; // Bonus for image
        return Math.min(100, score);
    };

    const score = calculateScore();
    const scoreLabel = score < 50 ? 'ضعيف' : score < 75 ? 'متوسط' : 'جيد';
    const scoreColor = score < 50 ? 'text-red-500' : score < 75 ? 'text-yellow-500' : 'text-green-500';

    return (
        <div className="space-y-6 text-right" dir="rtl">
            {/* Header / Score */}
            <div className="flex items-center justify-between border-b pb-4">
                <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        SEO Preview - معاينة محرك البحث
                    </h3>
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">SEO Score</span>
                    <span className={cn("font-bold", scoreColor)}>{scoreLabel}</span>
                    <AlertTriangle className={cn("w-5 h-5", scoreColor)} />
                </div>
            </div>

            {/* Google Snippet Card */}
            <Card className="bg-white border shadow-sm">
                <CardContent className="p-4">
                    <div className="flex flex-row-reverse gap-4">
                        {imageUrl && (
                            <div className="flex-shrink-0 w-[104px] h-[104px] bg-gray-100 rounded-lg overflow-hidden border">
                                <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
                            </div>
                        )}
                        <div className="flex-1 space-y-1 min-w-0">
                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                <span>الرئيسية</span>
                                <span>&gt;</span>
                                <span>{categoryName || 'الفئة'}</span>
                                <span>&gt;</span>
                                <span className="truncate max-w-[200px]">{title || 'عنوان المنتج'}</span>
                            </div>
                            <div className="text-[#1a0dab] text-xl font-medium truncate dir-rtl">
                                {title || 'عنوان المنتج يظهر هنا | اسم الموقع'}
                            </div>
                            <div className="text-[#006621] text-sm truncate dir-ltr text-right">
                                {slug ? `${window.location.origin}/products/${slug}` : 'yoursite.com/products/product-slug'}
                            </div>
                            <div className="text-[#545454] text-sm break-words line-clamp-2">
                                {description || 'وصف المنتج يظهر هنا في نتائج البحث. يجب أن يكون وصفاً جذاباً ويحتوي على الكلمات المفتاحية المناسبة.'}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Title Analysis */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span>طول العنوان</span>
                    <span className={cn(titleLength > MAX_TITLE ? "text-red-500" : "text-green-600")}>
                        {titleLength}/{MAX_TITLE}
                    </span>
                </div>
                <Progress value={(titleLength / MAX_TITLE) * 100} className={cn("h-2", titleLength > MAX_TITLE ? "bg-red-100" : "")} indicatorClassName={titleLength > MAX_TITLE ? "bg-red-500" : "bg-green-500"} />
                {!readOnly && (
                    <Input
                        value={title}
                        onChange={(e) => onChange?.('seoTitle', e.target.value)}
                        placeholder="عنوان SEO"
                        className="mt-2"
                    />
                )}
            </div>

            {/* Description Analysis */}
            <div className="space-y-2">
                <div className="flex justify-between text-sm">
                    <span>طول الوصف</span>
                    <span className={cn((descLength > MAX_DESC || descLength < MIN_DESC) ? "text-red-500" : "text-green-600")}>
                        {descLength}/{MAX_DESC}
                    </span>
                </div>
                <Progress value={(descLength / MAX_DESC) * 100} className="h-2" indicatorClassName={(descLength > MAX_DESC || descLength < MIN_DESC) ? "bg-red-500" : "bg-green-500"} />
                {!readOnly && (
                    <Textarea
                        value={description}
                        onChange={(e) => onChange?.('seoDescription', e.target.value)}
                        placeholder="وصف SEO"
                        className="mt-2 h-24"
                    />
                )}
            </div>

            {/* Tips Section */}
            <div className="space-y-3 pt-4 border-t">
                <h4 className="font-semibold text-sm">SEO نصائح تحسين</h4>
                <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                        {titleLength <= MAX_TITLE ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                        <span className={titleLength > MAX_TITLE ? "text-red-500" : "text-gray-600"}>
                            العنوان أقل من {MAX_TITLE} حرف
                        </span>
                    </li>
                    <li className="flex items-center gap-2">
                        {(descLength >= 120 && descLength <= MAX_DESC) ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                        <span className={(descLength < 120 || descLength > MAX_DESC) ? "text-red-500" : "text-gray-600"}>
                            الوصف بين 120-{MAX_DESC} حرف
                        </span>
                    </li>
                    <li className="flex items-center gap-2">
                        {slug ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                        <span className={!slug ? "text-red-500" : "text-gray-600"}>
                            رابط URL صالح للقراءة
                        </span>
                    </li>
                    <li className="flex items-center gap-2">
                        {imageUrl ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <XCircle className="w-4 h-4 text-red-500" />}
                        <span className={!imageUrl ? "text-red-500" : "text-gray-600"}>
                            يحتوي على صورة للمنتج
                        </span>
                    </li>
                </ul>

                {titleLength > MAX_TITLE && (
                    <div className="bg-orange-50 text-orange-600 p-3 rounded text-sm flex items-center gap-2 mt-2">
                        <AlertTriangle className="w-4 h-4" />
                        العنوان يتجاوز {MAX_TITLE} حرف وقد يتم اقتطاعه في نتائج البحث
                    </div>
                )}
            </div>
        </div>
    );
};
