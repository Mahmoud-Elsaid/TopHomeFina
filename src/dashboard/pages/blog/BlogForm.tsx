import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useBlog, useCreateBlog, useUpdateBlog } from '@/dashboard/hooks/queries/useBlogs';
import { useAllCategories } from '@/dashboard/hooks/queries/useCategories';
import { ArrowRight, Upload, X } from 'lucide-react';
import { Button } from '@/dashboard/components/ui/button';
import { Input } from '@/dashboard/components/ui/input';
import { Label } from '@/dashboard/components/ui/label';
import { Textarea } from '@/dashboard/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/dashboard/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/dashboard/components/ui/card';
import { Switch } from '@/dashboard/components/ui/switch';
import { toast } from '@/dashboard/hooks/use-toast';
import type { BlogFormData } from '@/dashboard/types/blog';

export function BlogForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    // Queries
    const { data: blog, isLoading: isBlogLoading } = useBlog(Number(id), !!id);
    const { data: categories = [] } = useAllCategories();

    // Mutations
    const createMutation = useCreateBlog();
    const updateMutation = useUpdateBlog();

    const [isLoading, setIsLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [formData, setFormData] = useState<BlogFormData>({
        title: '',
        slug: '',
        content: '',
        shortDescription: '',
        author: '',
        categoryId: undefined,
        isPublished: false,
        featuredImage: undefined,
    });

    // Populate form data when blog loads
    useEffect(() => {
        if (blog) {
            setFormData({
                title: blog.title,
                slug: blog.slug,
                content: blog.content,
                shortDescription: blog.shortDescription,
                author: blog.author,
                categoryId: blog.categoryId,
                isPublished: blog.isPublished,
            });
            if (blog.featuredImage) {
                // Determine if it's a full URL or relative path
                const imageUrl = blog.featuredImage.startsWith('http')
                    ? blog.featuredImage
                    : `${import.meta.env.VITE_IMAGE_BASE_URL || 'https://tophomedev.runasp.net'}${blog.featuredImage}`;
                setImagePreview(imageUrl);
            }
        }
    }, [blog]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                toast({
                    title: 'خطأ',
                    description: 'يرجى اختيار ملف صورة',
                    variant: 'destructive',
                });
                return;
            }

            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast({
                    title: 'خطأ',
                    description: 'حجم الصورة يجب أن لا يتجاوز 5 ميجابايت',
                    variant: 'destructive',
                });
                return;
            }

            setFormData({ ...formData, featuredImage: file });

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setFormData({ ...formData, featuredImage: undefined });
        setImagePreview('');
    };

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .replace(/[^\w\u0621-\u064A\s-]/g, '') // Allow Arabic characters
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim();
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        setFormData({
            ...formData,
            title,
            slug: generateSlug(title),
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.title.trim()) {
            toast({
                title: 'خطأ',
                description: 'يرجى إدخال عنوان المقال',
                variant: 'destructive',
            });
            return;
        }

        if (!formData.slug.trim()) {
            toast({
                title: 'خطأ',
                description: 'يرجى إدخال الرابط المختصر',
                variant: 'destructive',
            });
            return;
        }

        if (!formData.content.trim()) {
            toast({
                title: 'خطأ',
                description: 'يرجى إدخال محتوى المقال',
                variant: 'destructive',
            });
            return;
        }

        if (!formData.shortDescription.trim()) {
            toast({
                title: 'خطأ',
                description: 'يرجى إدخال الوصف المختصر',
                variant: 'destructive',
            });
            return;
        }

        if (!formData.author.trim()) {
            toast({
                title: 'خطأ',
                description: 'يرجى إدخال اسم الكاتب',
                variant: 'destructive',
            });
            return;
        }

        try {
            setIsLoading(true);

            if (id) {
                await updateMutation.mutateAsync({ id: parseInt(id), data: formData });
                toast({
                    title: 'تم التحديث',
                    description: 'تم تحديث المقال بنجاح',
                });
            } else {
                await createMutation.mutateAsync(formData);
                toast({
                    title: 'تم الإنشاء',
                    description: 'تم إنشاء المقال بنجاح',
                });
            }

            navigate('/dashboard/blog');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (error: any) {
            toast({
                title: 'خطأ',
                description: error.response?.data?.message || 'فشل في حفظ المقال',
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (id && isBlogLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">جاري تحميل بيانات المقال...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard/blog')}>
                    <ArrowRight className="w-5 h-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold">
                        {id ? 'تعديل المقال' : 'إضافة مقال جديد'}
                    </h1>
                    <p className="text-muted-foreground">
                        {id ? 'تحديث بيانات المقال' : 'إنشاء مقال جديد في المدونة'}
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>معلومات المقال</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">العنوان *</Label>
                                    <Input
                                        id="title"
                                        value={formData.title}
                                        onChange={handleTitleChange}
                                        placeholder="أدخل عنوان المقال"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="slug">الرابط المختصر (Slug) *</Label>
                                    <Input
                                        id="slug"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                        placeholder="article-slug"
                                        required
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        سيتم استخدامه في رابط المقال
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="shortDescription">الوصف المختصر *</Label>
                                    <Textarea
                                        id="shortDescription"
                                        value={formData.shortDescription}
                                        onChange={(e) =>
                                            setFormData({ ...formData, shortDescription: e.target.value })
                                        }
                                        placeholder="وصف مختصر للمقال"
                                        rows={3}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="content">المحتوى *</Label>
                                    <Textarea
                                        id="content"
                                        value={formData.content}
                                        onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                        placeholder="محتوى المقال الكامل"
                                        rows={15}
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="author">الكاتب *</Label>
                                    <Input
                                        id="author"
                                        value={formData.author}
                                        onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                                        placeholder="اسم الكاتب"
                                        required
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>النشر</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="isPublished">نشر المقال</Label>
                                    <Switch
                                        id="isPublished"
                                        checked={formData.isPublished}
                                        onCheckedChange={(checked) =>
                                            setFormData({ ...formData, isPublished: checked })
                                        }
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {formData.isPublished
                                        ? 'المقال سيكون مرئياً للجميع'
                                        : 'المقال سيبقى كمسودة'}
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>الفئة</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Select
                                    value={(formData.categoryId?.toString() || '') || 'none'}
                                    onValueChange={(value) =>
                                        setFormData({
                                            ...formData,
                                            categoryId: value === 'none' ? undefined : parseInt(value),
                                        })
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="اختر الفئة" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">بدون فئة</SelectItem>
                                        {categories.map((category) => (
                                            <SelectItem key={category?.id} value={(category?.id?.toString() || '')}>
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>الصورة المميزة</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {imagePreview ? (
                                    <div className="relative">
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="w-full rounded-lg object-cover aspect-video"
                                        />
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="absolute top-2 end-2"
                                            onClick={removeImage}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="border-2 border-dashed rounded-lg p-6 text-center">
                                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                                        <p className="text-sm text-muted-foreground mb-2">
                                            اسحب الصورة هنا أو انقر للاختيار
                                        </p>
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="cursor-pointer"
                                        />
                                    </div>
                                )}
                                <p className="text-xs text-muted-foreground">
                                    الحد الأقصى: 5 ميجابايت. الصيغ المدعومة: JPG, PNG, GIF, WebP
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate('/dashboard/blog')}
                        disabled={isLoading}
                    >
                        إلغاء
                    </Button>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? 'جاري الحفظ...' : id ? 'تحديث المقال' : 'إنشاء المقال'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
